from typing import Optional
from sqlmodel import SQLModel

class TransactionCreate(SQLModel):
    amount: float
    category: str
    description: Optional[str] = None

class UserCreate(SQLModel):
    email: str
    password: str

class SignupResponse(SQLModel):
    email: str
    token: str
