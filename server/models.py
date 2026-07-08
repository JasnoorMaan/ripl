from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    hashed_password: Optional[str] = None
    google_sub: Optional[str] = Field(default=None, index=True, unique=True)
    token: str = Field(index=True, unique=True)
    created_at: datetime = Field(default_factory=datetime.now)
    onboarded: bool = Field(default=False)

class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    amount: float
    category: str
    lat: Optional[float] = None
    lng: Optional[float] = None
    place: Optional[str] = None                       # ← reverse-geocoded locality
    place_resolved: bool = Field(default=False)       # ← batch skips resolved rows
    app: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    user_id: int = Field(foreign_key="user.id", index=True)

class Insight(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    kind: str
    period: str = "weekly"
    title: str
    body: str                        # the LLM sentence
    data: Optional[str] = None       # ← JSON snapshot of the stats that produced `body`
    period_start: datetime
    period_end: datetime
    created_at: datetime = Field(default_factory=datetime.now)