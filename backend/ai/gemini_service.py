import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel(
    "models/gemini-3.6-flash"
)


# --------------------------------------------------
# FULL MEDICAL REPORT ANALYSIS
# --------------------------------------------------

def analyze_medical_report(report_text):

    prompt = f"""

You are MediLens AI, a medical report explanation assistant.

Analyze the following laboratory report carefully.

MEDICAL REPORT:
{report_text}

Give the patient a SHORT and SIMPLE health summary.

Use exactly this structure:

HEALTH SUMMARY
- Overall health in 2 or 3 simple sentences.

IMPORTANT FINDINGS
- Mention only abnormal or important results.
- Explain each in simple words.
- Include the actual value when available.

WHAT IS NORMAL
- Mention the important normal findings briefly.

WHAT SHOULD I DO?
- Give 3 or 4 simple general suggestions.
- Do not prescribe medicines or dosages.

WHEN TO SEE A DOCTOR
- Mention if medical follow-up is recommended.

IMPORTANT:
- Do NOT repeat the entire medical report.
- Do NOT list every normal laboratory value.
- Do NOT copy the report.
- Convert medical terminology into simple patient-friendly language.
- Keep the answer concise.
- Maximum approximately 350 words.

End with:

Disclaimer:
This is an AI-generated explanation for educational purposes and is not a medical diagnosis.

"""

    try:

        response = model.generate_content(prompt)

        return response.text

    except Exception as e:

        print("Gemini Error:", e)

        return "Unable to analyze the medical report."


# --------------------------------------------------
# PATIENT VOICE ASSISTANT
# --------------------------------------------------

def ask_medical_assistant(prompt):

    try:

        response = model.generate_content(prompt)

        return response.text

    except Exception as e:

        print("Gemini Error:", e)

        return "Sorry, I could not analyze the report right now."
    