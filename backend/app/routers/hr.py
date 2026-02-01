from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_hr
from app.schemas.auth_schema import UserCreate
from app.models.users import User, UserRole

router = APIRouter(prefix="/hr", tags=["HR Dashboard"])

@router.get("/dashboard")
def hr_dashboard(user = Depends(get_current_hr)):
    return {"message": "Welcome HR", "user": user.email}

# NEW: Endpoint to Invite/Create Employee
@router.post("/invite_candidate")
def invite_candidate(payload: UserCreate, db: Session = Depends(get_db), hr_user = Depends(get_current_hr)):
    # 1. Check if email exists
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # 2. Create the Employee User
    new_employee = User(
        email=payload.email,
        hashed_password=payload.password, # In real app, hash this!
        full_name=payload.full_name,
        role=UserRole.EMPLOYEE
    )
    
    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    
    return {"message": "Candidate Account Created", "email": new_employee.email}