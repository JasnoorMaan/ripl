from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import List
from database import get_session
from models import User, Transaction
from schemas import TransactionCreate
from auth import get_current_user
from auth import get_session_user

router = APIRouter(prefix="/transactions", tags=["transactions"])

@router.post("", response_model=Transaction, include_in_schema=False)
@router.post("/", response_model=Transaction)
def create_transaction(
    txn: TransactionCreate, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    db_txn = Transaction(
        amount=txn.amount,
        category=txn.category,
        description=txn.description,
        user_id=current_user.id,
        lat=txn.lat,
        lng=txn.lng,
        app=txn.app
    )
    session.add(db_txn)
    session.commit()
    session.refresh(db_txn)
    return db_txn

@router.get("", response_model=List[Transaction], include_in_schema=False)
@router.get("/", response_model=List[Transaction])
def list_transactions(
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    txns = session.exec(select(Transaction).where(Transaction.user_id == current_user.id)).all()
    return txns

@router.get("/feed", response_model=List[Transaction])
def list_transactions_web(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_session_user),   # cookie auth for dashboard
):
    return session.exec(
        select(Transaction)
        .where(Transaction.user_id == current_user.id)
        .order_by(Transaction.created_at.desc())
        .limit(50)
    ).all()

@router.post("/me/onboarded")
def complete_onboarding(current_user: User = Depends(get_session_user),
                        session: Session = Depends(get_session)):
    current_user.onboarded = True
    session.add(current_user)
    session.commit()
    return {"onboarded": True}

@router.get("/me")
def read_me(current_user: User = Depends(get_session_user)):
    return {
        "email": current_user.email,
        "token": current_user.token,
        "onboarded": current_user.onboarded,
    }