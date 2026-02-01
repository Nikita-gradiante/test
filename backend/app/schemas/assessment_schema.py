from pydantic import BaseModel
from typing import Optional
from app.models.assessment import SessionPhase

class AnswerSubmission(BaseModel):
    session_id: int
    question_id: str
    answer_text: str

class QuestionResponse(BaseModel):
    question_text: str
    context: Optional[str] = None
    time_remaining_seconds: int
    phase: SessionPhase