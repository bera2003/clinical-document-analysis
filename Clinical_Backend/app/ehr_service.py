
import os
import json
import re
import requests

from pathlib import Path
from functools import lru_cache
from urllib.parse import urlsplit


FHIR_BASE_URL = os.getenv("FHIR_BASE_URL", "").rstrip("/")
REQUEST_TIMEOUT = 15

DATA_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "synthetic_patient.json"
)

APPROVED_PATIENT_ID = "d00b080d-706e-4cd8-ae87-6531e798b1fd"

ALLOWED_RESOURCES = {
    "Patient",
    "Condition",
    "Observation",
    "MedicationRequest",
    "Encounter"
}


class FHIRError(Exception):
    pass


# Load controlled synthetic dataset
@lru_cache(maxsize=1)
def load_synthetic_data():
    try:
        with DATA_FILE.open("r", encoding="utf-8") as file:
            data = json.load(file)

        if data.get("resourceType") != "Bundle":
            raise FHIRError("Invalid synthetic FHIR dataset")

        resources = [
            entry["resource"]
            for entry in data.get("entry", [])
            if isinstance(entry.get("resource"), dict)
        ]

        patients = [
            resource for resource in resources
            if resource.get("resourceType") == "Patient"
        ]

        if (
            len(patients) != 1
            or patients[0].get("id") != APPROVED_PATIENT_ID
        ):
            raise FHIRError("Unexpected synthetic patient dataset")

        return resources

    except (OSError, ValueError):
        raise FHIRError("Unable to load synthetic dataset")


# External FHIR connectivity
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
            headers={"Accept": "application/fhir+json"},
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


# Integration status
def get_fhir_status():
    load_synthetic_data()

    connected = False
    version = None

    try:
        metadata = fhir_request("metadata")

        if metadata.get("resourceType") == "CapabilityStatement":
            version = metadata.get("fhirVersion")
            connected = version in ("4.0.0", "4.0.1")

    except FHIRError:
        pass

    return {
        "connected": connected,
        "server": "SMART Health IT FHIR",
        "fhir_version": version,
        "mode": "read-only",
        "data_source": "Local Synthea FHIR dataset",
        "dataset_available": True,
        "synthetic": True
    }


# Patient validation
def validate_patient_id(patient_id):
    if not re.fullmatch(r"[A-Za-z0-9.-]{1,64}", patient_id):
        raise FHIRError("Invalid patient ID")

    if patient_id != APPROVED_PATIENT_ID:
        raise FHIRError("Patient is not approved for demo access")


# Patient name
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


# Format patient
def format_patient(patient):
    return {
        "id": patient.get("id"),
        "name": get_patient_name(patient),
        "gender": patient.get("gender", "Unknown"),
        "birth_date": patient.get("birthDate", "Unknown")
    }


# Get all approved patients
def get_patients(search=None):
    patients = [
        format_patient(resource)
        for resource in load_synthetic_data()
        if resource.get("resourceType") == "Patient"
        and resource.get("id") == APPROVED_PATIENT_ID
    ]

    if search:
        search = search.lower()

        patients = [
            patient for patient in patients
            if search in patient["name"].lower()
        ]

    return patients


# Get a specific patient
def get_patient(patient_id):
    validate_patient_id(patient_id)

    for resource in load_synthetic_data():
        if (
            resource.get("resourceType") == "Patient"
            and resource.get("id") == patient_id
        ):
            return format_patient(resource)

    raise FHIRError("Patient not found")


# Get associated clinical resources
def get_patient_resources(resource_type, patient_id):
    validate_patient_id(patient_id)

    if resource_type not in ALLOWED_RESOURCES - {"Patient"}:
        raise FHIRError("Unsupported FHIR resource")

    allowed_references = {
        f"Patient/{patient_id}",
        f"urn:uuid:{patient_id}",
        f"{FHIR_BASE_URL}/Patient/{patient_id}"
    }

    resources = []

    for resource in load_synthetic_data():
        if resource.get("resourceType") != resource_type:
            continue

        reference = resource.get("subject", {}).get("reference")

        if reference in allowed_references:
            resources.append(resource)

    return resources


# Complete patient details
def get_patient_details(patient_id):
    return {
        "patient": get_patient(patient_id),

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


# Extract readable clinical code
def get_code_text(code):
    if not isinstance(code, dict):
        return "Unknown"

    if code.get("text"):
        return code["text"]

    for coding in code.get("coding", []):
        if coding.get("display"):
            return coding["display"]

    return "Unknown"


# Convert FHIR resources into clinical text
def build_clinical_text(details):
    patient = details["patient"]

    lines = [
        "SYNTHETIC EHR CLINICAL RECORD",
        "For academic demonstration only.",
        "",
        f"Patient Name: {patient['name']}",
        f"Patient ID: {patient['id']}",
        f"Gender: {patient['gender']}",
        f"Date of Birth: {patient['birth_date']}",
        "",
        "CLINICAL CONDITIONS:"
    ]

    for condition in details["conditions"]:
        name = get_code_text(condition.get("code", {}))

        status = get_code_text(
            condition.get("clinicalStatus", {})
        )

        lines.append(f"- {name} | Status: {status}")

    lines.append("\nMEDICATIONS:")

    for medication in details["medications"]:
        name = get_code_text(
            medication.get("medicationCodeableConcept", {})
        )

        if name == "Unknown":
            name = medication.get(
                "medicationReference", {}
            ).get("display", "Unknown")

        status = medication.get("status", "Unknown")

        lines.append(f"- {name} | Status: {status}")

    lines.append("\nCLINICAL OBSERVATIONS:")

    for observation in details["observations"]:
        name = get_code_text(observation.get("code", {}))

        quantity = observation.get("valueQuantity", {})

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

        lines.append(f"- {name}: {result} | Date: {date}")

    lines.append("\nENCOUNTERS:")

    for encounter in details["encounters"]:
        status = encounter.get("status", "Unknown")

        date = encounter.get(
            "period", {}
        ).get("start", "Unknown")

        lines.append(f"- Date: {date} | Status: {status}")

    return "\n".join(lines)
