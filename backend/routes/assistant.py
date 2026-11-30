from bson import ObjectId
from fastapi import APIRouter, HTTPException
from pymongo.errors import PyMongoError

from database import reports, patients
from models import Question
from ai.gemini_service import (
    ask_medical_assistant,
    _normalize_language,
    SUPPORTED_LANGUAGES,
)

router = APIRouter()

NO_REPORT_MESSAGES = {
    "English": "No medical report has been uploaded for this patient yet. Please upload a PDF medical report first, or ask a general medical term question.",
    "Tamil": "இந்த நோயாளிக்கான மருத்துவ அறிக்கை இன்னும் பதிவேற்றப்படவில்லை. முதலில் PDF மருத்துவ அறிக்கையைப் பதிவேற்றவும் அல்லது பொதுவான மருத்துவச் சொல் விளக்கத்தைக் கேட்கவும்.",
    "Hindi": "इस मरीज की कोई मेडिकल रिपोर्ट अभी अपलोड नहीं हुई है। कृपया पहले PDF मेडिकल रिपोर्ट अपलोड करें, या किसी सामान्य मेडिकल शब्द के बारे में पूछें।",
    "Telugu": "ఈ రోగికి ఇంకా వైద్య నివేదిక అప్‌లోడ్ చేయబడలేదు. దయచేసి ముందుగా PDF వైద్య నివేదికను అప్‌లోడ్ చేయండి లేదా సాధారణ వైద్య పదాల గురించి అడగండి.",
    "Malayalam": "ഈ രോഗിക്കായി ഇതുവരെ മെഡിക്കൽ റിപ്പോർട്ട് അപ്‌ലോഡ് ചെയ്തിട്ടില്ല. ദയവായി ആദ്യം ഒരു PDF മെഡിക്കൽ റിപ്പോർട്ട് അപ്‌ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ പൊതുവായ മെഡിക്കൽ പദങ്ങളെക്കുറിച്ച് ചോദിക്കുക.",
}


@router.post("/assistant/{patient_id}")
async def ask_ai(patient_id: str, data: Question):
    if not ObjectId.is_valid(patient_id):
        raise HTTPException(status_code=400, detail="Invalid Patient ID")

    selected_language = _normalize_language(data.language)
    lang_instruction = SUPPORTED_LANGUAGES[selected_language]

    try:
        patient_doc = await patients.find_one({"_id": ObjectId(patient_id)})
        if data.report_id and ObjectId.is_valid(data.report_id):
            report = await reports.find_one(
                {"_id": ObjectId(data.report_id), "patient_id": patient_id}
            )
        else:
            report = await reports.find_one(
                {"patient_id": patient_id},
                sort=[("uploaded_at", -1)],
            )
    except PyMongoError as exc:
        raise HTTPException(
            status_code=503, detail="Database unavailable while loading report context."
        ) from exc

    history_block = ""
    if data.history:
        recent_turns = data.history[-6:]
        formatted_turns = []
        for turn in recent_turns:
            role_label = "Patient" if turn.sender == "user" else "MediLens AI"
            formatted_turns.append(f"{role_label}: {turn.text[:800]}")
        history_block = "\nRECENT CONVERSATION CONTEXT:\n" + "\n".join(formatted_turns)

    if report is None:
        # Allow safe general terminology / health questions even if no report exists,
        # while informing the user clearly that no report is attached.
        prompt = f"""
You are MediLens AI, a helpful medical education assistant.
Respond ENTIRELY in {lang_instruction}.

Note: The patient currently has NO uploaded medical report on file.
If their question asks about "my report" or "my results", politely state: "{NO_REPORT_MESSAGES[selected_language]}"
If their question asks about a general medical term or general wellness topic, explain it simply and calmly in {selected_language}.
{history_block}

PATIENT QUESTION:
{data.question}

SAFETY RULES:
- Never diagnose any condition.
- Never prescribe medicines or suggest changing medication.
- Never invent laboratory results.
- Keep the answer concise (3 to 5 short sentences) so it can be read or spoken aloud easily.
- End with a brief note in {selected_language} that this is informational only and not medical advice.
"""
        answer = ask_medical_assistant(prompt)
        return {
            "answer": answer,
            "language": selected_language,
            "has_report": False,
        }

    report_text = (report.get("report_text") or "").strip()[:30000]
    if not report_text:
        return {
            "answer": NO_REPORT_MESSAGES[selected_language],
            "language": selected_language,
            "has_report": False,
        }

    patient_context = ""
    if patient_doc:
        patient_context = f"Patient profile: Age {patient_doc.get('age', 'N/A')}, Gender {patient_doc.get('gender', 'N/A')}."

    prompt = f"""
You are MediLens AI, speaking directly and empathetically to a patient about their medical report.
Respond ENTIRELY in {lang_instruction}.
Explain every medical term in simple, everyday words in {selected_language}.

{patient_context}
Report File: {report.get('filename', 'Medical Report')}

MEDICAL REPORT:
{report_text}
{history_block}

PATIENT QUESTION:
{data.question}

INSTRUCTIONS:
1. Understand the report values and reference ranges (if provided) before answering.
2. Answer only what is relevant to the patient's question; do NOT read out or copy-paste the whole report.
3. Keep numbers, units, and test names accurate to what appears in the report.
4. Clearly separate what the report shows from general educational explanation.
5. Keep the response concise and natural so it sounds good when spoken aloud (3 to 6 short paragraphs or bullet points).
6. Use calm, reassuring language; never cause unnecessary fear.
7. NEVER diagnose a disease, prescribe medicine, or recommend changing medication.
8. NEVER invent missing lab values or missing reference ranges. If a range is missing, say it was not provided in the report.
9. Recommend consulting a qualified doctor for any abnormal or unclear results.
10. Include a short informational disclaimer in {selected_language} at the end.
"""

    answer = ask_medical_assistant(prompt)

    return {
        "answer": answer,
        "language": selected_language,
        "has_report": True,
        "report_id": str(report["_id"]),
        "report_filename": report.get("filename"),
    }
