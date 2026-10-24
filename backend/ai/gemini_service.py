
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key) if api_key else None

MODEL_NAME = "gemini-3.6-flash"


def generate_ai_response(prompt):
    """Generate a response using the configured Gemini model."""
    if client is None:
        print("Gemini Error: GEMINI_API_KEY is not configured.")
        return None

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
        )

        if response.text:
            return response.text

        print("Gemini Error: The model returned an empty response.")
        return None

    except Exception as e:
        print("Gemini Error:", e)
        return None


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
This is an AI-generated explanation for educational purposes
and is not a medical diagnosis.
"""

    result = generate_ai_response(prompt)

    if result is not None:
        return result

    return "Unable to analyze the medical report."


# --------------------------------------------------
# PATIENT VOICE ASSISTANT
# --------------------------------------------------

def ask_medical_assistant(prompt):
    result = generate_ai_response(prompt)

    if result is not None:
        return result

    return "Sorry, I could not analyze the report right now."
