import enum
from sqlalchemy import Column, Integer, String, Enum
from sqlalchemy.orm import deferred
from app.database import Base

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    HR = "hr"
    EMPLOYEE = "employee"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(Enum(UserRole), default=UserRole.EMPLOYEE)
    full_name = Column(String(255), nullable=True)

class EmployeeLogin(Base):
    __tablename__ = "employee_login"
    
    sr_no = Column(Integer, primary_key=True, index=True)
    username = Column(String(255), unique=True, index=True)
    password = Column(String(255))
    # Map to database columns with exact names (case-sensitive)
    ai_role = deferred(Column('AI_role', String(150), nullable=True))
    user_role = deferred(Column(String(150), nullable=True))
    situation = deferred(Column(String, nullable=True))
    feedback = deferred(Column(String, nullable=True))
    first_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    phase_completed = Column(Integer, default=0, nullable=False)  # 0-3: tracks completed phases

class PersonalInterview(Base):
    __tablename__ = "personal_interview"
    
    sr_no = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(150), index=True, nullable=True)
    name = Column(String(150), nullable=False)
    interview_history = Column(String, nullable=False)  # JSON string

class RolePlay(Base):
    __tablename__ = "role_play"
    
    sr_no = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(150), nullable=False)
    name = Column(String(150), nullable=False)
    ai_role = Column(String(150), nullable=False)
    user_role = Column(String(150), nullable=False)
    situation = Column(String, nullable=False)  # text field
    chat_history = Column(String, nullable=False)  # JSON string

class CaseStudy(Base):
    __tablename__ = "case_study"
    
    sr_no = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(150), nullable=False)
    name = Column(String(150), nullable=False)
    chat_history = Column(String, nullable=False)  # JSON string