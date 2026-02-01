from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_admin
from app.schemas.auth_schema import UserCreate
from app.models.users import User, UserRole

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

@router.get("/dashboard")
def admin_dashboard(user = Depends(get_current_admin)):
    return {"message": "Welcome Admin", "user": user.email}

# NEW: Endpoint to create HR
@router.post("/create_hr")
def create_hr_user(payload: UserCreate, db: Session = Depends(get_db), admin_user = Depends(get_current_admin)):
    # 1. Check if email exists
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # 2. Create the HR User
    new_hr = User(
        email=payload.email,
        hashed_password=payload.password, # In real app, hash this!
        full_name=payload.full_name,
        role=UserRole.HR
    )
    
    db.add(new_hr)
    db.commit()
    db.refresh(new_hr)
    
    return {"message": "HR Account Created Successfully", "email": new_hr.email}