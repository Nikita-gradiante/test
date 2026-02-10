from pydantic import BaseModel
from typing import Optional

# Login Request
class LoginRequest(BaseModel):
    email: str
    password: str

# Login Response
class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    first_name: Optional[str] = None

# NEW: User Creation Schema (Used by Admin & HR)
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str