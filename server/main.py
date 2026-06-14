from fastapi import FastAPI
from contextlib import asynccontextmanager
from database import create_db_and_tables
from routers import auth, transactions

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    create_db_and_tables()
    yield
    # Shutdown actions could go here

app = FastAPI(lifespan=lifespan)

app.include_router(auth.router)
app.include_router(transactions.router)

@app.get("/")
def read_root():
    return {"message": "Rippl is on"}