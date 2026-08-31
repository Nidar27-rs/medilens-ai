from routes.assistant import router as assistant_router
from routes.upload import router as upload_router
from database import patients, reports
from fastapi.middleware.cors import CORSMiddleware
from routes.reports import router as reports_router
from fastapi import FastAPI, HTTPException
from bson import ObjectId


from database import patients
from models import Patient

app = FastAPI(
    title="MediLens AI Backend",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(upload_router)
app.include_router(reports_router)
app.include_router(assistant_router)

@app.get("/stats")
async def get_stats():

    patient_count = await patients.count_documents({})
    report_count = await reports.count_documents({})

    return {
        "patients": patient_count,
        "reports": report_count,
        "analyses": report_count
    }

@app.get("/")
async def home():
    try:
        count = await patients.count_documents({})
        return {
            "message": "MediLens AI Backend is Running!",
            "patients": count
        }
    except Exception as e:
        return {
            "status": "MongoDB Error",
            "error": str(e)
        }


# Add Patient
@app.post("/patient")
async def add_patient(patient: Patient):

    result = await patients.insert_one(patient.model_dump())

    print("Inserted ID:", result.inserted_id)

    return {
        "message": "Patient Added Successfully",
        "id": str(result.inserted_id)
    }


# Get All Patients
@app.get("/patients")
async def get_patients():

    data = []

    async for patient in patients.find():
        patient["_id"] = str(patient["_id"])
        data.append(patient)

    return data


# Get Patient by ID
@app.get("/patient/{patient_id}")
async def get_patient(patient_id: str):

    try:
        patient = await patients.find_one(
            {"_id": ObjectId(patient_id)}
        )

        if patient is None:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        patient["_id"] = str(patient["_id"])

        return patient

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid Patient ID"
        )


# Update Patient
@app.put("/patient/{patient_id}")
async def update_patient(patient_id: str, updated_patient: Patient):

    try:
        result = await patients.update_one(
            {"_id": ObjectId(patient_id)},
            {"$set": updated_patient.model_dump()}
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        return {
            "message": "Patient Updated Successfully"
        }

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid Patient ID"
        )


# Delete Patient
@app.delete("/patient/{patient_id}")
async def delete_patient(patient_id: str):

    try:
        result = await patients.delete_one(
            {"_id": ObjectId(patient_id)}
        )

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        return {
            "message": "Patient Deleted Successfully"
        }

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid Patient ID"
        )