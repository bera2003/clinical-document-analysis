
import json
import logging

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.dependencies import get_current_user, get_db
from app.models import User, ClinicalDocument

from app.ehr_entities import extract_fhir_entities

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

        return get_patient_details(patient_id)

    except FHIRError:

        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve patient details"
        )


# 4. Import or reprocess EHR records

@router.post("/import", status_code=201)
def import_ehr_record(
    payload: EHRImportRequest,
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    try:

        # Retrieve approved synthetic patient records

        details = get_patient_details(
            payload.patient_id
        )

        # Generate readable clinical document

        clinical_text = build_clinical_text(details)

        if len(clinical_text) > 200000:

            raise HTTPException(
                status_code=413,
                detail="Clinical record is too large"
            )

        # Extract entities directly from FHIR resources

        entities = extract_fhir_entities(details)

        if not entities:

            raise HTTPException(
                status_code=422,
                detail="No clinical entities could be extracted"
            )

        serialized_entities = json.dumps(
            entities,
            ensure_ascii=False
        )

        filename = (
            f"EHR_Patient_{payload.patient_id}.txt"
        )

        # Serialize imports for the same user on
        # databases supporting row-level locking.

        db.query(User).filter(
            User.id == current_user.id
        ).with_for_update().one()

        # Check whether this patient was already imported
        # by the authenticated user.

        existing_document = (
            db.query(ClinicalDocument)
            .filter(
                ClinicalDocument.user_id == current_user.id,
                ClinicalDocument.filename == filename
            )
            .order_by(ClinicalDocument.id.desc())
            .first()
        )

        if existing_document:

            # Avoid overwriting an unrelated uploaded file
            # that happens to have the same filename.

            if not (
                existing_document.extracted_text or ""
            ).lstrip().startswith((
    "EHR CLINICAL RECORD",
    "SYNTHETIC EHR CLINICAL RECORD"
)):

                raise HTTPException(
                    status_code=409,
                    detail="An unrelated document uses this filename"
                )

            # Reprocess existing document

            existing_document.extracted_text = clinical_text

            existing_document.entities = serialized_entities

            existing_document.status = "Processed"

            document = existing_document

            action = "reprocessed"

            message = (
                "EHR record reprocessed successfully"
            )

            response.status_code = 200

        else:

            # Create a new document only when required

            document = ClinicalDocument(
                filename=filename,
                extracted_text=clinical_text,
                entities=serialized_entities,
                status="Processed",
                user_id=current_user.id
            )

            db.add(document)

            action = "imported"

            message = (
                "EHR record imported successfully"
            )

            response.status_code = 201

        # Save changes to the existing database

        db.commit()
        db.refresh(document)

        # Generate entity category statistics

        entity_breakdown = {}

        for entity in entities:

            label = entity["label"]

            entity_breakdown[label] = (
                entity_breakdown.get(label, 0) + 1
            )

        return {
            "message": message,
            "action": action,
            "document_id": document.id,
            "filename": document.filename,
            "patient_id": payload.patient_id,
            "patient_name": details["patient"]["name"],
            "entities": entities,
            "total_entities": len(entities),
            "entity_breakdown": entity_breakdown,
            "extraction_method": "structured_fhir",
            "status": document.status
        }

    except HTTPException:

        db.rollback()
        raise

    except FHIRError:

        db.rollback()

        raise HTTPException(
            status_code=502,
            detail="Unable to import FHIR record"
        )

    except SQLAlchemyError:

        db.rollback()

        logger.error(
            "EHR database operation failed"
        )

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
            ),
             ClinicalDocument.extracted_text.startswith(
        "EHR CLINICAL RECORD",
        autoescape=True
    )
    |
    ClinicalDocument.extracted_text.startswith(
        "SYNTHETIC EHR CLINICAL RECORD",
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
