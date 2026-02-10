from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.users import EmployeeLogin, CaseStudy
from pydantic import BaseModel
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
import os
import json
import logging
from typing import Optional

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/casestudy", tags=["CaseStudy"])

# OpenAI Configuration
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
if not OPENAI_API_KEY:
    logger.warning("[CaseStudy] OpenAI API key not found. Using fallback questions.")

# Initialize LLM
try:
    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.7,
        openai_api_key=OPENAI_API_KEY
    ) if OPENAI_API_KEY else None
    
    embedding_model = OpenAIEmbeddings(
        model="text-embedding-3-small",
        api_key=OPENAI_API_KEY
    ) if OPENAI_API_KEY else None
except Exception as e:
    logger.error(f"[CaseStudy] Error initializing LLM/Embeddings: {e}")
    llm = None
    embedding_model = None

# Base Directories
# Assuming app/routers/casestudy.py -> app/ -> backend/
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
VECTOR_INDEXES_DIR = os.path.join(BASE_DIR, "vector_indexes")

# Role Mapping
# Maps user_role to (pdf_filename, vector_index_folder_name)
ROLE_MAP = {
    "Manager": {
        "role": "Manager",
        "pdf": "Manager_CS1 - Client Escalation Following a Production Incident_v2.pdf",
        "vector_folder": "Manager_CS1 - Client Escalation Following a Production Incident_v2"
    },
    "Director": {
        "role": "Director",
        "pdf": "Director_CS1_Simple.pdf",
        "vector_folder": "Director_CS1_Simple"
    },
    "Senior Manager": {
        "role": "Senior Manager",
        "pdf": "SeniorMgr_CS1.pdf",
        "vector_folder": "SeniorMgr_CS1"
    }
}

DEFAULT_CASE_STUDY = {
    "role": "Consultant",
    "pdf": "SeniorMgr_CS1.pdf", # Fallback
    "vector_folder": "SeniorMgr_CS1"
}

# Session storage for case study interactions
# In-memory for now, ideally Redis or DB
case_study_sessions = {}

# Pydantic models for requests
class StartCaseStudyRequest(BaseModel):
    username: str

class QuestionRequest(BaseModel):
    username: str

class AnswerRequest(BaseModel):
    username: str
    answer: str

class EndCaseStudyRequest(BaseModel):
    username: str


def get_session(username: str):
    """Get or create session for user"""
    if username not in case_study_sessions:
        case_study_sessions[username] = {
            "chat_history": [],
            "question_count": 0,
            "case_study_info": None # Will hold pdf and vector path
        }
    return case_study_sessions[username]


@router.get("/pdf/{filename}")
async def get_pdf(filename: str):
    """Serve PDF file"""
    file_path = os.path.join(UPLOADS_DIR, filename)
    if os.path.exists(file_path):
        return FileResponse(file_path, media_type="application/pdf")
    raise HTTPException(status_code=404, detail="PDF not found")


@router.get("/info/{username}")
async def get_case_study_info(username: str, db: Session = Depends(get_db)):
    """Get case study info (PDF url) for the user"""
    try:
        # Verify employee exists and get role
        employee = db.query(EmployeeLogin).filter(
            EmployeeLogin.username == username
        ).first()
        
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        user_role = employee.user_role
        case_info = ROLE_MAP.get(user_role, DEFAULT_CASE_STUDY)
        
        return {
            "pdf_url": f"/api/casestudy/pdf/{case_info['pdf']}",
            "filename": case_info['pdf']
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[CaseStudy] Error getting info: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/start")
async def start_case_study(
    request: StartCaseStudyRequest,
    db: Session = Depends(get_db)
):
    """Start a new case study session"""
    username = request.username
    logger.info(f"[CaseStudy] Start request received for username: {username}")
    
    try:
        # Verify employee exists and get role
        employee = db.query(EmployeeLogin).filter(
            EmployeeLogin.username == username
        ).first()
        
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        user_role = employee.user_role
        logger.info(f"[CaseStudy] User role: {user_role}")

        # Determine Case Study based on Role
        case_info = ROLE_MAP.get(user_role, DEFAULT_CASE_STUDY)
        logger.info(f"[CaseStudy] Selected case study info: {case_info}")
        
        # Initialize session
        session = get_session(username)
        session["chat_history"] = []
        session["question_count"] = 0
        session["case_study_info"] = case_info
        
        logger.info(f"[CaseStudy] Session started for {username}")
        
        return {
            "message": "Case study session started",
            "pdf_url": f"/api/casestudy/pdf/{case_info['pdf']}",
            "filename": case_info['pdf']
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[CaseStudy] Error starting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/question")
async def get_next_question(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):
    """Generate next case study question with RAG"""
    username = request.username
    logger.info(f"[CaseStudy] Question request for username: {username}")
    
    try:
        session = get_session(username)
        question_count = session["question_count"]
        chat_history = session["chat_history"]
        case_info = session.get("case_study_info")

        # RAG Retrieval
        context_text = ""
        if case_info and embedding_model:
            try:
                vector_path = os.path.join(VECTOR_INDEXES_DIR, case_info['vector_folder'])
                if os.path.exists(vector_path):
                    vector_store = FAISS.load_local(
                        vector_path, 
                        embedding_model, 
                        allow_dangerous_deserialization=True
                    )
                    
                    # Construct query for retrieval
                    if question_count == 0:
                        query = "executive summary core challenges strategic issues"
                    else:
                        # Use last answer or last question as query
                        query = chat_history[-1] if chat_history else "main challenges"
                        
                    docs = vector_store.similarity_search(query, k=3)
                    context_text = "\n\n".join([doc.page_content for doc in docs])
                    logger.info(f"[CaseStudy] Retrieved {len(docs)} context chunks")
                else:
                    logger.warning(f"[CaseStudy] Vector index not found at {vector_path}")
            except Exception as ve:
                logger.error(f"[CaseStudy] Vector retrieval error: {ve}")

        
        # Generate question using LLM
        if llm:
            try:
                if question_count == 0:
                    # First question
                    system_prompt = f"""You are an expert business consultant interviewing a candidate whose current position is {case_info.get('role', 'manager')} about a specific case study.
                    
Relevant Case Study Context:
{context_text}

Generate an introductory question that helps assess the candidate's understanding of the case and strategic thinking.
Keep the question concise and professional. Do not explicitly mention "based on the context provided"."""
                    
                    messages = [
                        SystemMessage(content=system_prompt),
                        HumanMessage(content="Generate the first question for the case study interview.")
                    ]
                else:
                    # Subsequent questions based on previous answers
                    system_prompt = f"""You are an expert business consultant interviewing a candidate for the position of {case_info.get('role', 'consultant')} about a case study.

Relevant Case Study Context:
{context_text}

Based on the candidate's previous answers and the case context, generate a follow-up question that:
1. Digs deeper into their analysis
2. Tests their business judgment
3. Evaluates their problem-solving approach
Keep the question concise and professional. Do not explicitly mention "based on the context provided"."""
                    
                    # Build context from chat history
                    messages = [SystemMessage(content=system_prompt)]
                    
                    # Add last few exchanges for context
                    for i, entry in enumerate(chat_history[-6:]):  # Last 3 Q&A pairs
                        if i % 2 == 0:  # Question
                            messages.append(AIMessage(content=entry))
                        else:  # Answer
                            messages.append(HumanMessage(content=entry))
                    
                    messages.append(HumanMessage(content=f"Generate question #{question_count + 1} for this case study discussion."))
                
                # Get response from LLM
                response = llm.invoke(messages)
                question = response.content.strip()
                
                logger.info(f"[CaseStudy] LLM generated question: {question[:100]}...")
                
            except Exception as e:
                logger.error(f"[CaseStudy] LLM error: {e}")
                question = get_fallback_question(question_count)
        else:
            question = get_fallback_question(question_count)
        
        # Store question in session
        session["chat_history"].append(question)
        session["question_count"] += 1
        
        return {
            "question": question,
            "question_number": session["question_count"]
        }
        
    except Exception as e:
        logger.error(f"[CaseStudy] Error getting question: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/answer")
async def submit_answer(
    request: AnswerRequest,
    db: Session = Depends(get_db)
):
    """Submit answer to current question"""
    username = request.username
    answer = request.answer
    
    logger.info(f"[CaseStudy] Answer submission from {username}")
    
    try:
        session = get_session(username)
        
        if not answer.strip():
            raise HTTPException(status_code=400, detail="Answer cannot be empty")
        
        # Store answer in session
        session["chat_history"].append(answer)
        
        logger.info(f"[CaseStudy] Answer stored for {username}")
        
        return {
            "message": "Answer submitted successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[CaseStudy] Error submitting answer: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/end")
async def end_case_study(
    request: EndCaseStudyRequest,
    db: Session = Depends(get_db)
):
    """End case study and save to database"""
    username = request.username
    logger.info(f"[CaseStudy] End case study for username: {username}")
    
    try:
        # Get employee name
        employee = db.query(EmployeeLogin).filter(
            EmployeeLogin.username == username
        ).first()
        
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        name = username  # Use username as name as per requirement
        
        # Get session data
        session = case_study_sessions.get(username, {})
        chat_history = session.get("chat_history", [])
        
        # Format chat history as JSON array of Q&A pairs
        formatted_history = []
        for i in range(0, len(chat_history), 2):
            if i + 1 < len(chat_history):
                formatted_history.append({
                    "question_no": (i // 2) + 1,
                    "question": chat_history[i],
                    "answer": chat_history[i + 1]
                })
        
        # Convert to JSON string
        history_json = json.dumps(formatted_history, ensure_ascii=False)
        
        # Save to database
        case_study_record = CaseStudy(
            username=username,
            name=name,
            chat_history=history_json
        )
        
        db.add(case_study_record)
        db.commit()
        db.refresh(case_study_record)
        
        logger.info(f"[CaseStudy] Case study saved to database for {username}")
        
        # Clear session
        if username in case_study_sessions:
            del case_study_sessions[username]
        
        return {
            "message": "Case study completed and saved successfully",
            "sr_no": case_study_record.sr_no
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[CaseStudy] Error ending case study: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


def get_fallback_question(question_count: int) -> str:
    """Fallback questions when LLM is unavailable"""
    questions = [
        "Based on the case study, what do you see as the primary strategic challenge?",
        "How would you evaluate the proposed investment? What factors should the leadership consider?",
        "What are the key risks associated with this initiative, and how would you mitigate them?",
        "How would you address the concerns raised by different stakeholders?",
        "What would be your phased implementation approach?",
        "How would you ensure employee adoption while minimizing resistance to change?",
        "What metrics would you recommend to measure success?",
        "How should the company balance maintaining their brand with innovation?",
        "What alternative strategies could be considered?",
        "What would be your final recommendation to the CEO? Please explain your reasoning."
    ]
    
    return questions[min(question_count, len(questions) - 1)]


@router.get("/test")
async def test_endpoint():
    """Test endpoint"""
    return {"message": "Case study API is working", "llm_available": llm is not None}
