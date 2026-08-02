import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("models/gemini-3.6-flash")


def analyze_medical_report(report_text):

    prompt = f"""
    You are an experienced medical assistant.

    Analyze the following medical report.

    Report:
    {report_text}

    Provide:
    1. Summary
    2. Possible medical condition
    3. Important observations
    4. General health advice

    Mention clearly that this is AI-generated and not a final medical diagnosis.
    """

    response = model.generate_content(prompt)

    return response.text