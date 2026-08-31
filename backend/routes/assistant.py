from fastapi import APIRouter
from pydantic import BaseModel

from database import reports
from ai.gemini_service import ask_medical_assistant

router = APIRouter()


class Question(BaseModel):
    question: str
    language: str = "English"

@router.post("/assistant/{patient_id}")
async def ask_ai(patient_id: str, data: Question):

    print("Received Patient ID:", patient_id)

    # Find latest report of this patient
    report = await reports.find_one(
        {"patient_id": patient_id},
        sort=[("uploaded_at", -1)]
    )

    print("Report Found:", report is not None)

    if report is None:

        return {
            "answer": "No medical report found for this patient."
        }

    report_text = report.get("report_text", "")

    if not report_text:

        return {
            "answer": "The report does not contain readable text."
        }

    prompt = f"""

You are MediLens AI.

You are talking directly to a patient.

The patient has uploaded a medical laboratory report.

Your job is NOT to read the report aloud.

Your job is to UNDERSTAND the report and explain only what is useful to the patient.
- Respond in the selected language: {data.language}.
- Explain the report in very simple language.
- Do not simply repeat or read the entire report.
- Mention only the important findings relevant to the patient's question.
- Keep medical values, numbers, units, and test names accurate.

MEDICAL REPORT:
{report_text}

PATIENT QUESTION:
{data.question}

IMPORTANT INSTRUCTIONS:

1. Understand the laboratory values before answering.

2. Do NOT copy the report.

3. Do NOT read every test value.

4. Do NOT repeat headings from the original report.

5. Mention only values relevant to the patient's question.

6. If the patient asks:
   "How is my health?"
   give a short overall health summary.

7. If the patient asks about a particular value,
   explain:
   - what the test means
   - whether the value appears high, low, or within the provided reference range
   - what that could generally mean

8. Use VERY SIMPLE language.

9. Explain medical terms in everyday language.

10. Keep the answer SHORT enough to be spoken aloud.

11. Prefer 3 to 6 short paragraphs or bullet points.

12. Do not unnecessarily repeat information.

13. Do not prescribe medicines or dosages.

14. If something looks abnormal, recommend discussing it with a doctor.

15. If something looks normal, briefly reassure the patient.

16. Never claim to provide a final diagnosis.

17. End with a short disclaimer only when appropriate.

18. When the patient asks for an overall health summary, keep it to around 4-6 short points.

19. Do not mention every normal test. Mention only the important normal findings.

20. Clearly separate important concerns from reassuring findings.

21. If the report contains multiple abnormal results, prioritize the most clinically important ones.

22. Never invent a result, reference range, diagnosis, symptom, or medical history that is not present in the report.


Example style:

"Your report shows a few things that need attention.

Your blood sugar is higher than the provided normal range.
This can be associated with diabetes or difficulty controlling blood sugar.

Your vitamin D level is also low.
Vitamin D is important for healthy bones and muscles.

The good news is that several other important results are within the expected range.

Please discuss the abnormal results with your doctor."

Now answer the patient's question.

"""

    answer = ask_medical_assistant(prompt)

    print("Gemini Response:")
    print(answer)

    return {
        "answer": answer
    }
