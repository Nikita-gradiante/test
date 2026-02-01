from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
# from app.database import get_db
from app.models.users import UserRole
from app.config import HARDCODED_USERS
from types import SimpleNamespace

# Points to the login endpoint URL
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    # MOCK: In production, decode JWT here. 
    # Current Mock Logic: Token is just "fake-token-{user_id}"
    try:
        user_id = int(token.split("-")[-1])
    except:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )
    
    # user = db.query(User).filter(User.id == user_id).first()
    
    # Find user in hardcoded list
    user_data = next((u for u in HARDCODED_USERS.values() if u["id"] == user_id), None)
    
    if not user_data:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Return as an object so that user.role works elsewhere
    return SimpleNamespace(**user_data)

def get_current_admin(user = Depends(get_current_user)):
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admins only")
    return user

def get_current_hr(user = Depends(get_current_user)):
    if user.role not in [UserRole.HR, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="HR only")
    return user

def get_current_employee(user = Depends(get_current_user)):
    if user.role != UserRole.EMPLOYEE:
        raise HTTPException(status_code=403, detail="Employees only")
    return user