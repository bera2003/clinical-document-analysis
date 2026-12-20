
import re
import spacy


nlp = spacy.load("en_core_web_sm")


# ----------------------------------------
# CLINICAL TERMINOLOGY
# ----------------------------------------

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
    "blurred vision",
    "frequent urination",
    "excessive thirst",
    "night sweats",
    "dry cough",
    "productive cough",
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
    "type 2 diabetes",
    "type 1 diabetes",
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
    "iron deficiency anemia",
    "gastroesophageal reflux disease",
    "rheumatoid arthritis",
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
    "stroke",
    "migraine",
    "gastritis",
    "epilepsy"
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
    "folic acid",
    "montelukast",
    "levocetirizine",
    "ceftriaxone",
    "diclofenac",
    "glimepiride",
    "sitagliptin"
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
    "liver function test",
    "kidney function test",
    "thyroid function test",
    "lipid profile",
    "serum potassium",
    "serum sodium",
    "c-reactive protein",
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
    "chest x-ray",
    "chest x ray",
    "abdominal ultrasound",
    "pelvic ultrasound",
    "brain mri",
    "brain ct scan",
    "chest ct scan",
    "cardiac catheterization",
    "coronary angiography",
    "physical examination",
    "blood test",
    "urine test",
    "ct scan",
    "mri scan",
    "x-ray",
    "x ray",
    "ultrasound",
    "biopsy",
    "endoscopy",
    "colonoscopy",
    "vaccination",
    "dialysis",
    "surgery",
    "ecg",
    "ekg",
    "mri"
]


MEDICAL_DEVICES = [
    "metered dose inhaler",
    "dose inhaler",
    "nebulizer",
    "pacemaker",
    "catheter",
    "inhaler",
    "glucometer",
    "pulse oximeter",
    "ventilator",
    "oxygen mask",
    "insulin pump"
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


# ----------------------------------------
# CLINICAL NLP EXTRACTION ENGINE
# ----------------------------------------

def analyze_text(text):

    if not isinstance(text, str) or not text.strip():
        return []

    text = text.strip()

    entities = []
    seen = set()
    occupied = []


    # ------------------------------------
    # ENTITY MANAGEMENT
    # ------------------------------------

    def add_entity(value, label):

        if not value:
            return

        value = re.sub(
            r"\s+",
            " ",
            str(value)
        ).strip()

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
            start < existing_end
            and end > existing_start
            for existing_start, existing_end
            in occupied
        )


    def add_match(match, label, group=0):

        start, end = match.span(group)

        if overlaps(start, end):
            return

        add_entity(
            match.group(group),
            label
        )

        occupied.append((start, end))


    def extract_terms(terms, label):

        for term in sorted(
            terms,
            key=len,
            reverse=True
        ):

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


    # ------------------------------------
    # 1. PATIENT NAME EXTRACTION
    # ------------------------------------

    patient_pattern = (
        r"(?im)^[ \t]*"
        r"(?:patient(?:[ \t]+name)?"
        r"|name[ \t]+of[ \t]+patient)"
        r"[ \t]*:[ \t]*"
        r"([^\r\n|;]{2,100})"
    )

    for match in re.finditer(
        patient_pattern,
        text
    ):

        raw_name = match.group(1)

        name = raw_name.strip()

        name = re.split(
            r"\s+(?:Age|Gender|Sex|DOB|Patient ID)\s*:",
            name,
            maxsplit=1,
            flags=re.IGNORECASE
        )[0].strip()

        name = name.strip(" ,;|")

        if (
            re.fullmatch(
                r"[^\W\d_][\w .,'’\-]{1,99}",
                name
            )
            and not any(
                char.isdigit()
                for char in name
            )
        ):

            start = (
                match.start(1)
                + len(raw_name)
                - len(raw_name.lstrip())
            )

            end = start + len(name)

            if not overlaps(start, end):

                add_entity(
                    name,
                    "PATIENT_NAME"
                )

                occupied.append(
                    (start, end)
                )


    # ------------------------------------
    # 2. PATIENT AGE EXTRACTION
    # ------------------------------------

    age_patterns = [

        # Age: 45 years
        # Age: 45
        # Patient Age: 45 years

        (
            r"\b(?:patient[ \t]+)?age"
            r"[ \t]*[:=][ \t]*"
            r"(\d{1,3}(?:[ \t]*"
            r"(?:years?|yrs?|months?|mos?|"
            r"weeks?|days?))?)"
            r"(?![\w.])"
        ),

        # 45-year-old patient
        # 45 year old patient
        # 6-month-old infant

        (
            r"\b(\d{1,3}[ \t-]*"
            r"(?:years?|yrs?|months?|weeks?|days?)"
            r"[ \t-]+old)\b"
        ),

        # 45 years old

        (
            r"\b(\d{1,3}[ \t]+"
            r"(?:years?|yrs?|months?|weeks?|days?)"
            r"[ \t]+old)\b"
        ),

        # aged 45 years
        # aged 45

        (
            r"\baged[ \t]+"
            r"(\d{1,3}(?:[ \t]+"
            r"(?:years?|yrs?|months?|weeks?|days?))?)"
            r"(?![\w.])"
        )
    ]

    for pattern in age_patterns:

        for match in re.finditer(
            pattern,
            text,
            re.IGNORECASE
        ):

            age_value = match.group(1)

            number_match = re.search(
                r"\d+",
                age_value
            )

            if not number_match:
                continue

            age_number = int(
                number_match.group()
            )

            # Basic validation for ages in years.

            if not re.search(
                r"\b(?:months?|mos?|weeks?|days?)\b",
                age_value,
                re.IGNORECASE
            ):

                if age_number > 130:
                    continue

            add_match(
                match,
                "AGE",
                group=1
            )


    # ------------------------------------
    # 3. DOCUMENTED GENDER EXTRACTION
    # ------------------------------------

    gender_patterns = [

        # Gender: Male
        # Sex: Female
        # Gender: Non-binary

        (
            r"\b(?:gender|sex)"
            r"[ \t]*[:=][ \t]*"
            r"(non[- ]?binary|female|male|"
            r"woman|man|other|unknown)"
            r"\b"
        ),

        # 45-year-old male
        # 32 years old female

        (
            r"\b\d{1,3}[ \t-]*"
            r"(?:years?|yrs?|months?|weeks?|days?)"
            r"[ \t-]+old[ \t]+"
            r"(female|male|woman|man)\b"
        ),

        # Female patient
        # Male patient

        (
            r"\b(female|male)"
            r"[ \t]+patient\b"
        ),

        # Patient is a male
        # Patient is female

        (
            r"\bpatient[ \t]+is[ \t]+"
            r"(?:an?[ \t]+)?"
            r"(female|male|woman|man)\b"
        )
    ]

    for pattern in gender_patterns:

        for match in re.finditer(
            pattern,
            text,
            re.IGNORECASE
        ):

            add_match(
                match,
                "GENDER",
                group=1
            )


    # ------------------------------------
    # 4. DATE EXTRACTION
    # ------------------------------------

    date_patterns = [

        # ISO date: 2026-12-20

        r"\b\d{4}-\d{2}-\d{2}\b",

        # Numeric date: 20/12/2026

        r"\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b",

        # Written date: 20 December 2026

        (
            r"\b\d{1,2}\s+"
            r"(?:Jan(?:uary)?|Feb(?:ruary)?|"
            r"Mar(?:ch)?|Apr(?:il)?|May|"
            r"Jun(?:e)?|Jul(?:y)?|"
            r"Aug(?:ust)?|Sep(?:tember)?|"
            r"Oct(?:ober)?|Nov(?:ember)?|"
            r"Dec(?:ember)?)"
            r"\s+\d{4}\b"
        )
    ]

    for pattern in date_patterns:

        for match in re.finditer(
            pattern,
            text,
            re.IGNORECASE
        ):

            add_match(
                match,
                "DATE"
            )


    # ------------------------------------
    # 5. CLINICAL MEASUREMENTS
    # ------------------------------------

    measurement_patterns = [

        # Blood pressure

        r"\b\d{2,3}\s*/\s*\d{2,3}\s*mmHg\b",

        # Clinical measurement units

        (
            r"(?<![\w.])-?\d+(?:\.\d+)?\s*"
            r"(?:mmHg|mg/dL|g/dL|mmol/L|"
            r"mEq/L|mL/min|kg/m2|kg/m²|"
            r"bpm|cm|kg|°C|°F|IU/L|U/L|"
            r"mmol/mol|ng/mL|pg/mL|"
            r"mg/L|g/L|µmol/L|umol/L|"
            r"mmol/dL)"
            r"(?![\w/])"
        ),

        # Percentage measurements

        r"\b\d+(?:\.\d+)?\s*%"
    ]

    for pattern in measurement_patterns:

        for match in re.finditer(
            pattern,
            text,
            re.IGNORECASE
        ):

            add_match(
                match,
                "MEASUREMENT"
            )


    # ------------------------------------
    # 6. MEDICATION DOSAGE EXTRACTION
    # ------------------------------------

    dosage_pattern = (
        r"\b\d+(?:\.\d+)?\s*"
        r"(?:mg|mcg|µg|μg|ug|g|mL|IU|units?)"
        r"(?![\w/])"
    )

    for match in re.finditer(
        dosage_pattern,
        text,
        re.IGNORECASE
    ):

        add_match(
            match,
            "DOSAGE"
        )


    # ------------------------------------
    # 7. CLINICAL TERMINOLOGY EXTRACTION
    # ------------------------------------

    extract_terms(
        DISEASES,
        "DIAGNOSIS"
    )

    extract_terms(
        MEDICATIONS,
        "MEDICATION"
    )

    extract_terms(
        LAB_TESTS,
        "LAB_TEST"
    )

    extract_terms(
        MEASUREMENT_TERMS,
        "MEASUREMENT"
    )

    extract_terms(
        MEDICAL_DEVICES,
        "MEDICAL_DEVICE"
    )

    extract_terms(
        PROCEDURES,
        "PROCEDURE"
    )

    extract_terms(
        SYMPTOMS,
        "SYMPTOM"
    )

    extract_terms(
        SPECIMENS,
        "SPECIMEN"
    )


    # ------------------------------------
    # 8. SPACY NLP DATE RECOGNITION
    # ------------------------------------

    doc = nlp(text)

    for ent in doc.ents:

        if overlaps(
            ent.start_char,
            ent.end_char
        ):
            continue

        if ent.label_ != "DATE":
            continue

        value = ent.text.strip()

        # Do not classify age expressions
        # as calendar dates.

        if re.fullmatch(
            r"\d{1,3}[ \t-]*"
            r"(?:years?|yrs?|months?|weeks?|days?)"
            r"(?:[ \t-]+old)?",
            value,
            re.IGNORECASE
        ):
            continue

        add_entity(
            value,
            "DATE"
        )

        occupied.append((
            ent.start_char,
            ent.end_char
        ))


    # ------------------------------------
    # 9. CONSISTENT CATEGORY ORDER
    # ------------------------------------

    category_order = {
        "PATIENT_NAME": 0,
        "AGE": 1,
        "GENDER": 2,
        "DIAGNOSIS": 3,
        "SYMPTOM": 4,
        "MEDICATION": 5,
        "DOSAGE": 6,
        "LAB_TEST": 7,
        "MEASUREMENT": 8,
        "SPECIMEN": 9,
        "PROCEDURE": 10,
        "MEDICAL_DEVICE": 11,
        "DATE": 12
    }

    entities.sort(
        key=lambda entity: category_order.get(
            entity["label"],
            99
        )
    )

    return entities
