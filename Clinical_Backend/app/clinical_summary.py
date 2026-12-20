
import re
from collections import defaultdict


# ----------------------------------------
# ENTITY LABEL NORMALIZATION
# ----------------------------------------

LABEL_ALIASES = {
    "DISEASE": "DIAGNOSIS",
    "DISEASES": "DIAGNOSIS",
    "SYMPTOMS": "SYMPTOM",
    "MEDICATIONS": "MEDICATION",
    "CARDINAL": "NUMBER",
}


def normalize_label(label):

    label = re.sub(
        r"\s+",
        "_",
        str(label).strip().upper()
    )

    return LABEL_ALIASES.get(label, label)


# ----------------------------------------
# CLEAN CLINICAL TEXT
# ----------------------------------------

def clean_text(value):

    if not isinstance(value, str):
        return ""

    value = re.sub(
        r"[\u200B-\u200D\uFEFF]",
        "",
        value
    )

    return re.sub(r"\s+", " ", value).strip()


# ----------------------------------------
# GROUP ENTITIES BY CATEGORY
# ----------------------------------------

def group_entities(entities):

    grouped = defaultdict(list)
    seen = set()

    for entity in entities or []:

        if not isinstance(entity, dict):
            continue

        text = clean_text(entity.get("text", ""))
        label = normalize_label(entity.get("label", ""))

        if not text or not label:
            continue

        key = (text.casefold(), label)

        if key in seen:
            continue

        seen.add(key)
        grouped[label].append(text)

    return dict(grouped)


# ----------------------------------------
# EXTRACT EXPLICIT FIELD VALUES
# ----------------------------------------

def extract_field(text, field_names):

    fields = "|".join(
        re.escape(field)
        for field in field_names
    )

    pattern = (
        rf"^[ \t]*(?:{fields})"
        rf"[ \t]*[:=][ \t]*([^\r\n]+)"
    )

    match = re.search(
        pattern,
        text,
        flags=re.IGNORECASE | re.MULTILINE
    )

    return clean_text(match.group(1)) if match else None


# ----------------------------------------
# PATIENT INFORMATION
# ----------------------------------------

def extract_patient_information(text, grouped):

    names = grouped.get("PATIENT_NAME", [])
    ages = grouped.get("AGE", [])
    genders = grouped.get("GENDER", [])

    return {
        "name": names[0] if len(names) == 1 else None,

        "age": ages[0] if len(ages) == 1 else None,

        "gender": (
            genders[0]
            if len(genders) == 1
            else extract_field(text, ["Gender", "Sex"])
            if not genders
            else None
        ),

        "patient_id": extract_field(
            text,
            ["Patient ID", "Patient Identifier"]
        ),

        "birth_date": extract_field(
            text,
            ["Birth Date", "Date of Birth", "DOB"]
        ),

        "report_date": extract_field(
            text,
            ["Report Date", "Document Date", "Date"]
        )
    }


# ----------------------------------------
# MEDICATION AND DOSAGE EXTRACTION
# ----------------------------------------

DOSAGE_PATTERN = (
    r"\d+(?:\.\d+)?\s*"
    r"(?:mcg|µg|μg|mg|g|mL|ml|IU|units?)"
    r"(?![\w/])"
)


def extract_medications(text, grouped):

    medications = []

    for medication in grouped.get("MEDICATION", []):

        pattern = (
            rf"(?<!\w){re.escape(medication)}(?!\w)"
            rf"[ \t]*[:(=-]?[ \t]*"
            rf"({DOSAGE_PATTERN})"
        )

        matches = re.findall(
            pattern,
            text,
            flags=re.IGNORECASE
        )

        dosages = list(dict.fromkeys(
            clean_text(value)
            for value in matches
        ))

        medications.append({
            "name": medication,

            "dosage": (
                dosages[0]
                if len(dosages) == 1
                else None
            ),

            "dosage_mentions": dosages,

            "relationship": (
                "explicit_text_match"
                if dosages
                else "not_established"
            )
        })

    return medications


# ----------------------------------------
# CLINICAL MEASUREMENT PATTERNS
# ----------------------------------------

MEASUREMENT_PATTERN = (
    r"(?:"
    r"\d{2,3}\s*/\s*\d{2,3}\s*mmHg"
    r"|"
    r"-?\d+(?:\.\d+)?\s*"
    r"(?:"
    r"mmol/mol|mmol/L|mmol/dL|"
    r"mg/dL|g/dL|mg/L|g/L|"
    r"ng/mL|pg/mL|µmol/L|umol/L|"
    r"mmHg|bpm|breaths/min|"
    r"°\s*[CF]|kg/m²|kg|cm|"
    r"mL/min|%"
    r")"
    r")(?![\w/])"
)


def find_measurement_values(text, name):

    pattern = (
        rf"(?<!\w){re.escape(name)}(?!\w)"
        rf"[ \t]*"
        rf"(?:(?:was|is|of|at)\b[ \t]*)?"
        rf"[:=]?[ \t]*"
        rf"({MEASUREMENT_PATTERN})"
    )

    matches = re.findall(
        pattern,
        text,
        flags=re.IGNORECASE
    )

    return list(dict.fromkeys(
        clean_text(value)
        for value in matches
    ))


# ----------------------------------------
# LABORATORY RESULTS
# ----------------------------------------

def extract_laboratory_results(text, grouped):

    results = []

    for test in grouped.get("LAB_TEST", []):

        values = find_measurement_values(
            text,
            test
        )

        results.append({
            "test": test,

            "value": (
                values[0]
                if len(values) == 1
                else None
            ),

            "value_mentions": values,

            "relationship": (
                "explicit_text_match"
                if values
                else "not_established"
            )
        })

    return results


# ----------------------------------------
# VITAL SIGNS
# ----------------------------------------

VITAL_SIGNS = {
    "blood_pressure": [
        "Blood pressure",
        "BP"
    ],

    "heart_rate": [
        "Heart rate",
        "Pulse rate"
    ],

    "body_temperature": [
        "Body temperature",
        "Temperature"
    ],

    "oxygen_saturation": [
        "Oxygen saturation",
        "SpO2"
    ],

    "respiratory_rate": [
        "Respiratory rate"
    ],

    "body_weight": [
        "Body weight",
        "Weight"
    ],

    "body_height": [
        "Body height",
        "Height"
    ],

    "bmi": [
        "Body mass index",
        "BMI"
    ]
}


def extract_vital_signs(text):

    vital_signs = {}

    for key, names in VITAL_SIGNS.items():

        values = []

        for name in names:

            values.extend(
                find_measurement_values(text, name)
            )

        values = list(dict.fromkeys(values))

        if values:

            vital_signs[key] = {
                "value": (
                    values[0]
                    if len(values) == 1
                    else None
                ),

                "value_mentions": values
            }

    return vital_signs


# ----------------------------------------
# FOLLOW-UP INFORMATION
# ----------------------------------------

def extract_follow_up(text):

    return {
        "follow_up_date": extract_field(
            text,
            [
                "Follow-up Date",
                "Follow up Date",
                "Next Appointment",
                "Next Visit"
            ]
        ),

        "recommended_procedure": extract_field(
            text,
            [
                "Recommended Procedure",
                "Recommended Test"
            ]
        )
    }


# ----------------------------------------
# GENERATE CLINICAL SUMMARY
# ----------------------------------------

def generate_clinical_summary(
    text,
    entities,
    source="upload"
):

    if not isinstance(text, str):
        text = ""

    grouped = group_entities(entities)

    patient = extract_patient_information(
        text,
        grouped
    )

    medications = extract_medications(
        text,
        grouped
    )

    laboratory_results = extract_laboratory_results(
        text,
        grouped
    )

    vital_signs = extract_vital_signs(text)

    follow_up = extract_follow_up(text)

    category_breakdown = {
        label: len(values)
        for label, values in grouped.items()
    }

    summary = {
        "patient": patient,

        "diagnoses": grouped.get(
            "DIAGNOSIS", []
        ),

        "symptoms": grouped.get(
            "SYMPTOM", []
        ),

        "medications": medications,

        "laboratory_results": laboratory_results,

        "vital_signs": vital_signs,

        "measurements": grouped.get(
            "MEASUREMENT", []
        ),

        "procedures": grouped.get(
            "PROCEDURE", []
        ),

        "medical_devices": grouped.get(
            "MEDICAL_DEVICE", []
        ),

        "specimens": grouped.get(
            "SPECIMEN", []
        ),

        "observations": grouped.get(
            "OBSERVATION", []
        ),

        "observation_results": grouped.get(
            "OBSERVATION_RESULT", []
        ),

        "encounters": grouped.get(
            "ENCOUNTER", []
        ),

        "dates": grouped.get(
            "DATE", []
        ),

        "follow_up": follow_up,

        "statistics": {
            "total_entities": sum(
                category_breakdown.values()
            ),

            "total_categories": len(
                category_breakdown
            ),

            "diagnosis_count": len(
                grouped.get("DIAGNOSIS", [])
            ),

            "symptom_count": len(
                grouped.get("SYMPTOM", [])
            ),

            "medication_count": len(
                medications
            ),

            "laboratory_test_count": len(
                laboratory_results
            ),

            "vital_sign_count": len(
                vital_signs
            ),

            "category_breakdown": category_breakdown
        },

        "metadata": {
            "source": source,

            "summary_method": (
                "rule_based_clinical_summary"
            ),

            "ai_api_required": False,

            "clinical_validation": False,

            "entity_count_method": (
                "unique_text_and_normalized_label"
            ),

            "limitations": [
                "Extracted mentions may be historical, "
                "negated or hypothetical.",

                "Medication and measurement relationships "
                "are based on explicit nearby text.",

                "Missing values are not inferred.",

                "Multiple values are retained without "
                "assuming which is the latest.",

                "Structured FHIR relationships require "
                "separate resource-level processing."
            ],

            "disclaimer": (
                "Automatically generated summary for "
                "academic and informational purposes. "
                "Verify all information against the "
                "original clinical document."
            )
        }
    }

    return summary
