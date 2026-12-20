
import re
import spacy


nlp = spacy.load("en_core_web_sm")


# Clinical terminology

SYMPTOMS = [
    "chest pain",
    "shortness of breath",
    "abdominal pain",
    "back pain",
    "joint pain",
    "muscle pain",
    "sore throat",
    "runny nose",
    "nasal congestion",
    "difficulty breathing",
    "loss of appetite",
    "weight loss",
    "fever",
    "cough",
    "headache",
    "vomiting",
    "nausea",
    "fatigue",
    "dizziness",
    "diarrhea",
    "constipation",
    "weakness",
    "swelling",
    "chills",
    "wheezing",
    "palpitations",
    "pain"
]


DISEASES = [
    "type 2 diabetes mellitus",
    "type 1 diabetes mellitus",
    "chronic kidney disease",
    "coronary artery disease",
    "chronic obstructive pulmonary disease",
    "carcinoma in situ of prostate",
    "neoplasm of prostate",
    "prostate cancer",
    "viral sinusitis",
    "acute bronchitis",
    "urinary tract infection",
    "respiratory infection",
    "heart failure",
    "myocardial infarction",
    "hyperlipidemia",
    "hypertension",
    "diabetes mellitus",
    "diabetes",
    "asthma",
    "pneumonia",
    "bronchitis",
    "sinusitis",
    "arthritis",
    "anemia",
    "obesity",
    "tuberculosis",
    "malaria",
    "dengue",
    "influenza",
    "covid-19",
    "hypothyroidism",
    "hyperthyroidism",
    "depression",
    "anxiety",
    "osteoporosis",
    "stroke"
]


MEDICATIONS = [
    "paracetamol",
    "acetaminophen",
    "amoxicillin",
    "azithromycin",
    "ibuprofen",
    "metformin",
    "insulin",
    "aspirin",
    "atorvastatin",
    "rosuvastatin",
    "simvastatin",
    "amlodipine",
    "losartan",
    "lisinopril",
    "atenolol",
    "metoprolol",
    "omeprazole",
    "pantoprazole",
    "cetirizine",
    "salbutamol",
    "albuterol",
    "prednisone",
    "prednisolone",
    "ciprofloxacin",
    "doxycycline",
    "levothyroxine",
    "warfarin",
    "clopidogrel",
    "furosemide",
    "hydrochlorothiazide",
    "tamsulosin",
    "finasteride",
    "vitamin d",
    "vitamin b12",
    "folic acid"
]


LAB_TESTS = [
    "low density lipoprotein cholesterol",
    "high density lipoprotein cholesterol",
    "lipoprotein cholesterol",
    "complete blood count",
    "blood urea nitrogen",
    "fasting blood glucose",
    "random blood glucose",
    "prostate specific antigen",
    "thyroid stimulating hormone",
    "glomerular filtration rate",
    "serum creatinine",
    "total cholesterol",
    "hemoglobin a1c",
    "hemoglobin",
    "haemoglobin",
    "urea nitrogen",
    "blood glucose",
    "white blood cell count",
    "red blood cell count",
    "platelet count",
    "creatinine",
    "cholesterol",
    "triglycerides",
    "bilirubin",
    "hematocrit",
    "hba1c",
    "ldl",
    "hdl",
    "psa",
    "tsh",
    "cbc"
]


SPECIMENS = [
    "blood plasma",
    "whole blood",
    "blood serum",
    "plasma",
    "serum",
    "urine",
    "sputum",
    "saliva",
    "stool",
    "blood"
]


PROCEDURES = [
    "magnetic resonance imaging",
    "computed tomography",
    "electrocardiogram",
    "echocardiogram",
    "blood transfusion",
    "blood test",
    "urine test",
    "ct scan",
    "mri scan",
    "x-ray",
    "ultrasound",
    "biopsy",
    "endoscopy",
    "colonoscopy",
    "vaccination",
    "dialysis",
    "surgery"
]


MEDICAL_DEVICES = [
    "metered dose inhaler",
    "dose inhaler",
    "nebulizer",
    "pacemaker",
    "catheter",
    "inhaler"
]


MEASUREMENT_TERMS = [
    "blood pressure",
    "heart rate",
    "respiratory rate",
    "oxygen saturation",
    "body temperature",
    "body mass index",
    "body weight",
    "body height",
    "pulse rate",
    "bmi",
    "spo2"
]


def analyze_text(text):

    if not isinstance(text, str) or not text.strip():
        return []

    text = text.strip()

    entities = []
    seen = set()
    occupied = []

    def add_entity(value, label):

        if not value:
            return

        value = re.sub(r"\s+", " ", str(value)).strip()

        value = value.strip(" ,;|")

        if not value:
            return

        key = (value.casefold(), label)

        if key in seen:
            return

        seen.add(key)

        entities.append({
            "text": value,
            "label": label
        })

    def overlaps(start, end):

        return any(
            start < existing_end and end > existing_start
            for existing_start, existing_end in occupied
        )

    def add_match(match, label, group=0):

        start, end = match.span(group)

        if overlaps(start, end):
            return

        add_entity(match.group(group), label)

        occupied.append((start, end))

    def extract_terms(terms, label):

        for term in sorted(terms, key=len, reverse=True):

            pattern = (
                r"(?<!\w)"
                + re.escape(term)
                + r"(?!\w)"
            )

            for match in re.finditer(
                pattern,
                text,
                re.IGNORECASE
            ):
                add_match(match, label)

    # 1. Patient names from explicit patient fields.
    # Do not classify every PERSON entity as a patient.

    patient_pattern = (
        r"(?im)^[ \t]*"
        r"(?:patient(?:[ \t]+name)?|name[ \t]+of[ \t]+patient)"
        r"[ \t]*:[ \t]*"
        r"([^\r\n|;]{2,100})"
    )

    for match in re.finditer(patient_pattern, text):

        name = match.group(1).strip()

        name = re.split(
            r"\s+(?:Age|Gender|DOB|Patient ID)\s*:",
            name,
            maxsplit=1,
            flags=re.IGNORECASE
        )[0].strip()

        if re.fullmatch(
            r"[^\W\d_][\w .,'’\-]{1,99}",
            name
        ) and not any(char.isdigit() for char in name):

            add_entity(name, "PATIENT_NAME")

            occupied.append((
                match.start(1),
                match.start(1) + len(name)
            ))

    # 2. Dates

    date_patterns = [
        r"\b\d{4}-\d{2}-\d{2}\b",
        r"\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b",
        (
            r"\b\d{1,2}\s+"
            r"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|"
            r"Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|"
            r"Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|"
            r"Nov(?:ember)?|Dec(?:ember)?)"
            r"\s+\d{4}\b"
        )
    ]

    for pattern in date_patterns:

        for match in re.finditer(
            pattern,
            text,
            re.IGNORECASE
        ):
            add_match(match, "DATE")

    # 3. Clinical measurements

    measurement_patterns = [
        r"\b\d{2,3}\s*/\s*\d{2,3}\s*mmHg\b",
        (
            r"\b\d+(?:\.\d+)?\s*"
            r"(?:mmHg|mg/dL|g/dL|mmol/L|"
            r"mEq/L|mL/min|kg/m2|kg/m²|"
            r"bpm|cm|kg|°C|°F|IU/L|U/L)"
            r"(?!\w)"
        ),
        r"\b\d+(?:\.\d+)?\s*%"
    ]

    for pattern in measurement_patterns:

        for match in re.finditer(
            pattern,
            text,
            re.IGNORECASE
        ):
            add_match(match, "MEASUREMENT")

    # 4. Medication dosage expressions

    dosage_pattern = (
        r"\b\d+(?:\.\d+)?\s*"
        r"(?:mg|mcg|µg|ug|g|mL|IU|units?)"
        r"(?![\w/])"
    )

    for match in re.finditer(
        dosage_pattern,
        text,
        re.IGNORECASE
    ):
        add_match(match, "DOSAGE")

    # 5. Clinical terminology

    extract_terms(DISEASES, "DIAGNOSIS")

    extract_terms(MEDICATIONS, "MEDICATION")

    extract_terms(LAB_TESTS, "LAB_TEST")

    extract_terms(
        MEASUREMENT_TERMS,
        "MEASUREMENT"
    )

    extract_terms(
        MEDICAL_DEVICES,
        "MEDICAL_DEVICE"
    )

    extract_terms(PROCEDURES, "PROCEDURE")

    extract_terms(SYMPTOMS, "SYMPTOM")

    extract_terms(SPECIMENS, "SPECIMEN")

    # 6. Use spaCy for additional date recognition.
    # PERSON and PRODUCT predictions are intentionally
    # not automatically mapped to clinical categories.

    doc = nlp(text)

    for ent in doc.ents:

        if overlaps(ent.start_char, ent.end_char):
            continue

        if ent.label_ == "DATE":

            add_entity(ent.text, "DATE")

            occupied.append((
                ent.start_char,
                ent.end_char
            ))

    # 7. Return entities in consistent category order.

    category_order = {
        "PATIENT_NAME": 0,
        "DIAGNOSIS": 1,
        "SYMPTOM": 2,
        "MEDICATION": 3,
        "DOSAGE": 4,
        "LAB_TEST": 5,
        "MEASUREMENT": 6,
        "SPECIMEN": 7,
        "PROCEDURE": 8,
        "MEDICAL_DEVICE": 9,
        "DATE": 10
    }

    entities.sort(
        key=lambda entity: category_order.get(
            entity["label"], 99
        )
    )

    return entities
