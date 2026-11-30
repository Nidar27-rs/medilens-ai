from datetime import datetime, timezone
import os
import re
import uuid
from bson import ObjectId
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pymongo.errors import PyMongoError

from database import patients, reports
from utils.pdf_reader import extract_text
from ai.gemini_service import analyze_medical_report, _normalize_language

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

os.makedirs(UPLOAD_DIR, exist_ok=True)


def _sanitize_filename(raw_name: str | None) -> str:
    base = os.path.basename(raw_name or "report.pdf")
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base).strip("._")
    if not cleaned:
        cleaned = "report.pdf"
    if not cleaned.lower().endswith(".pdf"):
        cleaned += ".pdf"
    return cleaned


@router.post("/upload")
async def upload_report(
    patient_id: str = Form(...),
    patient_name: str = Form(...),
    language: str = Form("English"),
    file: UploadFile = File(...),
):
    if not ObjectId.is_valid(patient_id):
        raise HTTPException(status_code=400, detail="Invalid Patient ID")

    try:
        patient_doc = await patients.find_one({"_id": ObjectId(patient_id)})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while verifying patient."
        ) from exc

    if patient_doc is None:
        raise HTTPException(status_code=404, detail="Selected patient was not found.")

    raw_filename = file.filename or ""
    if not raw_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400, detail="Only PDF files (.pdf) are supported."
        )

    if file.content_type and file.content_type not in (
        "application/pdf",
        "application/x-pdf",
        "application/octet-stream",
    ):
        raise HTTPException(
            status_code=400, detail="Invalid file MIME type. Please upload a PDF file."
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="PDF file exceeds the 10 MB size limit.",
        )

    if not content.lstrip().startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid PDF document.",
        )

    display_filename = _sanitize_filename(raw_filename)
    stored_filename = f"{uuid.uuid4().hex[:12]}_{display_filename}"
    file_path = os.path.join(UPLOAD_DIR, stored_filename)

    try:
        with open(file_path, "wb") as buffer:
            buffer.write(content)

        try:
            report_text = extract_text(file_path)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail="Unable to read the uploaded PDF. The file may be corrupted.",
            ) from exc

        if not report_text or len(report_text.strip()) < 10:
            raise HTTPException(
                status_code=400,
                detail="No readable text was found in this PDF. Please upload a text-based PDF medical report.",
            )

        selected_language = _normalize_language(language)
        ai_result = analyze_medical_report(report_text, language=selected_language)

        report_doc = {
            "patient_id": patient_id,
            "patient_name": patient_doc.get("name", patient_name.strip()),
            "filename": display_filename,
            "filepath": file_path,
            "file_size": len(content),
            "language": selected_language,
            "report_text": report_text,
            "ai_analysis": ai_result,
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
        }

        result = await reports.insert_one(report_doc)

        return {
            "message": "Report uploaded successfully",
            "report_id": str(result.inserted_id),
            "filename": display_filename,
            "language": selected_language,
            "analysis": ai_result,
        }

    except HTTPException:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise
    except PyMongoError as exc:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=503, detail="Database unavailable while saving report."
        ) from exc
    except Exception as exc:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=500, detail="Unexpected error while processing medical report."
        ) from exc
