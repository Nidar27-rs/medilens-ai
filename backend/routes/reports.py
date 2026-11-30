import os
from bson import ObjectId
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel
from pymongo.errors import PyMongoError

from database import reports
from ai.gemini_service import analyze_medical_report, _normalize_language
from utils.pdf_reader import generate_summary_pdf

router = APIRouter()


class ReanalyzeRequest(BaseModel):
    language: str = "English"


def _validate_report_id(report_id: str) -> ObjectId:
    if not ObjectId.is_valid(report_id):
        raise HTTPException(status_code=400, detail="Invalid Report ID")
    return ObjectId(report_id)


def _serialize_report(report: dict, include_text: bool = True) -> dict:
    doc = dict(report)
    doc["_id"] = str(doc["_id"])
    doc.pop("filepath", None)
    if not include_text:
        doc.pop("report_text", None)
    return doc


# -----------------------------
# Get All Reports
# -----------------------------
@router.get("/reports")
async def get_reports():
    try:
        data = []
        async for report in reports.find().sort("uploaded_at", -1):
            data.append(_serialize_report(report))
        return data
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching reports."
        ) from exc


# -----------------------------
# Get Report by ID
# -----------------------------
@router.get("/report/{report_id}")
async def get_report(report_id: str):
    oid = _validate_report_id(report_id)
    try:
        report = await reports.find_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching report."
        ) from exc

    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")

    return _serialize_report(report)


# -----------------------------
# Reanalyze Report in Language
# -----------------------------
@router.post("/report/{report_id}/reanalyze")
async def reanalyze_report(report_id: str, payload: ReanalyzeRequest):
    oid = _validate_report_id(report_id)
    try:
        report = await reports.find_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching report."
        ) from exc

    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")

    report_text = report.get("report_text", "")
    if not report_text.strip():
        raise HTTPException(
            status_code=400, detail="The report has no readable text to analyze."
        )

    selected_language = _normalize_language(payload.language)
    ai_result = analyze_medical_report(report_text, language=selected_language)

    try:
        await reports.update_one(
            {"_id": oid},
            {"$set": {"ai_analysis": ai_result, "language": selected_language}},
        )
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while updating analysis."
        ) from exc

    return {
        "message": "Report analyzed successfully",
        "language": selected_language,
        "ai_analysis": ai_result,
    }


# -----------------------------
# Delete Report
# -----------------------------
@router.delete("/report/{report_id}")
async def delete_report(report_id: str):
    oid = _validate_report_id(report_id)
    try:
        report = await reports.find_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching report."
        ) from exc

    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")

    filepath = report.get("filepath")
    if filepath and os.path.exists(filepath):
        try:
            os.remove(filepath)
        except OSError:
            pass

    try:
        await reports.delete_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while deleting report."
        ) from exc

    return {"message": "Report deleted successfully"}


# -----------------------------
# Get Reports for Patient
# -----------------------------
@router.get("/patient/{patient_id}/reports")
async def get_patient_reports(patient_id: str):
    if not ObjectId.is_valid(patient_id):
        raise HTTPException(status_code=400, detail="Invalid Patient ID")

    try:
        data = []
        async for report in reports.find({"patient_id": patient_id}).sort(
            "uploaded_at", -1
        ):
            data.append(_serialize_report(report))
        return data
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching patient reports."
        ) from exc


# -----------------------------
# Download Original PDF
# -----------------------------
@router.get("/report/{report_id}/download")
async def download_report(report_id: str):
    oid = _validate_report_id(report_id)
    try:
        report = await reports.find_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching report."
        ) from exc

    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")

    filepath = report.get("filepath", "")
    if not filepath or not os.path.exists(filepath):
        raise HTTPException(
            status_code=404, detail="Original PDF file is missing on the server."
        )

    return FileResponse(
        filepath,
        filename=report.get("filename", "medical_report.pdf"),
        media_type="application/pdf",
    )


# -----------------------------
# Download AI Summary PDF
# -----------------------------
@router.get("/report/{report_id}/summary-pdf")
async def download_summary_pdf(report_id: str):
    oid = _validate_report_id(report_id)
    try:
        report = await reports.find_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching report."
        ) from exc

    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")

    pdf_bytes = generate_summary_pdf(
        patient_name=report.get("patient_name", "Patient"),
        filename=report.get("filename", "Medical Report"),
        uploaded_at=report.get("uploaded_at", "N/A"),
        language=report.get("language", "English"),
        ai_analysis=report.get("ai_analysis", ""),
    )

    base_name = os.path.splitext(report.get("filename", "report"))[0]
    summary_name = f"{base_name}_AI_Summary.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{summary_name}"'
        },
    )
