import os
import logging
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

logger = logging.getLogger("medilens.ai")

api_key = os.getenv("GEMINI_API_KEY")

client = (
    genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=35000),
    )
    if api_key
    else None
)

SUPPORTED_LANGUAGES = {
    "English": "simple, clear English",
    "Tamil": "simple, natural Tamil (தமிழ்), explaining any unavoidable medical terms in Tamil",
    "Hindi": "simple, natural Hindi (हिन्दी), explaining any unavoidable medical terms in Hindi",
    "Telugu": "simple, natural Telugu (తెలుగు), explaining any unavoidable medical terms in Telugu",
    "Malayalam": "simple, natural Malayalam (മലയാളം), explaining any unavoidable medical terms in Malayalam",
}

DEFAULT_MODEL_CANDIDATES = [
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
]


def _get_model_candidates() -> list[str]:
    env_model = os.getenv("GEMINI_MODEL", "").strip()
    if env_model:
        return [env_model] + [m for m in DEFAULT_MODEL_CANDIDATES if m != env_model]
    return list(DEFAULT_MODEL_CANDIDATES)


def generate_ai_response(prompt: str) -> str | None:
    """Generate a response using configured Gemini models with resilient fallback."""
    if client is None:
        logger.error("GEMINI_API_KEY is not configured.")
        return None

    for model_name in _get_model_candidates():
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
            )
            if response and response.text and response.text.strip():
                return response.text.strip()
            logger.warning("Gemini model %s returned empty text.", model_name)
        except Exception as exc:
            logger.warning(
                "Gemini model %s failed (%s). Trying fallback if available.",
                model_name,
                type(exc).__name__,
            )

    logger.error("All Gemini model candidates failed to return a response.")
    return None


def _normalize_language(language: str | None) -> str:
    if not language:
        return "English"
    cleaned = language.strip()
    for key in SUPPORTED_LANGUAGES:
        if key.lower() == cleaned.lower():
            return key
    return "English"


# --------------------------------------------------
# FULL MEDICAL REPORT ANALYSIS
# --------------------------------------------------

def analyze_medical_report(report_text: str, language: str = "English") -> str:
    """Generate a structured, patient-friendly, medically safe report explanation."""
    if not report_text or not report_text.strip():
        return "Unable to analyze the medical report because no readable text was found."

    lang_key = _normalize_language(language)
    lang_instruction = SUPPORTED_LANGUAGES[lang_key]
    trimmed_text = report_text.strip()[:35000]

    prompt = f"""
You are MediLens AI, a compassionate, medically responsible report explanation assistant.

Analyze the following laboratory / medical report carefully and write the ENTIRE response in {lang_instruction}.
Every heading, bullet point, medical term explanation, and the disclaimer MUST be written in {lang_key}.

MEDICAL REPORT:
{trimmed_text}

Provide a clear, calm, patient-friendly explanation using these exact section headings (translated naturally into {lang_key}, or kept clear if in English):

1. OVERALL REPORT OVERVIEW
- 2 to 3 calm, simple sentences summarizing what this report covers.

2. IMPORTANT FINDINGS
- Highlight the key findings from the report with actual values and units as written in the report.

3. NORMAL RESULTS
- Briefly reassure the patient about the key results that fall within the reference ranges provided in the report (do not list every minor normal line if the report is very long).

4. ABNORMAL RESULTS
- List any values marked high, low, or outside the provided reference ranges, with the exact value and provided reference range. If none appear abnormal or no reference ranges are provided, clearly state that.

5. WHAT IMPORTANT MEDICAL TERMS MEAN
- Explain 3 to 6 important medical terms or test names from this report in everyday words.

6. SIMPLE EXPLANATION OF VALUES
- Briefly explain in plain language what the main measured values indicate for general health, clearly separating what the report states from general educational context.

7. POSSIBLE QUESTIONS TO ASK A DOCTOR
- Provide 3 to 4 helpful questions the patient can ask their healthcare provider.

8. SUGGESTED NEXT STEPS
- Give 3 to 4 safe, practical next steps for discussing these results with a qualified doctor.

9. DISCLAIMER
- Clearly state in {lang_key} that this AI explanation is for informational and educational purposes only, is NOT a medical diagnosis, and does not replace advice from a qualified healthcare professional.

STRICT MEDICAL SAFETY RULES:
- NEVER claim to diagnose any disease or condition.
- NEVER invent, guess, or fabricate missing laboratory values, units, or reference ranges. If a reference range is not in the report, explicitly say it was not provided.
- NEVER prescribe medicines, suggest dosages, or tell the patient to start, stop, or change any medication.
- Avoid alarming or frightening language; mention calmly when a value needs a doctor's interpretation.
- Do not copy-paste the whole raw report. Keep the total response concise (around 350 to 550 words).
"""

    result = generate_ai_response(prompt)
    if result is not None:
        return result

    return "Unable to analyze the medical report right now. Please try again later."


# --------------------------------------------------
# PATIENT VOICE ASSISTANT
# --------------------------------------------------

def ask_medical_assistant(prompt: str) -> str:
    """Answer a patient's question using the configured Gemini service."""
    result = generate_ai_response(prompt)
    if result is not None:
        return result

    return "Sorry, I could not analyze the report right now. Please try again shortly."
