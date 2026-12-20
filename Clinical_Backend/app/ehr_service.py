
import os
import re
import requests

from urllib.parse import urlsplit


FHIR_BASE_URL = os.getenv("FHIR_BASE_URL", "").rstrip("/")
REQUEST_TIMEOUT = 15

# Approved synthetic patient IDs
SYNTHETIC_PATIENT_IDS = {
    patient_id.strip()
    for patient_id in os.getenv(
        "FHIR_SYNTHETIC_PATIENT_IDS", ""
    ).split(",")
    if patient_id.strip()
}

ALLOWED_RESOURCES = {
    "Patient",
    "Condition",
    "Observation",
    "MedicationRequest",
    "Encounter"
}


class FHIRError(Exception):
    pass


# Connect to the external FHIR server
def fhir_request(resource, params=None):
    if not FHIR_BASE_URL:
        raise FHIRError("FHIR server is not configured")

    parsed = urlsplit(FHIR_BASE_URL)

    if parsed.scheme != "https" or not parsed.hostname:
        raise FHIRError("Invalid FHIR server configuration")

    try:
        response = requests.get(
            f"{FHIR_BASE_URL}/{resource}",
            params=params,
            headers={
                "Accept": "application/fhir+json"
            },
            timeout=REQUEST_TIMEOUT,
            allow_redirects=False
        )

        if response.status_code != 200:
            raise FHIRError(
                f"FHIR server returned HTTP {response.status_code}"
            )

        data = response.json()

        if not isinstance(data, dict):
            raise FHIRError("Invalid FHIR response")

        return data

    except requests.Timeout:
        raise FHIRError("FHIR server request timed out")

    except requests.RequestException:
        raise FHIRError("Unable to connect to FHIR server")

    except ValueError:
        raise FHIRError("Invalid FHIR response")


# Validate approved synthetic patient IDs
def validate_patient_id(patient_id):
    if not re.fullmatch(r"[A-Za-z0-9.-]{1,64}", patient_id):
        raise FHIRError("Invalid patient ID")

    if patient_id in {".", ".."}:
        raise FHIRError("Invalid patient ID")

    if patient_id not in SYNTHETIC_PATIENT_IDS:
        raise FHIRError(
            "Patient is not approved for demo access"
        )


# Check FHIR server connectivity
def get_fhir_status():
    metadata = fhir_request("metadata")

    if metadata.get("resourceType") != "CapabilityStatement":
        raise FHIRError("Invalid FHIR capability statement")

    version = metadata.get("fhirVersion", "Unknown")

    return {
        "connected": version in ("4.0.0", "4.0.1"),
        "server": "FHIR Server",
        "fhir_version": version,
        "mode": "read-only"
    }


# Extract patient name
def get_patient_name(patient):
    names = patient.get("name", [])

    if not names:
        return "Unknown Patient"

    name = names[0]

    if name.get("text"):
        return name["text"]

    given = " ".join(name.get("given", []))
    family = name.get("family", "")

    return f"{given} {family}".strip() or "Unknown Patient"


# Format patient information
def format_patient(patient):
    return {
        "id": patient.get("id"),
        "name": get_patient_name(patient),
        "gender": patient.get("gender", "Unknown"),
        "birth_date": patient.get("birthDate", "Unknown")
    }


# Extract resources from a FHIR Bundle
def extract_bundle_resources(bundle, resource_type):
    if bundle.get("resourceType") != "Bundle":
        raise FHIRError("Expected a FHIR Bundle")

    return [
        entry["resource"]
        for entry in bundle.get("entry", [])[:50]
        if isinstance(entry.get("resource"), dict)
        and entry["resource"].get("resourceType") == resource_type
    ]


# Retrieve only approved synthetic patients
def get_patients(search=None):
    patients = []

    for patient_id in sorted(SYNTHETIC_PATIENT_IDS):
        patient = get_patient(patient_id)

        if search:
            if search.lower() not in patient["name"].lower():
                continue

        patients.append(patient)

    return patients


# Retrieve individual patient information
def get_patient(patient_id):
    validate_patient_id(patient_id)

    patient = fhir_request(f"Patient/{patient_id}")

    if patient.get("resourceType") != "Patient":
        raise FHIRError("Invalid patient resource")

    if patient.get("id") != patient_id:
        raise FHIRError("Patient ID mismatch")

    return format_patient(patient)


# Retrieve patient-specific clinical resources
def get_patient_resources(resource_type, patient_id):
    validate_patient_id(patient_id)

    if resource_type not in ALLOWED_RESOURCES - {"Patient"}:
        raise FHIRError("Unsupported FHIR resource")

    bundle = fhir_request(
        resource_type,
        {
            "patient": patient_id,
            "_count": 50
        }
    )

    resources = extract_bundle_resources(
        bundle, resource_type
    )

    # Ensure each returned resource belongs to this patient
    allowed_references = {
        f"Patient/{patient_id}",
        f"{FHIR_BASE_URL}/Patient/{patient_id}"
    }

    return [
        resource
        for resource in resources
        if resource.get("subject", {}).get("reference")
        in allowed_references
    ]


# Extract readable clinical terminology
def get_code_text(code):
    if not isinstance(code, dict):
        return "Unknown"

    if code.get("text"):
        return code["text"]

    for coding in code.get("coding", []):
        if coding.get("display"):
            return coding["display"]

    return "Unknown"


# Retrieve complete supported patient details
def get_patient_details(patient_id):
    patient = get_patient(patient_id)

    return {
        "patient": patient,
        "conditions": get_patient_resources(
            "Condition", patient_id
        ),
        "observations": get_patient_resources(
            "Observation", patient_id
        ),
        "medications": get_patient_resources(
            "MedicationRequest", patient_id
        ),
        "encounters": get_patient_resources(
            "Encounter", patient_id
        )
    }


# Convert FHIR records into clinical text
def build_clinical_text(details):
    patient = details["patient"]

    lines = [
        "EHR CLINICAL RECORD",
        "",
        f"Patient Name: {patient['name']}",
        f"Patient ID: {patient['id']}",
        f"Gender: {patient['gender']}",
        f"Date of Birth: {patient['birth_date']}",
        "",
        "CLINICAL CONDITIONS:"
    ]

    for condition in details["conditions"]:
        name = get_code_text(
            condition.get("code", {})
        )

        status = get_code_text(
            condition.get("clinicalStatus", {})
        )

        lines.append(
            f"- {name} | Status: {status}"
        )

    lines.append("\nMEDICATIONS:")

    for medication in details["medications"]:
        name = get_code_text(
            medication.get(
                "medicationCodeableConcept", {}
            )
        )

        if name == "Unknown":
            name = medication.get(
                "medicationReference", {}
            ).get("display", "Unknown")

        status = medication.get("status", "Unknown")

        lines.append(
            f"- {name} | Status: {status}"
        )

    lines.append("\nCLINICAL OBSERVATIONS:")

    for observation in details["observations"]:
        name = get_code_text(
            observation.get("code", {})
        )

        quantity = observation.get(
            "valueQuantity", {}
        )

        if quantity:
            value = quantity.get("value", "")
            unit = quantity.get("unit", "")
            result = f"{value} {unit}".strip()

        elif observation.get("valueCodeableConcept"):
            result = get_code_text(
                observation["valueCodeableConcept"]
            )

        else:
            result = observation.get(
                "valueString", "Not recorded"
            )

        date = observation.get(
            "effectiveDateTime", "Unknown"
        )

        lines.append(
            f"- {name}: {result} | Date: {date}"
        )

    lines.append("\nENCOUNTERS:")

    for encounter in details["encounters"]:
        status = encounter.get("status", "Unknown")
        period = encounter.get("period", {})
        date = period.get("start", "Unknown")

        lines.append(
            f"- Date: {date} | Status: {status}"
        )

    return "\n".join(lines)
