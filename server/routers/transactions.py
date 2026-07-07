from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import List
from database import get_session
from models import User, Transaction
from schemas import TransactionCreate
from auth import get_current_user

router = APIRouter(prefix="/transactions", tags=["transactions"])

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

@router.get("/", response_model=List[Transaction])
def list_transactions(
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    txns = session.exec(select(Transaction).where(Transaction.user_id == current_user.id)).all()
    return txns
