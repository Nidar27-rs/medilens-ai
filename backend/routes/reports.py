from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import reports
from fastapi.responses import FileResponse

import os

router = APIRouter()


# -----------------------------
# Get All Reports
# -----------------------------
@router.get("/reports")
async def get_reports():

    data = []

    async for report in reports.find():

        report["_id"] = str(report["_id"])

        data.append(report)

    return data


# -----------------------------
# Get Report by ID
# -----------------------------
@router.get("/report/{report_id}")
async def get_report(report_id: str):

    try:

        report = await reports.find_one(
            {"_id": ObjectId(report_id)}
        )

        if report is None:
            raise HTTPException(
                status_code=404,
                detail="Report not found"
            )

        report["_id"] = str(report["_id"])

        return report

    except:
        raise HTTPException(
            status_code=400,
            detail="Invalid Report ID"
        )


# -----------------------------
# Delete Report
# -----------------------------
@router.delete("/report/{report_id}")
async def delete_report(report_id: str):

    try:

        report = await reports.find_one(
            {"_id": ObjectId(report_id)}
        )

        if report is None:
            raise HTTPException(
                status_code=404,
                detail="Report not found"
            )

        # Delete PDF file
        if os.path.exists(report["filepath"]):
            os.remove(report["filepath"])

        # Delete MongoDB document
        await reports.delete_one(
            {"_id": ObjectId(report_id)}
        )

        return {
            "message": "Report deleted successfully"
        }

    except:
        raise HTTPException(
            status_code=400,
            detail="Invalid Report ID"
        )
@router.get("/patient/{patient_id}/reports")
async def get_patient_reports(patient_id: str):

    data = []

    async for report in reports.find({"patient_id": patient_id}):

        report["_id"] = str(report["_id"])
        data.append(report)

    return data
@router.get("/report/{report_id}/download")
async def download_report(report_id: str):

    report = await reports.find_one({"_id": ObjectId(report_id)})

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return FileResponse(
        report["filepath"],
        filename=report["filename"],
        media_type="application/pdf"
    )
