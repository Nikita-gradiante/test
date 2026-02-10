from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import sys
import os

# Add the current directory to sys.path to import app
sys.path.append(os.getcwd())

try:
    from app.config import SQLALCHEMY_DATABASE_URL
    from app.models.users import EmployeeLogin
    from sqlalchemy.sql import text

    print(f"Connecting to: {SQLALCHEMY_DATABASE_URL.split('@')[1]}") # Don't print password
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()

    # Try a simple query
    result = db.execute(text("SELECT 1")).scalar()
    print(f"Connection check (SELECT 1): {'OK' if result == 1 else 'FAILED'}")

    # Check if table exists and has data
    employee = db.query(EmployeeLogin).first()
    if employee:
        print(f"Found employee: {employee.username}")
    else:
        print("Connected but no employees found in table 'employee_login'.")

    db.close()
except Exception as e:
    print(f"Error: {e}")
