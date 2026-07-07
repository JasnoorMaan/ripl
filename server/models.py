from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str
    token: str = Field(index=True, unique=True)
    created_at: datetime = Field(default_factory=datetime.now)

class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    amount: float
    category: str
    lat: Optional[float] = None         
    lng: Optional[float] = None          
    app: Optional[str] = None            
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    user_id: int = Field(foreign_key="user.id", index=True)
