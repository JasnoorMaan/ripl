from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from database import get_session
from models import User
from schemas import UserCreate, SignupResponse
from auth import hash_password, verify_password, generate_token

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup", response_model=SignupResponse)
def signup(user_in: UserCreate, session: Session = Depends(get_session)):
    existing = session.exec(select(User).where(User.email == user_in.email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=user_in.email,
        hashed_password=hash_password(user_in.password),
        token=generate_token(),
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return SignupResponse(email=user.email, token=user.token)

@router.post("/login", response_model=SignupResponse)
def login(user_in: UserCreate, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == user_in.email)).first()
    if not user or not user.hashed_password:          # ← guard: Google users have no password
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return SignupResponse(email=user.email, token=user.token)