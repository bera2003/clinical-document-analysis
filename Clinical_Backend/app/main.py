
import json
import ast
import logging

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Depends,
    HTTPException,
    status
)

from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine, SessionLocal
from app.models import Base, ClinicalDocument, User
from app.file_reader import read_file
from app.nlp import analyze_text
from app.clinical_summary import generate_clinical_summary
from app.schemas import UserCreate, UserLogin
from app.auth import hash_password, verify_password, router as auth_router
from app.jwt_config import create_access_token
from app.dependencies import get_current_user
from app.ehr import router as ehr_router
from app.contact import router as contact_router


logger = logging.getLogger(__name__)


# ----------------------------------------
# APP INITIALIZATION
# ----------------------------------------

app = FastAPI(
    title="CliniQ - Clinical NLP API"
)

app.include_router(auth_router)
app.include_router(ehr_router)
app.include_router(contact_router)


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

except SQLAlchemyError:
    logger.exception("Database connection failed")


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
# DOCUMENT SOURCE
# ----------------------------------------

def get_document_source(document):

    return "ehr" if is_ehr_document(document) else "upload"


# ----------------------------------------
# ENTITY CATEGORY BREAKDOWN
# ----------------------------------------

def get_category_breakdown(entities):

    category_counts = {}

    for entity in entities:

        label = entity["label"].strip().upper()

        category_counts[label] = (
            category_counts.get(label, 0) + 1
        )

    return dict(
        sorted(
            category_counts.items(),
            key=lambda item: item[1],
            reverse=True
        )
    )


# ----------------------------------------
# DOCUMENT SERIALIZATION
# ----------------------------------------

def serialize_document(document, include_content=False):

    entities = parse_stored_entities(
        document.entities
    )

    result = {
        "id": document.id,

        "filename": document.filename,

        "created_at": (
            document.created_at.isoformat()
            if document.created_at
            else None
        ),

        "status": document.status or "Pending",

        "source": get_document_source(document),

        "total_entities": len(entities),

        "entity_categories": len(
            get_category_breakdown(entities)
        ),

        "character_count": len(
            document.extracted_text or ""
        ),

        "word_count": len(
            (document.extracted_text or "").split()
        ),

        "extraction_method": (
            "structured_fhir"
            if is_ehr_document(document)
            else "clinical_nlp"
        )
    }

    if include_content:

        result["extracted_text"] = (
            document.extracted_text or ""
        )

        result["entities"] = entities

        result["category_breakdown"] = (
            get_category_breakdown(entities)
        )

    return result


# ----------------------------------------
# SECURE DOCUMENT LOOKUP
# ----------------------------------------

def get_owned_document(
    db,
    document_id,
    user_id,
    lock=False
):

    query = db.query(ClinicalDocument).filter(
        ClinicalDocument.id == document_id,
        ClinicalDocument.user_id == user_id
    )

    if lock:
        query = query.with_for_update()

    document = query.first()

    if not document:

        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return document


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

        logger.exception(
            "Unable to save clinical document"
        )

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
# Existing endpoints preserved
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
# DOCUMENT LIBRARY SUMMARY (PROTECTED)
# Lightweight document management endpoint
# ----------------------------------------

@app.get("/api/documents/library")
def get_document_library(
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

    return [
        serialize_document(document)
        for document in documents
    ]


# ----------------------------------------
# VIEW DOCUMENT DETAILS (PROTECTED)
# ----------------------------------------

@app.get("/api/documents/{document_id}")
def get_document_details(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    document = get_owned_document(
        db,
        document_id,
        current_user.id
    )

    return serialize_document(
        document,
        include_content=True
    )


# ----------------------------------------
# REANALYZE DOCUMENT (PROTECTED)
# ----------------------------------------

@app.post("/api/documents/{document_id}/reanalyze")
def reanalyze_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    try:

        document = get_owned_document(
            db,
            document_id,
            current_user.id,
            lock=True
        )

        # EHR records must retain structured extraction.

        if is_ehr_document(document):

            raise HTTPException(
                status_code=409,
                detail=(
                    "EHR records must be reanalyzed "
                    "through the EHR Integration workflow."
                )
            )

        text = document.extracted_text or ""

        if not text.strip():

            raise HTTPException(
                status_code=400,
                detail="This document has no readable clinical text"
            )

        if len(text) > 200000:

            raise HTTPException(
                status_code=413,
                detail="Document text is too large"
            )

        # Preserve the previous entity count.

        previous_entities = parse_stored_entities(
            document.entities
        )

        previous_count = len(previous_entities)

        # Run the latest clinical NLP engine.

        new_entities = analyze_text(text)

        if not isinstance(new_entities, list):

            raise HTTPException(
                status_code=500,
                detail="Invalid NLP extraction result"
            )

        # Update the existing record.
        # No new document is created.

        document.entities = json.dumps(
            new_entities,
            ensure_ascii=False
        )

        document.status = "Completed"

        result = serialize_document(
            document,
            include_content=True
        )

        db.commit()

        return {
            "message": "Document reanalyzed successfully",

            "document_id": document_id,

            "previous_entity_count": previous_count,

            "new_entity_count": len(new_entities),

            "entity_count_change": (
                len(new_entities) - previous_count
            ),

            "extraction_method": "clinical_nlp",

            "status": "Completed",

            "document": result
        }

    except HTTPException:

        db.rollback()
        raise

    except SQLAlchemyError:

        db.rollback()

        logger.error(
            "Database error during document reanalysis"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to update the clinical document"
        )

    except Exception:

        db.rollback()

        logger.error(
            "Clinical document reanalysis failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Document reanalysis failed. Please try again."
        )


# ----------------------------------------
# DELETE DOCUMENT (PROTECTED)
# ----------------------------------------

@app.delete("/api/documents/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    try:

        document = get_owned_document(
            db,
            document_id,
            current_user.id,
            lock=True
        )

        filename = document.filename

        deleted_entities = len(
            parse_stored_entities(
                document.entities
            )
        )

        source = get_document_source(document)

        db.delete(document)
        db.commit()

        return {
            "message": "Document deleted successfully",

            "document_id": document_id,

            "filename": filename,

            "deleted_entities": deleted_entities,

            "source": source,

            "status": "Deleted"
        }

    except HTTPException:

        db.rollback()
        raise

    except SQLAlchemyError:

        db.rollback()

        logger.error(
            "Unable to delete clinical document"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to delete the clinical document"
        )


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
# QUICK ENTITY EXTRACTION AND SUMMARY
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

    try:

        # Extract clinical entities.

        entities = analyze_text(text)

        category_counts = {}

        for entity in entities:

            label = entity["label"]

            category_counts[label] = (
                category_counts.get(label, 0) + 1
            )

        # Generate structured clinical summary.

        summary = generate_clinical_summary(
            text=text,
            entities=entities,
            source="quick_extraction"
        )

        return {
            "message": (
                "Clinical text analyzed successfully"
            ),

            "entities": entities,

            "total_entities": len(entities),

            "category_breakdown": category_counts,

            "summary": summary,

            "status": "Completed"
        }

    except Exception:

        logger.error(
            "Quick clinical extraction failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to analyze clinical text"
        )

    

# ----------------------------------------
# INTELLIGENT CLINICAL SUMMARY (PROTECTED)
# ----------------------------------------

@app.get("/api/documents/{document_id}/summary")
def get_clinical_summary(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    document = get_owned_document(
        db,
        document_id,
        current_user.id
    )

    # Structured EHR summaries require separate
    # resource-level processing.

    if is_ehr_document(document):

        raise HTTPException(
            status_code=409,
            detail=(
                "Structured EHR summaries are not "
                "supported by this endpoint yet."
            )
        )

    text = document.extracted_text or ""

    if not text.strip():

        raise HTTPException(
            status_code=400,
            detail="No clinical text available"
        )

    if len(text) > 200000:

        raise HTTPException(
            status_code=413,
            detail="Document text is too large"
        )

    entities = parse_stored_entities(
        document.entities
    )

    try:

        summary = generate_clinical_summary(
            text=text,
            entities=entities,
            source="upload"
        )

        return {
            "message": (
                "Clinical summary generated successfully"
            ),

            "document_id": document.id,

            "filename": document.filename,

            "created_at": (
                document.created_at.isoformat()
                if document.created_at
                else None
            ),

            "summary": summary,

            "status": "Completed"
        }

    except Exception:

        logger.error(
            "Clinical summary generation failed"
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to generate clinical summary"
            )
        )
