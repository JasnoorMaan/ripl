import secrets
import bcrypt
from fastapi import Depends, HTTPException, Header
from sqlmodel import Session, select
from database import get_session
from fastapi import Request
from models import User

def hash_password(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(pwd_bytes, salt)
    return hashed_password.decode('utf-8')

def verify_password(plain: str, hashed: str) -> bool:
    pwd_bytes = plain.encode('utf-8')
    hashed_bytes = hashed.encode('utf-8')
    return bcrypt.checkpw(pwd_bytes, hashed_bytes)

def generate_token() -> str:
    return secrets.token_urlsafe(32)

def get_session_user(request: Request, session: Session = Depends(get_session)) -> User:
    """Web dashboard auth — reads the signed session cookie set after Google login."""
    user_id = request.session.get("user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

def get_current_user(x_api_key: str = Header(...), session: Session = Depends(get_session)) -> User:
    user = session.exec(select(User).where(User.token == x_api_key)).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user