from pydantic import BaseModel, Field, field_validator
from typing import Optional, List


# -----------------------
# Patient Model
# -----------------------
class Patient(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    age: int = Field(..., ge=0, le=130)
    gender: str = Field(..., min_length=1, max_length=32)

    @field_validator("name", "gender")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned


# -----------------------
# Report Model
# -----------------------
class Report(BaseModel):
    patient_name: str
    report_text: str
    ai_analysis: str
    language: Optional[str] = "English"


# -----------------------
# Assistant Request Models
# -----------------------
class ChatHistoryItem(BaseModel):
    sender: str = Field(..., pattern="^(user|ai)$")
    text: str = Field(..., min_length=1, max_length=4000)


class Question(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    language: str = Field(default="English", max_length=40)
    report_id: Optional[str] = None
    history: Optional[List[ChatHistoryItem]] = None

    @field_validator("question")
    @classmethod
    def validate_question(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question cannot be empty")
        return cleaned
