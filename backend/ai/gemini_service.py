import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("models/gemini-3.6-flash")


def analyze_medical_report(report_text):

    prompt = f"""
You are an experienced medical assistant.

Analyze this medical report.

Medical Report:

{report_text}

Provide:

1. Summary
2. Possible medical conditions
3. Important observations
4. Health advice

Mention that this is AI-generated.
"""

    try:
        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        print(e)
        return str(e)


def ask_medical_assistant(prompt):

    try:
        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        print(e)
        return str(e)
    