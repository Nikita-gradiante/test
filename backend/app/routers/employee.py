from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_employee
from app.models.users import User
from app.models.assessment import AssessmentSession, SessionPhase, SessionLog
from app.schemas.assessment_schema import AnswerSubmission, QuestionResponse
from app.services.ai_engine import AIEngine
from datetime import datetime

router = APIRouter(prefix="/employee", tags=["Employee Assessment"])

def check_phase_timeout(session: AssessmentSession):
    if not session.start_time: return
    elapsed_minutes = (datetime.utcnow() - session.start_time).total_seconds() / 60
    
    if session.current_phase == SessionPhase.PHASE_1_INTERVIEW and elapsed_minutes > 30:
        session.current_phase = SessionPhase.PHASE_2_CASE_STUDY
    elif session.current_phase == SessionPhase.PHASE_2_CASE_STUDY and elapsed_minutes > 60:
        session.current_phase = SessionPhase.PHASE_3_CASE_QA
    elif session.current_phase == SessionPhase.PHASE_3_CASE_QA and elapsed_minutes > 90:
        session.current_phase = SessionPhase.PHASE_4_ROLEPLAY
    elif session.current_phase == SessionPhase.PHASE_4_ROLEPLAY and elapsed_minutes > 120:
        session.current_phase = SessionPhase.COMPLETED

@router.post("/start/{campaign_id}")
def start_assessment(campaign_id: int, user: User = Depends(get_current_employee), db: Session = Depends(get_db)):
    new_session = AssessmentSession(
        employee_id=user.id,
        campaign_id=campaign_id,
        current_phase=SessionPhase.PHASE_1_INTERVIEW,
        start_time=datetime.utcnow()
    )
    db.add(new_session)
    db.commit()
    return {"message": "Assessment Started", "phase": "Phase 1: Resume Interview"}

@router.get("/question/{session_id}", response_model=QuestionResponse)
def get_next_task(session_id: int, db: Session = Depends(get_db)):
    session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
    check_phase_timeout(session)
    db.commit()

    total_time = 120 * 60
    elapsed = (datetime.utcnow() - session.start_time).total_seconds()
    remaining = max(0, total_time - elapsed)

    question_text = AIEngine.generate_question(session.current_phase, "User Resume Context")
    
    return {
        "question_text": question_text,
        "context": "Case Study Text..." if session.current_phase == SessionPhase.PHASE_2_CASE_STUDY else None,
        "time_remaining_seconds": int(remaining),
        "phase": session.current_phase
    }

@router.post("/submit_answer")
def submit_answer(payload: AnswerSubmission, db: Session = Depends(get_db)):
    log = SessionLog(
        session_id=payload.session_id,
        question=payload.question_id,
        employee_answer=payload.answer_text,
        phase=SessionPhase.PHASE_1_INTERVIEW # Simplify for now
    )
    db.add(log)
    db.commit()
    return {"status": "Saved"}