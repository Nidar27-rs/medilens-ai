from ai.gemini_service import analyze_medical_report

report = """
Patient Name: Rahul
Age: 30

Blood Pressure: 150/95

Blood Sugar: 220 mg/dL

Symptoms:
Frequent thirst
Fatigue
"""

print(analyze_medical_report(report))