from fastapi import APIRouter, HTTPException
from bson import ObjectId
from pymongo.errors import PyMongoError
from database import patients, reports
from models import Patient

router = APIRouter()


def _validate_object_id(value: str, label: str = "Patient") -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(status_code=400, detail=f"Invalid {label} ID")
    return ObjectId(value)


@router.post("/patient")
async def add_patient(patient: Patient):
    try:
        result = await patients.insert_one(patient.model_dump())
        return {
            "message": "Patient Added Successfully",
            "id": str(result.inserted_id),
        }
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while creating patient."
        ) from exc


@router.get("/patients")
async def get_patients():
    try:
        counts: dict[str, int] = {}
        latest_dates: dict[str, str] = {}
        async for rep in reports.find({}, {"patient_id": 1, "uploaded_at": 1}):
            pid = str(rep.get("patient_id", ""))
            if not pid:
                continue
            counts[pid] = counts.get(pid, 0) + 1
            uploaded = rep.get("uploaded_at") or ""
            if uploaded > latest_dates.get(pid, ""):
                latest_dates[pid] = uploaded

        data = []
        async for patient in patients.find().sort("_id", -1):
            pid = str(patient["_id"])
            patient["_id"] = pid
            patient["report_count"] = counts.get(pid, 0)
            patient["latest_report_at"] = latest_dates.get(pid)
            data.append(patient)

        return data
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching patients."
        ) from exc


@router.get("/patient/{patient_id}")
async def get_patient(patient_id: str):
    oid = _validate_object_id(patient_id, "Patient")
    try:
        patient = await patients.find_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while fetching patient."
        ) from exc

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    patient["_id"] = str(patient["_id"])
    return patient


@router.put("/patient/{patient_id}")
async def update_patient(patient_id: str, updated_patient: Patient):
    oid = _validate_object_id(patient_id, "Patient")
    try:
        result = await patients.update_one(
            {"_id": oid},
            {"$set": updated_patient.model_dump()},
        )
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while updating patient."
        ) from exc

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Keep patient_name synced on existing reports
    try:
        await reports.update_many(
            {"patient_id": patient_id},
            {"$set": {"patient_name": updated_patient.name}},
        )
    except PyMongoError:
        pass

    return {"message": "Patient Updated Successfully"}


@router.delete("/patient/{patient_id}")
async def delete_patient(patient_id: str):
    oid = _validate_object_id(patient_id, "Patient")
    try:
        result = await patients.delete_one({"_id": oid})
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while deleting patient."
        ) from exc

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")

    return {"message": "Patient Deleted Successfully"}
