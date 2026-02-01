from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
# from app.database import get_db
# from app.models.users import User
from app.schemas.auth_schema import LoginRequest, LoginResponse
from app.config import HARDCODED_USERS

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    # user = db.query(User).filter(User.email == payload.email).first()
    
    # Check hardcoded users
    user_data = HARDCODED_USERS.get(payload.email)
    
    # Simple password check
    if not user_data or user_data["password"] != payload.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate Mock Token
    fake_token = f"fake-token-{user_data['id']}"
    
    return {
        "access_token": fake_token,
        "token_type": "bearer",
        "role": user_data["role"]
    }
