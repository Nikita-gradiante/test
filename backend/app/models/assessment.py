from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float, Text, Enum
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum

class SessionPhase(str, enum.Enum):
    NOT_STARTED = "not_started"
    PHASE_1_INTERVIEW = "phase_1_interview"
    PHASE_2_CASE_STUDY = "phase_2_case_study"
    PHASE_3_CASE_QA = "phase_3_case_qa"
    PHASE_4_ROLEPLAY = "phase_4_roleplay"
    COMPLETED = "completed"

class Campaign(Base):
    __tablename__ = "campaigns"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    hr_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

class AssessmentSession(Base):
    __tablename__ = "assessment_sessions"
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("users.id"))
    campaign_id = Column(Integer, ForeignKey("campaigns.id"))
    
    current_phase = Column(Enum(SessionPhase), default=SessionPhase.NOT_STARTED)
    start_time = Column(DateTime, nullable=True)
    
    ai_score = Column(Float, nullable=True)
    ai_feedback_summary = Column(Text, nullable=True)
    hr_decision = Column(String, default="PENDING")

    logs = relationship("SessionLog", back_populates="session")

class SessionLog(Base):
    __tablename__ = "session_logs"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("assessment_sessions.id"))
    phase = Column(Enum(SessionPhase))
    question = Column(Text)
    employee_answer = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
    session = relationship("AssessmentSession", back_populates="logs")