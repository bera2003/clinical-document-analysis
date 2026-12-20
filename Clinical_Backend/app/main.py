import json
import ast

from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine, SessionLocal
from app.models import Base, ClinicalDocument, User
from app.file_reader import read_file
from app.nlp import analyze_text
from app.schemas import UserCreate, UserLogin
from app.auth import hash_password, verify_password, router as auth_router
from app.jwt_config import create_access_token
from app.dependencies import get_current_user
from app.ehr import router as ehr_router


# ----------------------------------------
# APP INITIALIZATION
# ----------------------------------------

app = FastAPI(
    title="Clinical Document Analysis Backend"
)

app.include_router(auth_router)
app.include_router(ehr_router)


# ----------------------------------------
# CORS CONFIGURATION
# ----------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://clinical-document-analysis.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------------------------------
# DATABASE INITIALIZATION
# ----------------------------------------

try:
    Base.metadata.create_all(bind=engine)
    print("Database connected successfully")

except SQLAlchemyError as e:
    print("Database connection failed:", e)


# ----------------------------------------
# DATABASE DEPENDENCY
# ----------------------------------------

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# ----------------------------------------
# ENTITY PARSER
# Supports JSON and legacy Python strings
# ----------------------------------------

def parse_stored_entities(raw):

    if not raw:
        return []

    if isinstance(raw, list):
        parsed = raw

    else:
        try:
            parsed = json.loads(raw)

        except (ValueError, TypeError):
            try:
                parsed = ast.literal_eval(raw)

            except (ValueError, SyntaxError, TypeError):
                return []

    if not isinstance(parsed, list):
        return []

    return [
        entity
        for entity in parsed
        if isinstance(entity, dict)
        and isinstance(entity.get("text"), str)
        and isinstance(entity.get("label"), str)
    ]


# ----------------------------------------
# EHR DOCUMENT IDENTIFICATION
# ----------------------------------------

def is_ehr_document(document):

    return (
        (document.filename or "").startswith("EHR_Patient_")
        and (document.extracted_text or "").lstrip().startswith(
            (
                "EHR CLINICAL RECORD",
                "SYNTHETIC EHR CLINICAL RECORD"
            )
        )
    )


# ----------------------------------------
# USER SIGN-UP
# ----------------------------------------

@app.post("/signup")
def signup(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({
        "user_id": new_user.id
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email
        }
    }


# ----------------------------------------
# USER LOGIN
# ----------------------------------------

@app.post("/login")
def login(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    db_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if (
        not db_user
        or not db_user.password
        or not verify_password(
            user.password,
            db_user.password
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    token = create_access_token({
        "user_id": db_user.id
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": db_user.id,
            "name": db_user.name,
            "email": db_user.email
        }
    }


# ----------------------------------------
# FILE UPLOAD (PROTECTED)
# ----------------------------------------

@app.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    text = await read_file(file)

    if not isinstance(text, str) or not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the document"
        )

    if len(text) > 200000:
        raise HTTPException(
            status_code=413,
            detail="Document text is too large"
        )

    filename = file.filename or "Clinical_Document.txt"

    if len(filename) > 255:
        raise HTTPException(
            status_code=400,
            detail="Filename is too long"
        )

    if filename.startswith("EHR_Patient_"):
        raise HTTPException(
            status_code=400,
            detail="This filename prefix is reserved for EHR imports"
        )

    entities = analyze_text(text)

    document = ClinicalDocument(
        filename=filename,
        extracted_text=text,
        entities=json.dumps(
            entities,
            ensure_ascii=False
        ),
        status="Completed",
        user_id=current_user.id
    )

    try:
        db.add(document)
        db.commit()
        db.refresh(document)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save the clinical document"
        )

    return {
        "message": "Document processed successfully",
        "document_id": document.id,
        "filename": document.filename,
        "entities": entities,
        "total_entities": len(entities),
        "status": document.status
    }


# ----------------------------------------
# FETCH USER DOCUMENTS (PROTECTED)
# Supports both existing document endpoints
# ----------------------------------------

@app.get("/documents")
@app.get("/api/documents")
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    documents = (
        db.query(ClinicalDocument)
        .filter(
            ClinicalDocument.user_id == current_user.id
        )
        .order_by(ClinicalDocument.id.desc())
        .all()
    )

    return documents


# ----------------------------------------
# FETCH EXTRACTED ENTITIES (PROTECTED)
# ----------------------------------------

@app.get("/api/entities")
def get_extracted_entities(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    documents = (
        db.query(ClinicalDocument)
        .filter(
            ClinicalDocument.user_id == current_user.id
        )
        .order_by(ClinicalDocument.id.desc())
        .all()
    )

    result = []

    for doc in documents:

        entities = parse_stored_entities(
            doc.entities
        )

        result.append({
            "document_id": doc.id,
            "filename": doc.filename,
            "entities": json.dumps(
                entities,
                ensure_ascii=False
            )
        })

    return result


# ----------------------------------------
# DASHBOARD STATISTICS (PROTECTED)
# Actual database-driven statistics
# ----------------------------------------

@app.get("/api/dashboard/stats")
def dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    documents = db.query(ClinicalDocument).filter(
        ClinicalDocument.user_id == current_user.id
    ).all()

    total_entities = 0
    ehr_records = 0
    category_counts = {}

    for doc in documents:

        entities = parse_stored_entities(
            doc.entities
        )

        total_entities += len(entities)

        if is_ehr_document(doc):
            ehr_records += 1

        for entity in entities:

            label = entity["label"].strip().upper()

            category_counts[label] = (
                category_counts.get(label, 0) + 1
            )

    category_counts = dict(
        sorted(
            category_counts.items(),
            key=lambda item: item[1],
            reverse=True
        )
    )

    return {
        "documentsProcessed": len(documents),

        "entitiesExtracted": total_entities,

        "accuracy": None,

        "activeIntegrations": None,

        "ehrRecords": ehr_records,

        "uploadedReports": len(documents) - ehr_records,

        "entityCategories": len(category_counts),

        "categoryBreakdown": category_counts
    }


# ----------------------------------------
# DASHBOARD PROCESSING HISTORY (PROTECTED)
# Uses actual document creation timestamps
# ----------------------------------------

@app.get("/api/dashboard/logs")
def dashboard_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    documents = (
        db.query(ClinicalDocument)
        .filter(
            ClinicalDocument.user_id == current_user.id
        )
        .order_by(ClinicalDocument.id.desc())
        .limit(5)
        .all()
    )

    logs = []

    for doc in documents:

        ehr_record = is_ehr_document(doc)

        message = (
            f"Imported EHR record: {doc.filename}"
            if ehr_record
            else f"Processed document: {doc.filename}"
        )

        document_status = (
            doc.status or ""
        ).strip().lower()

        if document_status in {
            "failed", "error"
        }:
            log_status = "error"

        elif document_status in {
            "processing", "in progress"
        }:
            log_status = "processing"

        else:
            log_status = "success"

        logs.append({
            "id": str(doc.id),

            "message": message,

            "status": log_status,

            "timestamp": (
                doc.created_at.isoformat()
                if doc.created_at
                else None
            ),

            "source": (
                "ehr" if ehr_record else "upload"
            )
        })

    return logs


# ----------------------------------------
# QUICK ENTITY EXTRACTION (PROTECTED)
# Analyzes text without saving a document
# ----------------------------------------

@app.post("/api/extract")
def extract_entities_from_text(
    payload: dict,
    current_user: User = Depends(get_current_user)
):

    text = payload.get("text", "")

    if not isinstance(text, str) or not text.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter clinical text"
        )

    text = text.strip()

    if len(text) > 20000:
        raise HTTPException(
            status_code=413,
            detail="Text must not exceed 20000 characters"
        )

    entities = analyze_text(text)

    category_counts = {}

    for entity in entities:

        label = entity["label"]

        category_counts[label] = (
            category_counts.get(label, 0) + 1
        )

    return {
        "message": "Clinical text analyzed successfully",

        "entities": entities,

        "total_entities": len(entities),

        "category_breakdown": category_counts,

        "status": "Completed"
    }