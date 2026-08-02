from pydantic import BaseModel

# -----------------------
# Patient Model
# -----------------------
class Patient(BaseModel):
    name: str
    age: int
    gender: str


# -----------------------
# Report Model
# -----------------------
class Report(BaseModel):
    patient_name: str
    report_text: str
    ai_analysis: str
    