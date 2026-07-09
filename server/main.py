import os
import logging
from fastapi import FastAPI, Request
from contextlib import asynccontextmanager
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.middleware.sessions import SessionMiddleware
from database import create_db_and_tables, migrate_db
from routers import auth, transactions, google_auth, insights

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ripl")

class RequestLoggerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        body = await request.body()
        if body:
            try:
                import json
                parsed = json.loads(body)
                logger.info(f"→ {request.method} {request.url.path} | body: {json.dumps(parsed)}")
            except Exception:
                logger.info(f"→ {request.method} {request.url.path} | body (raw): {body[:500]}")
        else:
            logger.info(f"→ {request.method} {request.url.path} | (no body)")
        response = await call_next(request)
        logger.info(f"← {request.method} {request.url.path} | status: {response.status_code}")
        return response

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    migrate_db()
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(RequestLoggerMiddleware)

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