from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.users import EmployeeLogin
from app.schemas.auth_schema import LoginRequest, LoginResponse
from pydantic import BaseModel

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    # Query the employee_login table
    user = db.query(EmployeeLogin).filter(EmployeeLogin.username == payload.email).first()
    
    # Simple password check (comparing plain text as per user requirement for now)
    if not user or user.password != payload.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate Mock Token
    # Using sr_no as id
    fake_token = f"fake-token-{user.sr_no}"
    
    return {
        "access_token": fake_token,
        "token_type": "bearer",
        "role": "employee", # Assuming role is employee for this table
        "first_name": user.first_name or "User"  # Return first_name or default to "User"
    }


class PhaseStatusRequest(BaseModel):
    username: str

@router.post("/phase-status")
def get_phase_status(payload: PhaseStatusRequest, db: Session = Depends(get_db)):
    """Get the phase completion status for a user"""
    user = db.query(EmployeeLogin).filter(EmployeeLogin.username == payload.username).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "phase_completed": user.phase_completed if hasattr(user, 'phase_completed') else 0,
        "username": user.username
    }


class UpdatePhaseRequest(BaseModel):
    username: str
    phase: int  # 1, 2, or 3

@router.post("/update-phase")
def update_phase_completion(payload: UpdatePhaseRequest, db: Session = Depends(get_db)):
    """Update phase completion status"""
    user = db.query(EmployeeLogin).filter(EmployeeLogin.username == payload.username).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Set phase_completed to the phase number (1, 2, or 3)
    user.phase_completed = payload.phase
    db.commit()
    
    return {
        "success": True,
        "phase_completed": user.phase_completed,
        "message": f"Phase {payload.phase} marked as completed"
    }
