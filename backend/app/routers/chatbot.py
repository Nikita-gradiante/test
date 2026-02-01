"""
Chatbot Router - AI Interview Chatbot for Case Studies
Integrated from gradinate_chatbot for simplified deployment
"""

import os
from fastapi import APIRouter, Request, HTTPException, Depends
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
import json

# Try to import AI libraries (optional for basic functionality)
try:
    from openai import OpenAI
    from langchain_openai import ChatOpenAI, OpenAIEmbeddings
    from langchain_community.vectorstores import FAISS
    from langchain_core.runnables import RunnableLambda
    from PyPDF2 import PdfReader
    AI_AVAILABLE = True
except ImportError:
    AI_AVAILABLE = False
    print("Warning: AI libraries not available. Using mock responses.")

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

# Setup directories
# __file__ is in app/routers/chatbot.py
# os.path.dirname(__file__) = app/routers
# os.path.dirname(os.path.dirname(__file__)) = app
APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATES_DIR = os.path.join(APP_DIR, "templates")

# Directories - these should be at backend level (parent of app)
BACKEND_DIR = os.path.dirname(APP_DIR)
UPLOAD_FOLDER = os.path.join(BACKEND_DIR, "uploads")
VECTOR_FOLDER = os.path.join(BACKEND_DIR, "vector_indexes")

# Create directories if they don't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(VECTOR_FOLDER, exist_ok=True)

# OpenAI Configuration - MUST use environment variable
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Initialize AI components if available
client = None
embedding_model = None
if AI_AVAILABLE and OPENAI_API_KEY:
    try:
        client = OpenAI(api_key=OPENAI_API_KEY)
        embedding_model = OpenAIEmbeddings(model="text-embedding-3-small", api_key=OPENAI_API_KEY)
    except Exception as e:
        print(f"Error initializing AI: {e}")

# In-memory session storage (use Redis in production)
chatbot_sessions: Dict[str, dict] = {}

# Hardcoded case studies for development
HARDCODED_CASE_STUDIES = [
    {
        "Filename": "Tesla_Case_Study.pdf",
        "Title": "Tesla: Electric Vehicle Revolution",
        "Industry": "Automotive",
        "Case_Study_Reading_Time": 30,
        "Interview_Time": 45
    },
    {
        "Filename": "Walmart_Case_Study.pdf",
        "Title": "Walmart: Retail Giant Strategy",
        "Industry": "Retail",
        "Case_Study_Reading_Time": 30,
        "Interview_Time": 45
    },
    {
        "Filename": "Zoho_Case_Study.pdf",
        "Title": "Zoho: SaaS Success Story",
        "Industry": "Technology",
        "Case_Study_Reading_Time": 30,
        "Interview_Time": 45
    }
]

# Pydantic models
class StartInterviewRequest(BaseModel):
    case_study: str
    open_book: bool = False

class SubmitAnswerRequest(BaseModel):
    answer: str

class SaveResultsRequest(BaseModel):
    responses: List[dict]
    feedback: Optional[str] = ""


def get_session(user_id: str) -> dict:
    """Get or create session for user"""
    if user_id not in chatbot_sessions:
        chatbot_sessions[user_id] = {
            "user": user_id,
            "case_study": None,
            "chat_history": [],
            "question_count": 0,
            "covered_topics": [],
            "consecutive_followups": 0,
            "open_book": False,
            "responses": [],
            "interview_start_time": None
        }
    return chatbot_sessions[user_id]


# ===== Routes =====

@router.get("/", response_class=HTMLResponse)
async def chatbot_home(request: Request, user: str = "employee@example.com", name: str = "Test User"):
    """
    Main chatbot page - renders the bot interface
    Pass user info via query params to skip login
    """
    # Initialize session for user
    session = get_session(user)
    session["name"] = name
    session["candidate_type"] = "Student"
    
    # Read and return the HTML template directly
    template_path = os.path.join(TEMPLATES_DIR, "bot_v1.html")
    with open(template_path, 'r', encoding='utf-8') as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)


@router.get("/check_session")
async def check_session(user: str = "employee@example.com"):
    """Check if user has valid session"""
    session = get_session(user)
    return {
        "user": session.get("user"),
        "name": session.get("name", "Test User"),
        "user_type": "candidate",
        "candidate_type": session.get("candidate_type", "Student"),
        "current_role": session.get("current_role", ""),
        "future_role": session.get("future_role", ""),
        "roles_required": False,
        "institute": "",
        "email": user
    }


@router.get("/get_case_studies")
async def get_case_studies(user: str = "employee@example.com"):
    """Get available case studies"""
    # Check for actual PDF files in upload folder
    case_studies = []
    industries = set()
    
    if os.path.exists(UPLOAD_FOLDER):
        pdf_files = [f for f in os.listdir(UPLOAD_FOLDER) if f.endswith('.pdf')]
        for pdf in pdf_files:
            case_studies.append({
                "Filename": pdf,
                "Title": pdf.replace('.pdf', '').replace('_', ' '),
                "Industry": "General",
                "Case_Study_Reading_Time": 30,
                "Interview_Time": 45
            })
            industries.add("General")
    
    # If no PDFs found, use hardcoded case studies
    if not case_studies:
        case_studies = HARDCODED_CASE_STUDIES
        industries = {"Automotive", "Retail", "Technology"}
    
    return {
        "case_studies": case_studies,
        "industries": sorted(list(industries))
    }


@router.post("/start_interview")
async def start_interview(request: StartInterviewRequest, user: str = "employee@example.com"):
    """Start the interview with selected case study"""
    session = get_session(user)
    session["case_study"] = request.case_study
    session["open_book"] = request.open_book
    session["chat_history"] = []
    session["question_count"] = 0
    session["covered_topics"] = []
    session["consecutive_followups"] = 0
    session["responses"] = []
    session["interview_start_time"] = datetime.now().isoformat()
    
    return {"message": "Interview started!", "case_study": request.case_study}


@router.get("/get_case_study")
async def get_case_study_content(user: str = "employee@example.com"):
    """Get the content of the selected case study"""
    session = get_session(user)
    case_study_name = session.get("case_study")
    
    if not case_study_name:
        raise HTTPException(status_code=400, detail="No case study selected")
    
    filepath = os.path.join(UPLOAD_FOLDER, case_study_name)
    
    # Try to read PDF if it exists
    if os.path.exists(filepath):
        try:
            pdf_reader = PdfReader(filepath)
            text = "".join([page.extract_text() for page in pdf_reader.pages if page.extract_text()])
            return {"content": text}
        except Exception as e:
            return {"content": f"Error reading PDF: {str(e)}"}
    
    # Return sample content for hardcoded case studies
    sample_content = f"""
    Case Study: {case_study_name}
    
    This is a sample case study content. In production, the actual PDF content would be displayed here.
    
    Key Topics:
    - Strategic Analysis
    - Market Positioning
    - Financial Performance
    - Competitive Landscape
    - Future Growth Opportunities
    
    Please analyze this case study and prepare for the interview questions.
    """
    return {"content": sample_content}


@router.get("/get_question")
async def get_question(user: str = "employee@example.com"):
    """Generate the next interview question"""
    session = get_session(user)
    question_count = session.get("question_count", 0)
    
    if question_count >= 10:
        return {"message": "Interview completed!"}
    
    case_study_name = session.get("case_study")
    if not case_study_name:
        raise HTTPException(status_code=400, detail="No case study selected")
    
    # Generate question using AI if available
    if client and AI_AVAILABLE:
        try:
            chat_history = session.get("chat_history", [])
            
            if question_count == 0:
                prompt = f"Generate an introductory interview question for a case study about {case_study_name.replace('.pdf', '')}. Make it strategic and thought-provoking."
            else:
                last_answer = chat_history[-1] if chat_history else "No previous answer"
                prompt = f"""Based on the case study {case_study_name.replace('.pdf', '')}, generate question #{question_count + 1} of 10.
Previous answer: {last_answer}
Make the question progressively challenging and relevant to business strategy."""
            
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert interviewer conducting case study interviews. Generate concise, challenging questions."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=300,
                temperature=0.7
            )
            question = response.choices[0].message.content.strip()
        except Exception as e:
            print(f"AI error: {e}")
            question = get_fallback_question(question_count, case_study_name)
    else:
        question = get_fallback_question(question_count, case_study_name)
    
    # Update session
    session["question_count"] = question_count + 1
    session["chat_history"].append(question)
    
    return {
        "question": question,
        "question_number": question_count + 1,
        "total_questions": 10
    }


def get_fallback_question(question_count: int, case_study_name: str) -> str:
    """Generate fallback questions when AI is not available"""
    questions = [
        f"What are the key strategic challenges facing the company in this case study?",
        "How would you analyze the competitive landscape described in the case?",
        "What are the main financial considerations the company should evaluate?",
        "How would you approach the stakeholder management in this scenario?",
        "What implementation challenges do you foresee and how would you address them?",
        "How would you measure success for the proposed strategy?",
        "What risks should the leadership team be aware of?",
        "How does this case relate to broader industry trends?",
        "What alternative approaches could be considered?",
        "Summarize your key recommendations and next steps."
    ]
    return questions[min(question_count, len(questions) - 1)]


@router.post("/submit_answer")
async def submit_answer(request: SubmitAnswerRequest, user: str = "employee@example.com"):
    """Submit an answer to the current question"""
    session = get_session(user)
    
    answer = request.answer.strip()
    if not answer:
        raise HTTPException(status_code=400, detail="Answer is required")
    
    # Store answer in chat history
    session["chat_history"].append(answer)
    
    # Store in responses
    question_count = session.get("question_count", 1)
    session["responses"].append({
        "question_number": question_count,
        "question": session["chat_history"][-2] if len(session["chat_history"]) >= 2 else "",
        "answer": answer,
        "timestamp": datetime.now().isoformat()
    })
    
    return {"message": "Answer submitted", "question_number": question_count}


@router.post("/save_results")
async def save_results(request: SaveResultsRequest, user: str = "employee@example.com"):
    """Save interview results"""
    session = get_session(user)
    
    results = {
        "user": user,
        "name": session.get("name", ""),
        "case_study": session.get("case_study", ""),
        "interview_start_time": session.get("interview_start_time"),
        "interview_end_time": datetime.now().isoformat(),
        "responses": request.responses or session.get("responses", []),
        "feedback": request.feedback,
        "total_questions": session.get("question_count", 0)
    }
    
    # Save to file (in production, save to database)
    results_dir = os.path.join(BACKEND_DIR, "interview_results")
    os.makedirs(results_dir, exist_ok=True)
    
    filename = f"{user.replace('@', '_').replace('.', '_')}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    filepath = os.path.join(results_dir, filename)
    
    with open(filepath, 'w') as f:
        json.dump(results, f, indent=2)
    
    # Clear session
    chatbot_sessions.pop(user, None)
    
    return {"message": "Results saved successfully", "filename": filename}


@router.post("/logout")
async def logout(user: str = "employee@example.com"):
    """Logout and clear session"""
    chatbot_sessions.pop(user, None)
    return {"message": "Logged out successfully"}
