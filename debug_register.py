import sys
import os
sys.path.append(os.getcwd())

from sqlmodel import Session, select
from app.database import engine, init_db
from app.models.user import User, UserCreate
from app.core.security import get_password_hash

def test_register():
    init_db()
    with Session(engine) as session:
        user_in = UserCreate(
            username="testuser_debug",
            email="debug@example.com",
            full_name="Debug User",
            password="password123",
            role="developer"
        )
        
        # Check if already exists
        existing = session.exec(select(User).where(User.username == user_in.username)).first()
        if existing:
            print("User already exists")
            return

        db_user = User(
            username=user_in.username,
            email=user_in.email,
            full_name=user_in.full_name,
            role=user_in.role,
            hashed_password=get_password_hash(user_in.password)
        )
        session.add(db_user)
        session.commit()
        print("Success")

if __name__ == "__main__":
    try:
        test_register()
    except Exception as e:
        import traceback
        traceback.print_exc()
