from fastapi import APIRouter
from pydantic import BaseModel

from database import reports
from ai.gemini_service import ask_medical_assistant

router = APIRouter()


class Question(BaseModel):
    question: str


@router.post("/assistant/{patient_id}")
async def ask_ai(patient_id: str, data: Question):

    print("Received Patient ID:", patient_id)

    report = await reports.find_one(
        {"patient_id": patient_id},
        sort=[("uploaded_at", -1)]
    )

    print("Report Found:", report)

    if report is None:
        return {
            "answer": "No medical report found for this patient."
        }

    prompt = f"""
You are MediLens AI.

You are helping a patient understand their medical report.

Medical Report:

{report["report_text"]}

Patient Question:

{data.question}

Instructions:

- Answer in very simple English.
- Explain like talking to a normal patient.
- Avoid difficult medical terms.
- If the report looks normal, reassure the patient.
- If there are abnormal values, explain what they could mean.
- Give simple health advice.
- Mention that this is AI-generated and not a final medical diagnosis.
"""

    answer = ask_medical_assistant(prompt)

    print("Gemini Response:")
    print(answer)

    return {
        "answer": answer
    }
