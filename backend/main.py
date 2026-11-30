from datetime import datetime, timedelta, timezone
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError

from database import patients, reports, DB_CONNECTION_MODE
from routes.patients import router as patients_router
from routes.upload import router as upload_router
from routes.reports import router as reports_router
from routes.assistant import router as assistant_router

app = FastAPI(
    title="MediLens AI Backend",
    version="2.0",
)

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
extra_origins = [
    o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(default_origins + extra_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patients_router)
app.include_router(upload_router)
app.include_router(reports_router)
app.include_router(assistant_router)


@app.get("/")
async def home():
    try:
        count = await patients.count_documents({})
        return {
            "message": "MediLens AI Backend is Running!",
            "patients": count,
            "database_mode": DB_CONNECTION_MODE,
        }
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503,
            detail="MongoDB connection unavailable.",
        ) from exc


@app.get("/stats")
async def get_stats():
    try:
        patient_count = await patients.count_documents({})
        report_count = await reports.count_documents({})
        analyses_count = await reports.count_documents(
            {"ai_analysis": {"$exists": True, "$ne": ""}}
        )

        # Recent reports (up to 5, excluding heavy report_text)
        recent_reports = []
        async for rep in reports.find(
            {},
            {
                "patient_id": 1,
                "patient_name": 1,
                "filename": 1,
                "language": 1,
                "uploaded_at": 1,
                "ai_analysis": 1,
            },
        ).sort("uploaded_at", -1).limit(5):
            recent_reports.append(
                {
                    "_id": str(rep["_id"]),
                    "patient_id": rep.get("patient_id"),
                    "patient_name": rep.get("patient_name", "Unknown"),
                    "filename": rep.get("filename", "Report.pdf"),
                    "language": rep.get("language", "English"),
                    "uploaded_at": rep.get("uploaded_at"),
                    "has_analysis": bool(rep.get("ai_analysis")),
                }
            )

        # Recent patients (up to 5) with report counts
        patient_report_counts: dict[str, int] = {}
        language_counts: dict[str, int] = {}
        day_counts: dict[str, int] = {}

        today = datetime.now(timezone.utc).date()
        for offset in range(6, -1, -1):
            day_key = (today - timedelta(days=offset)).isoformat()
            day_counts[day_key] = 0

        async for rep in reports.find(
            {}, {"patient_id": 1, "language": 1, "uploaded_at": 1}
        ):
            pid = str(rep.get("patient_id", ""))
            if pid:
                patient_report_counts[pid] = patient_report_counts.get(pid, 0) + 1

            lang = rep.get("language") or "English"
            language_counts[lang] = language_counts.get(lang, 0) + 1

            uploaded_raw = rep.get("uploaded_at") or ""
            day_part = uploaded_raw[:10]
            if day_part in day_counts:
                day_counts[day_part] += 1

        recent_patients = []
        async for pat in patients.find().sort("_id", -1).limit(5):
            pid = str(pat["_id"])
            recent_patients.append(
                {
                    "_id": pid,
                    "name": pat.get("name", "Patient"),
                    "age": pat.get("age"),
                    "gender": pat.get("gender"),
                    "report_count": patient_report_counts.get(pid, 0),
                }
            )

        # Top patients by report count (real counts)
        all_patients_map: dict[str, str] = {}
        async for pat in patients.find({}, {"name": 1}):
            all_patients_map[str(pat["_id"])] = pat.get("name", "Patient")

        reports_by_patient = [
            {
                "patient_id": pid,
                "patient_name": all_patients_map.get(pid, "Patient"),
                "count": cnt,
            }
            for pid, cnt in sorted(
                patient_report_counts.items(), key=lambda item: item[1], reverse=True
            )[:6]
        ]

        daily_activity = [
            {"date": date_str, "count": cnt}
            for date_str, cnt in day_counts.items()
        ]

        language_breakdown = [
            {"language": lang, "count": cnt}
            for lang, cnt in sorted(
                language_counts.items(), key=lambda item: item[1], reverse=True
            )
        ]

        return {
            "patients": patient_count,
            "reports": report_count,
            "analyses": analyses_count,
            "patients_with_reports": len(patient_report_counts),
            "recent_reports": recent_reports,
            "recent_patients": recent_patients,
            "reports_by_patient": reports_by_patient,
            "daily_activity": daily_activity,
            "language_breakdown": language_breakdown,
            "database_mode": DB_CONNECTION_MODE,
        }
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while loading statistics."
        ) from exc
