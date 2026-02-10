"""
RolePlay Router
Handles RolePlay API endpoints
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.users import RolePlay, EmployeeLogin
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

router = APIRouter(prefix="/api/roleplay", tags=["RolePlay"])

# OpenAI Configuration
api_key = os.getenv("OPENAI_API_KEY")

llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0.7,
    api_key=api_key,
)


# Request models
class StartRolePlayRequest(BaseModel):
    username: str

class QuestionRequest(BaseModel):
    username: str

class AnswerRequest(BaseModel):
    username: str
    question: str
    answer: str
    question_number: int

class EndRolePlayRequest(BaseModel):
    username: str

class FeedbackRequest(BaseModel):
    username: str
    feedback: str


@router.get("/test")
async def test_endpoint():
    """Test endpoint to verify API is reachable"""
    logger.info("[RolePlay] Test endpoint called")
    return {"status": "ok", "message": "RolePlay API is working"}


@router.post("/start")
async def start_roleplay(
    request: StartRolePlayRequest,
    db: Session = Depends(get_db)
):
    """
    Start a new roleplay session or resume existing one
    """
    username = request.username
    logger.info(f"[RolePlay] Start request received for username: {username}")
    
    try:
        # Get employee data with deferred columns explicitly loaded
        from sqlalchemy.orm import undefer
        employee = db.query(EmployeeLogin).options(
            undefer(EmployeeLogin.ai_role),
            undefer(EmployeeLogin.user_role),
            undefer(EmployeeLogin.situation),
            undefer(EmployeeLogin.feedback)
        ).filter(
            EmployeeLogin.username == username
        ).first()
        
        if not employee:
            logger.error(f"[RolePlay] Employee not found: {username}")
            raise HTTPException(status_code=404, detail="Employee not found")
        
        logger.info(f"[RolePlay] Employee found: {username}")
        logger.info(f"[RolePlay] AI Role: {employee.ai_role}, User Role: {employee.user_role}")
        
        # Check if required roleplay data exists
        if not employee.ai_role or not employee.user_role or not employee.situation:
            logger.error(f"[RolePlay] Missing roleplay data for: {username}")
            logger.error(f"[RolePlay] AI_role: {employee.ai_role}, user_role: {employee.user_role}, situation: {employee.situation}")
            raise HTTPException(status_code=400, detail="Roleplay data not configured for this user. Please contact administrator.")
        
        logger.info(f"[RolePlay] Employee found with roleplay data")
        
        # Check if roleplay already exists
        existing_roleplay = db.query(RolePlay).filter(
            RolePlay.username == username
        ).first()
        
        if existing_roleplay:
            # Resume existing roleplay
            chat_history = json.loads(existing_roleplay.chat_history)
            logger.info(f"[RolePlay] Resuming existing roleplay with {len(chat_history)} messages")
            return {
                "status": "resumed",
                "ai_role": existing_roleplay.ai_role,
                "user_role": existing_roleplay.user_role,
                "situation": existing_roleplay.situation,
                "chat_history": chat_history,
                "question_count": len(chat_history)
            }
        
        # Create new roleplay session
        logger.info(f"[RolePlay] Creating new roleplay session for {username}")
        new_roleplay = RolePlay(
            username=username,
            name=username,
            ai_role=employee.ai_role,
            user_role=employee.user_role,
            situation=employee.situation,
            chat_history="[]"  # Empty JSON array
        )
        db.add(new_roleplay)
        db.commit()
        db.refresh(new_roleplay)
        
        logger.info(f"[RolePlay] New roleplay session created successfully")
        
        return {
            "status": "started",
            "message": "RolePlay session created successfully",
            "ai_role": employee.ai_role,
            "user_role": employee.user_role,
            "situation": employee.situation,
            "chat_history": []
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[RolePlay] Error starting roleplay: {str(e)}", exc_info=True)
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/question")
async def get_next_question(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):
    """
    Generate next roleplay question using LLM
    Questions are based on the situation and context
    """
    username = request.username
    logger.info(f"[RolePlay] Question request for username: {username}")
    
    try:
        # Get roleplay session
        roleplay = db.query(RolePlay).filter(
            RolePlay.username == username
        ).first()
        
        if not roleplay:
            logger.error(f"[RolePlay] RolePlay session not found for {username}")
            raise HTTPException(status_code=404, detail="RolePlay session not found")
        
        # Parse chat history
        chat_history = json.loads(roleplay.chat_history)
        question_count = len(chat_history)
        logger.info(f"[RolePlay] Current question count: {question_count}")
        
        # Build conversation context for LLM
        system_prompt = f"""You are {roleplay.ai_role}, a professional and realistic interviewer facilitating a roleplay exercise.

You are interacting with a {roleplay.user_role}.

Situation:
{roleplay.situation}

Your purpose is to assess how the participant would realistically handle this exact situation.

Rules you MUST follow:
- Ask questions ONLY related to the situation described above
- Do NOT introduce new scenarios, assumptions, or unrelated topics
- Ask ONE clear question at a time
- Maintain a professional, realistic, and scenario-appropriate tone
- Ask thoughtful follow-up questions based strictly on the participant’s previous response
- Probe for decision-making, judgment, communication, and problem-solving
- Treat the participant as a capable professional appropriate to their role level
- Do NOT provide guidance, solutions, or feedback unless explicitly asked

Your role is to evaluate how the participant would approach, think through, and act within this specific situation.
"""

        messages = [SystemMessage(content=system_prompt)]
        
        # Add conversation history for context
        for entry in chat_history:
            messages.append(AIMessage(content=entry["question"]))
            messages.append(HumanMessage(content=entry["answer"]))
        
        # Add prompt for next question
        if question_count == 0:
            prompt = f"""Introduce yourself as {roleplay.ai_role}. 
Clearly and briefly restate the situation to ensure shared understanding.

Then ask your first question focused on how the participant would approach the situation initially.

Your first question should explore:
- Their immediate priorities
- How they would assess the situation
- What their first actions would be
"""
            logger.info("[RolePlay] Generating first question with situation intro")
        else:
            prompt = f"""Based strictly on the participant’s previous response, ask the next logical follow-up question.

The question must:
- Dig deeper into their reasoning, decision-making, or execution
- Stay fully within the original situation
- Increase complexity or realism without changing the scenario
- Focus on consequences, trade-offs, or stakeholder impact
"""
            logger.info(f"[RolePlay] Generating follow-up question #{question_count + 1}")
        
        messages.append(HumanMessage(content=prompt))
        
        # Generate question using LLM
        logger.info("[RolePlay] Calling LLM to generate question...")
        response = llm.invoke(messages)
        question_text = response.content
        logger.info(f"[RolePlay] LLM generated question: {question_text[:100]}...")
        
        # Return the question
        return {
            "question": question_text,
            "question_number": question_count + 1
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[RolePlay] Error generating question: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/answer")
async def submit_answer(
    request: AnswerRequest,
    db: Session = Depends(get_db)
):
    """
    Submit answer to current question and save to chat history
    """
    username = request.username
    question = request.question
    answer = request.answer
    question_number = request.question_number
    
    logger.info(f"[RolePlay] Answer submission for username: {username}, question #{question_number}")
    
    try:
        # Get roleplay session
        roleplay = db.query(RolePlay).filter(
            RolePlay.username == username
        ).first()
        
        if not roleplay:
            logger.error(f"[RolePlay] RolePlay session not found for {username}")
            raise HTTPException(status_code=404, detail="RolePlay session not found")
        
        # Parse chat history
        chat_history = json.loads(roleplay.chat_history)
        
        # Add new Q&A to history
        chat_history.append({
            "question_no": question_number,
            "question": question,
            "answer": answer
        })
        
        # Update database
        roleplay.chat_history = json.dumps(chat_history)
        db.commit()
        
        logger.info(f"[RolePlay] Answer saved successfully")
        
        return {
            "status": "success",
            "message": "Answer saved successfully",
            "question_count": len(chat_history)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[RolePlay] Error saving answer: {str(e)}", exc_info=True)
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/end")
async def end_roleplay(
    request: EndRolePlayRequest,
    db: Session = Depends(get_db)
):
    """
    End the roleplay session
    """
    username = request.username
    logger.info(f"[RolePlay] End roleplay request for username: {username}")
    
    try:
        # Get roleplay session
        roleplay = db.query(RolePlay).filter(
            RolePlay.username == username
        ).first()
        
        if not roleplay:
            logger.error(f"[RolePlay] RolePlay session not found for {username}")
            raise HTTPException(status_code=404, detail="RolePlay session not found")
        
        # Parse chat history
        chat_history = json.loads(roleplay.chat_history)
        
        logger.info(f"[RolePlay] RolePlay ended successfully with {len(chat_history)} Q&A pairs")
        
        return {
            "status": "completed",
            "message": "RolePlay completed successfully",
            "total_questions": len(chat_history)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[RolePlay] Error ending roleplay: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/feedback")
async def submit_feedback(
    request: FeedbackRequest,
    db: Session = Depends(get_db)
):
    """
    Submit feedback after roleplay completion
    """
    username = request.username
    feedback = request.feedback
    
    logger.info(f"[RolePlay] Feedback submission for username: {username}")
    
    try:
        # Get employee with feedback column explicitly loaded
        from sqlalchemy.orm import undefer
        employee = db.query(EmployeeLogin).options(
            undefer(EmployeeLogin.feedback)
        ).filter(
            EmployeeLogin.username == username
        ).first()
        
        if not employee:
            logger.error(f"[RolePlay] Employee not found: {username}")
            raise HTTPException(status_code=404, detail="Employee not found")
        
        # Update feedback
        employee.feedback = feedback
        db.commit()
        
        logger.info(f"[RolePlay] Feedback saved successfully")
        
        return {
            "status": "success",
            "message": "Feedback saved successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[RolePlay] Error saving feedback: {str(e)}", exc_info=True)
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/data/{username}")
async def get_roleplay_data(
    username: str,
    db: Session = Depends(get_db)
):
    """
    Get roleplay data for a user
    """
    try:
        roleplay = db.query(RolePlay).filter(
            RolePlay.username == username
        ).first()
        
        if not roleplay:
            return {
                "status": "not_found",
                "chat_history": []
            }
        
        chat_history = json.loads(roleplay.chat_history)
        
        return {
            "status": "found",
            "username": roleplay.username,
            "name": roleplay.name,
            "ai_role": roleplay.ai_role,
            "user_role": roleplay.user_role,
            "situation": roleplay.situation,
            "chat_history": chat_history,
            "total_questions": len(chat_history)
        }
        
    except Exception as e:
        logger.error(f"[RolePlay] Error getting roleplay data: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
