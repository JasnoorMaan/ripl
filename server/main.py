import os
from fastapi import FastAPI
from contextlib import asynccontextmanager
from starlette.middleware.sessions import SessionMiddleware
from database import create_db_and_tables, migrate_db
from routers import auth, transactions, google_auth, insights 

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    migrate_db()
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(                                    
    SessionMiddleware,
    secret_key=os.getenv("SESSION_SECRET", "dev-only-change-me"),
    https_only=True,          # cookie only over HTTPS (you're behind Cloudflare TLS)
    same_site="lax",          # survives the Google redirect back; Strict would break it
)
app.include_router(auth.router)
app.include_router(transactions.router)
app.include_router(google_auth.router)               
app.include_router(insights.router)       

@app.get("/")
def read_root():
    return {"message": "Rippl is on"}