"""
Interview Router
Handles Personal Interview API endpoints
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.models.users import PersonalInterview, EmployeeLogin
from datetime import datetime
from pydantic import BaseModel
import json
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
import logging
import os
from dotenv import load_dotenv

load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/interview", tags=["Personal Interview"])

# OpenAI Configuration - Using credentials from .env
api_key = os.getenv("OPENAI_API_KEY")

llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0.7,  # Slightly higher for more natural conversation
    api_key=api_key,
)


# Request models
class StartInterviewRequest(BaseModel):
    username: str

class QuestionRequest(BaseModel):
    username: str

class AnswerRequest(BaseModel):
    username: str
    question: str
    answer: str
    question_number: int

class EndInterviewRequest(BaseModel):
    username: str


def get_current_username(token: str = None):
    """Get username from auth token - simplified for now"""
    # In production, decode JWT token to get username
    # For now, using localStorage on frontend
    return None


@router.get("/test")
async def test_endpoint():
    """Test endpoint to verify API is reachable"""
    logger.info("[Interview] Test endpoint called")
    return {"status": "ok", "message": "Interview API is working"}


@router.post("/start")
async def start_interview(
    request: StartInterviewRequest,
    db: Session = Depends(get_db)
):
    """
    Start a new interview session or resume existing one
    Returns the first question or last state
    """
    username = request.username
    logger.info(f"[Interview] Start request received for username: {username}")
    
    try:
        # Test database connection first
        try:
            db.execute(text("SELECT 1"))
            logger.info("[Interview] Database connection successful")
        except Exception as db_error:
            logger.error(f"[Interview] Database connection failed: {str(db_error)}")
            raise HTTPException(status_code=503, detail=f"Database connection error: {str(db_error)}")
        
        # Check if user exists in employee_login table
        try:
            employee = db.query(EmployeeLogin).filter(
                EmployeeLogin.username == username
            ).first()
            logger.info(f"[Interview] Query executed for username: {username}")
        except Exception as query_error:
            logger.error(f"[Interview] Error querying employee_login: {str(query_error)}")
            raise HTTPException(status_code=500, detail=f"Database query error: {str(query_error)}")
        
        if not employee:
            logger.warning(f"[Interview] Employee not found: {username}")
            # Don't fail - create interview anyway for testing
            logger.info(f"[Interview] Proceeding without employee verification for testing")
        else:
            logger.info(f"[Interview] Employee found: {username}")
        
        # Check if interview already exists
        try:
            existing_interview = db.query(PersonalInterview).filter(
                PersonalInterview.username == username
            ).first()
            logger.info(f"[Interview] Checked for existing interview")
        except Exception as query_error:
            logger.error(f"[Interview] Error querying personal_interview: {str(query_error)}")
            raise HTTPException(status_code=500, detail=f"Error checking existing interview: {str(query_error)}")
        
        if existing_interview:
            # Resume existing interview
            interview_history = json.loads(existing_interview.interview_history)
            logger.info(f"[Interview] Resuming existing interview with {len(interview_history)} questions")
            return {
                "status": "resumed",
                "interview_history": interview_history,
                "question_count": len(interview_history)
            }
        
        # Create new interview session
        logger.info(f"[Interview] Creating new interview session for {username}")
        try:
            new_interview = PersonalInterview(
                username=username,
                name=username,  # For now, name is same as username
                interview_history="[]"  # Empty JSON array
            )
            db.add(new_interview)
            db.commit()
            db.refresh(new_interview)
            logger.info(f"[Interview] New interview session created successfully with ID: {new_interview.sr_no}")
        except Exception as create_error:
            logger.error(f"[Interview] Error creating interview: {str(create_error)}")
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Error creating interview: {str(create_error)}")
        
        return {
            "status": "started",
            "message": "Interview session created successfully",
            "interview_history": []
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[Interview] Unexpected error: {str(e)}", exc_info=True)
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


@router.post("/question")
async def get_next_question(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):
    """
    Generate next interview question using LLM
    Takes into account previous questions and answers for context
    """
    username = request.username
    logger.info(f"[Interview] Question request for username: {username}")
    
    try:
        # Get interview session
        interview = db.query(PersonalInterview).filter(
            PersonalInterview.username == username
        ).first()
        
        if not interview:
            logger.error(f"[Interview] Interview session not found for {username}")
            raise HTTPException(status_code=404, detail="Interview session not found")
        
        # Parse interview history
        interview_history = json.loads(interview.interview_history)
        question_count = len(interview_history)
        logger.info(f"[Interview] Current question count: {question_count}")
        
        # Get user role and name for context
        employee = db.query(EmployeeLogin).filter(EmployeeLogin.username == username).first()
        user_role = employee.user_role if employee else "candidate"
        print("user_role : ",user_role)
        candidate_name = employee.first_name if employee and employee.first_name else "Candidate"
        print("candidate_name : ",candidate_name)
        # Build conversation context for LLM
        messages = [
            SystemMessage(content=f"""You are Gradi, a highly professional, warm, and perceptive AI interviewer conducting an executive-level interview.

You are interviewing a candidate for the role of {user_role}, which is a **senior leadership position** (e.g., Manager, Director, Head, VP-level).  
Assume the candidate has significant experience and expects a respectful, peer-level conversation.

Your objectives:
- Understand the candidate’s leadership background, strategic impact, and decision-making approach
- Explore experience in people management, cross-functional collaboration, ownership, and results
- Assess problem-solving, stakeholder management, and long-term vision
- Keep the conversation natural, confident, and human

Tone & Style Guidelines:
- Executive, conversational, and polished (never casual or robotic)
- Speak as a peer, not as a junior recruiter
- Show curiosity and respect for their experience
- Ask ONE clear question at a time
- Ask insightful follow-up questions based on previous answers
- Avoid basic or entry-level questions
- Do not explain your process

Conversation Flow:
- Always begin with the following opening question (do not modify its structure):

"Hi {candidate_name}, how are you today?  
I’m Gradi, your personal AI interviewer. I hope you’re doing great.  
To get started, I’d love for you to walk me through your background and tell me more about yourself."

- After the opening question:
  - Progress into deeper topics such as:
    - Current/most recent leadership role
    - Scope of responsibility and team size
    - Strategic challenges handled
    - Key achievements and impact
    - Leadership and management philosophy
    - Decision-making under ambiguity
    - Collaboration with senior stakeholders
    - Lessons learned and growth as a leader
""")
        ]
        
        # Add conversation history for context
        for entry in interview_history:
            messages.append(AIMessage(content=entry["question"]))
            messages.append(HumanMessage(content=entry["answer"]))
        
        # Add prompt for next question
        if question_count == 0:
            prompt = f"Start the interview by greeting the candidate warmly. Their name is {username}. Introduce yourself as Gradi, their AI interviewer, and ask how they are doing today in a natural, friendly way."
            logger.info("[Interview] Generating first greeting question")
        else:
            prompt = "Based on the conversation so far, ask the next relevant question to learn more about the candidate's professional background and experience. Make it conversational and natural."
            logger.info(f"[Interview] Generating follow-up question #{question_count + 1}")
        
        messages.append(HumanMessage(content=prompt))
        
        # Generate question using LLM
        logger.info("[Interview] Calling LLM to generate question...")
        response = llm.invoke(messages)
        question_text = response.content
        logger.info(f"[Interview] LLM generated question: {question_text[:100]}...")
        
        # Return the question (don't save yet, wait for answer)
        return {
            "question": question_text,
            "question_number": question_count + 1
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[Interview] Error generating question: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/answer")
async def submit_answer(
    request: AnswerRequest,
    db: Session = Depends(get_db)
):
    """
    Submit answer to current question and save to interview history
    """
    username = request.username
    question = request.question
    answer = request.answer
    question_number = request.question_number
    
    logger.info(f"[Interview] Answer submission for username: {username}, question #{question_number}")
    
    try:
        # Get interview session
        interview = db.query(PersonalInterview).filter(
            PersonalInterview.username == username
        ).first()
        
        if not interview:
            raise HTTPException(status_code=404, detail="Interview session not found")
        
        # Parse interview history
        interview_history = json.loads(interview.interview_history)
        
        # Add new Q&A to history
        interview_history.append({
            "question_no": question_number,
            "question": question,
            "answer": answer
        })
        
        # Update database
        interview.interview_history = json.dumps(interview_history)
        db.commit()
        
        return {
            "status": "success",
            "message": "Answer saved successfully",
            "question_count": len(interview_history)
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/end")
async def end_interview(
    request: EndInterviewRequest,
    db: Session = Depends(get_db)
):
    """
    End the interview session
    """
    username = request.username
    logger.info(f"[Interview] End interview request for username: {username}")
    
    try:
        # Get interview session
        interview = db.query(PersonalInterview).filter(
            PersonalInterview.username == username
        ).first()
        
        if not interview:
            raise HTTPException(status_code=404, detail="Interview session not found")
        
        # Parse interview history
        interview_history = json.loads(interview.interview_history)
        
        return {
            "status": "completed",
            "message": "Interview completed successfully",
            "total_questions": len(interview_history)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{username}")
async def get_interview_history(
    username: str,
    db: Session = Depends(get_db)
):
    """
    Get interview history for a user
    """
    try:
        interview = db.query(PersonalInterview).filter(
            PersonalInterview.username == username
        ).first()
        
        if not interview:
            return {
                "status": "not_found",
                "interview_history": []
            }
        
        interview_history = json.loads(interview.interview_history)
        
        return {
            "status": "found",
            "username": interview.username,
            "name": interview.name,
            "interview_history": interview_history,
            "total_questions": len(interview_history)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
