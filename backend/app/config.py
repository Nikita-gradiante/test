import os

# Secret key for JWT token (Change this in production!)
SECRET_KEY = "super-secret-key-change-me"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Hardcoded Users for Development (Comment out DB in auth.py and dependencies.py)
HARDCODED_USERS = {
    "admin@example.com": {
        "id": 1,
        "email": "admin@example.com",
        "password": "adminpassword",
        "role": "admin",
        "full_name": "Admin User"
    },
    "hr@example.com": {
        "id": 2,
        "email": "hr@example.com",
        "password": "hrpassword",
        "role": "hr",
        "full_name": "HR User"
    },
    "employee@example.com": {
        "id": 3,
        "email": "employee@example.com",
        "password": "employeepassword",
        "role": "employee",
        "full_name": "Employee User"
    }
}
