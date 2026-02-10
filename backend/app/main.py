import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
from app.database import engine, Base
from app.routers import auth, admin, hr, employee, chatbot, pages, interview, roleplay, casestudy

# Create Tables automatically (Disabled for remote DB to prevent conflicts)
# Base.metadata.create_all(bind=engine)

app = FastAPI(title="Skill Assessment AI Platform")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for chatbot and frontend
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
static_path = os.path.join(BASE_DIR, "static")
if os.path.exists(static_path):
    app.mount("/static", StaticFiles(directory=static_path), name="static")

# Include routers
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(hr.router)
app.include_router(employee.router)
app.include_router(chatbot.router)
app.include_router(pages.router)  # HTML pages router
app.include_router(interview.router)  # Interview API router
app.include_router(roleplay.router)  # RolePlay API router
app.include_router(casestudy.router)  # Case Study API router

@app.get("/")
def root():
    """Redirect root to login page"""
    return RedirectResponse(url="/login")