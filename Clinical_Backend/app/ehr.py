
import json
import logging

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.dependencies import get_current_user, get_db
from app.models import User, ClinicalDocument
from app.nlp import analyze_text

from app.ehr_service import (
    FHIRError,
    get_fhir_status,
    get_patients,
    get_patient_details,
    build_clinical_text
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/ehr",
    tags=["EHR Integration"]
)


# Request schema
class EHRImportRequest(BaseModel):
    patient_id: str = Field(
        min_length=1,
        max_length=64,
        pattern=r"^[A-Za-z0-9.-]+$"
    )


# 1. Check FHIR server connection
@router.get("/status")
def ehr_status(
    current_user: User = Depends(get_current_user)
):
    try:
        return get_fhir_status()

    except FHIRError:
        return {
            "connected": False,
            "server": "FHIR Server",
            "fhir_version": None,
            "mode": "read-only",
            "message": "FHIR server unavailable"
        }


# 2. Retrieve and search patients
@router.get("/patients")
def ehr_patients(
    search: str | None = Query(
        default=None,
        max_length=100
    ),
    current_user: User = Depends(get_current_user)
):
    try:
        patients = get_patients(search)

        return {
            "total": len(patients),
            "patients": patients
        }

    except FHIRError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve FHIR patients"
        )


# 3. Retrieve individual patient details
@router.get("/patients/{patient_id}")
def ehr_patient_details(
    patient_id: str,
    current_user: User = Depends(get_current_user)
):
    try:
        details = get_patient_details(patient_id)

        return details

    except FHIRError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve patient details"
        )


# 4. Import and analyze EHR records
@router.post("/import", status_code=201)
def import_ehr_record(
    payload: EHRImportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Retrieve patient information
        details = get_patient_details(payload.patient_id)

        # Convert FHIR resources into clinical text
        clinical_text = build_clinical_text(details)

        if len(clinical_text) > 200000:
            raise HTTPException(
                status_code=413,
                detail="Clinical record is too large"
            )

        # Analyze using existing NLP engine
        entities = analyze_text(clinical_text)

        filename = f"EHR_Patient_{payload.patient_id}.txt"

        # Store in existing clinical_documents table
        document = ClinicalDocument(
            filename=filename,
            extracted_text=clinical_text,
            entities=json.dumps(
                entities,
                ensure_ascii=False
            ),
            status="Processed",
            user_id=current_user.id
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        return {
            "message": "EHR record imported successfully",
            "document_id": document.id,
            "filename": document.filename,
            "patient_id": payload.patient_id,
            "patient_name": details["patient"]["name"],
            "entities": entities,
            "total_entities": len(entities),
            "status": document.status
        }

    except FHIRError:
        raise HTTPException(
            status_code=502,
            detail="Unable to import FHIR record"
        )

    except SQLAlchemyError:
        db.rollback()

        logger.error("EHR database operation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to save EHR document"
        )


# 5. Retrieve imported EHR documents
@router.get("/history")
def ehr_import_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    documents = (
        db.query(ClinicalDocument)
        .filter(
            ClinicalDocument.user_id == current_user.id,
            ClinicalDocument.filename.startswith(
                "EHR_Patient_",
                autoescape=True
            )
        )
        .order_by(ClinicalDocument.id.desc())
        .limit(100)
        .all()
    )

    return {
        "total": len(documents),
        "documents": [
            {
                "id": document.id,
                "filename": document.filename,
                "status": document.status,
                "created_at": document.created_at
            }
            for document in documents
        ]
    }
