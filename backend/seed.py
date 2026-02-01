from app.database import SessionLocal, engine, Base
from app.models.users import User, UserRole
import app.models.users 
import app.models.assessment 

def seed_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    
    # Only create the Master Admin
    if not db.query(User).filter(User.email == "admin@company.com").first():
        admin = User(
            email="admin@company.com", 
            hashed_password="adminpassword123", 
            role=UserRole.ADMIN,
            full_name="System Admin"
        )
        db.add(admin)
        db.commit()
        print("✅ Master Admin created: admin@company.com / adminpassword123")
    else:
        print("Admin already exists.")

    print("Seed complete. HR and Employees must now be created via API.")
    db.close()

if __name__ == "__main__":
    seed_db()