from database import reports
from utils.pdf_reader import extract_text
from ai.gemini_service import analyze_medical_report
from datetime import datetime
import shutil
import os
from fastapi import APIRouter, UploadFile, File, Form

router = APIRouter()

UPLOAD_DIR = "uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_report(
    patient_id: str = Form(...),
    patient_name: str = Form(...),
    file: UploadFile = File(...)
):

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Extract text from PDF
    report_text = extract_text(file_path)

    # AI Analysis
    ai_result = analyze_medical_report(report_text)

    # Save in MongoDB
    report = {
    "patient_id": patient_id,
    "patient_name": patient_name,
    "filename": file.filename,
    "filepath": file_path,
    "report_text": report_text,
    "ai_analysis": ai_result,
    "uploaded_at": datetime.utcnow().isoformat()
}
    result = await reports.insert_one(report)

    return {
        "message": "Report uploaded successfully",
        "report_id": str(result.inserted_id),
        "analysis": ai_result
    }
