
from app.ehr_service import get_code_text

def extract_fhir_entities(details):

    entities = []
    seen = set()

    def add_entity(value, label):

        if value is None:
            return

        value = str(value).strip()

        if not value or value.lower() in {
            "unknown",
            "not recorded",
            "none"
        }:
            return

        key = (value.casefold(), label)

        if key in seen:
            return

        seen.add(key)

        entities.append({
            "text": value,
            "label": label
        })

    def add_date(value):

        if value:
            add_entity(value.split("T")[0], "DATE")

    def add_quantity(quantity, label):

        if not isinstance(quantity, dict):
            return

        value = quantity.get("value")

        if value is None:
            return

        unit = quantity.get("unit", "")

        add_entity(
            f"{value} {unit}".strip(),
            label
        )

    # 1. Patient information

    patient = details.get("patient", {})

    add_entity(
        patient.get("name"),
        "PATIENT_NAME"
    )

    add_date(patient.get("birth_date"))

    # 2. Clinical conditions

    for condition in details.get("conditions", []):

        name = get_code_text(
            condition.get("code", {})
        )

        add_entity(name, "DIAGNOSIS")

        add_date(
            condition.get("onsetDateTime")
        )

        add_date(
            condition.get("recordedDate")
        )

    # 3. Medications and dosages

    for medication in details.get("medications", []):

        name = get_code_text(
            medication.get(
                "medicationCodeableConcept", {}
            )
        )

        if name == "Unknown":
            name = medication.get(
                "medicationReference", {}
            ).get("display")

        add_entity(name, "MEDICATION")

        add_date(medication.get("authoredOn"))

        for instruction in medication.get(
            "dosageInstruction", []
        ):

            for dose in instruction.get(
                "doseAndRate", []
            ):

                add_quantity(
                    dose.get("doseQuantity"),
                    "DOSAGE"
                )

    # 4. Observations and laboratory tests

    for observation in details.get("observations", []):

        name = get_code_text(
            observation.get("code", {})
        )

        categories = set()

        for category in observation.get("category", []):

            for coding in category.get("coding", []):

                code = coding.get("code", "")

                categories.add(code.lower())

        if "laboratory" in categories:
            label = "LAB_TEST"

        elif "vital-signs" in categories:
            label = "MEASUREMENT"

        else:
            label = "OBSERVATION"

        add_entity(name, label)

        add_quantity(
            observation.get("valueQuantity"),
            "MEASUREMENT"
        )

        if observation.get("valueCodeableConcept"):

            add_entity(
                get_code_text(
                    observation["valueCodeableConcept"]
                ),
                "OBSERVATION_RESULT"
            )

        if observation.get("valueString"):

            add_entity(
                observation["valueString"],
                "OBSERVATION_RESULT"
            )

        for component in observation.get("component", []):

            component_name = get_code_text(
                component.get("code", {})
            )

            add_entity(component_name, label)

            add_quantity(
                component.get("valueQuantity"),
                "MEASUREMENT"
            )

        specimen = observation.get("specimen", {})

        add_entity(
            specimen.get("display"),
            "SPECIMEN"
        )

        add_date(
            observation.get("effectiveDateTime")
        )

    # 5. Clinical encounters

    for encounter in details.get("encounters", []):

        for encounter_type in encounter.get("type", []):

            add_entity(
                get_code_text(encounter_type),
                "ENCOUNTER"
            )

        period = encounter.get("period", {})

        add_date(period.get("start"))
        add_date(period.get("end"))

    return entities