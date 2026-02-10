"""
Pages Router
Serves HTML templates for the frontend application
"""

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
import os

router = APIRouter(tags=["pages"])

# Set up templates directory - go from routers -> app, then to templates
ROUTERS_DIR = os.path.dirname(os.path.abspath(__file__))  # routers/
APP_DIR = os.path.dirname(ROUTERS_DIR)  # app/
templates = Jinja2Templates(directory=os.path.join(APP_DIR, "templates"))


# Login Page
@router.get("/login", response_class=HTMLResponse)
async def login_page(request: Request):
    return templates.TemplateResponse("login.html", {"request": request})


# Welcome Page (Post-Login)
@router.get("/welcome", response_class=HTMLResponse)
async def welcome_page(request: Request):
    return templates.TemplateResponse("welcome.html", {"request": request})


# Instructions Page
@router.get("/instructions", response_class=HTMLResponse)
async def instructions_page(request: Request):
    return templates.TemplateResponse("instructions.html", {"request": request})


# Employee Dashboard
@router.get("/employee/dashboard", response_class=HTMLResponse)
async def employee_dashboard(request: Request):
    return templates.TemplateResponse("employee_dashboard.html", {"request": request})


# Employee Home (alias)
@router.get("/employee", response_class=HTMLResponse)
async def employee_home(request: Request):
    return templates.TemplateResponse("employee_dashboard.html", {"request": request})


# Admin Dashboard
@router.get("/admin/dashboard", response_class=HTMLResponse)
async def admin_dashboard(request: Request):
    return templates.TemplateResponse("admin_dashboard.html", {"request": request})


# Admin Home (alias)
@router.get("/admin", response_class=HTMLResponse)
async def admin_home(request: Request):
    return templates.TemplateResponse("admin_dashboard.html", {"request": request})


# HR Dashboard
@router.get("/hr/dashboard", response_class=HTMLResponse)
async def hr_dashboard(request: Request):
    return templates.TemplateResponse("hr_dashboard.html", {"request": request})


# HR Home (alias)
@router.get("/hr", response_class=HTMLResponse)
async def hr_home(request: Request):
    return templates.TemplateResponse("hr_dashboard.html", {"request": request})


# System Check / Context Page
@router.get("/employee/context", response_class=HTMLResponse)
async def system_check(request: Request):
    return templates.TemplateResponse("system_check.html", {"request": request})


# Proctoring Check
@router.get("/employee/proctor-check", response_class=HTMLResponse)
async def proctor_check(request: Request):
    return templates.TemplateResponse("proctor_check.html", {"request": request})


# Active Assessment
@router.get("/assessment/active", response_class=HTMLResponse)
async def active_assessment(request: Request):
    return templates.TemplateResponse("active_assessment.html", {"request": request})


# Roleplay
@router.get("/employee/roleplay", response_class=HTMLResponse)
async def roleplay(request: Request):
    return templates.TemplateResponse("roleplay.html", {"request": request})


# Personal Interview
@router.get("/employee/interview", response_class=HTMLResponse)
async def personal_interview(request: Request):
    return templates.TemplateResponse("personal_interview.html", {"request": request})


# Test Interview API
@router.get("/test-interview", response_class=HTMLResponse)
async def test_interview(request: Request):
    return templates.TemplateResponse("test_interview.html", {"request": request})


# RolePlay Interaction
@router.get("/employee/roleplay-interaction", response_class=HTMLResponse)
async def roleplay_interaction(request: Request):
    return templates.TemplateResponse("roleplay_interaction.html", {"request": request})


# Feedback Page
@router.get("/feedback", response_class=HTMLResponse)
async def feedback_page(request: Request):
    return templates.TemplateResponse("feedback.html", {"request": request})


# Terms & Conditions Page
@router.get("/terms-conditions", response_class=HTMLResponse)
async def terms_conditions(request: Request):
    return templates.TemplateResponse("terms_condition.html", {"request": request})


# Case Study Pages
@router.get("/casestudy/intro", response_class=HTMLResponse)
async def casestudy_intro(request: Request):
    return templates.TemplateResponse("casestudy_intro.html", {"request": request})


@router.get("/casestudy/reading", response_class=HTMLResponse)
async def casestudy_reading(request: Request):
    return templates.TemplateResponse("casestudy_reading.html", {"request": request})


@router.get("/casestudy/interaction", response_class=HTMLResponse)
async def casestudy_interaction(request: Request):
    return templates.TemplateResponse("casestudy_interaction.html", {"request": request})
