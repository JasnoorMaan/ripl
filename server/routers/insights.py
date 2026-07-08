from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import List
from database import get_session
from models import User, Insight
from auth import get_session_user

router = APIRouter(prefix="/insights", tags=["insights"])

@router.get("/", response_model=List[Insight])
def get_insights(period: str = "weekly",
                 session: Session = Depends(get_session),
                 current_user: User = Depends(get_session_user)):
    return session.exec(
        select(Insight)
        .where(Insight.user_id == current_user.id, Insight.period == period)
        .order_by(Insight.created_at.desc())
        .limit(10)
    ).all()