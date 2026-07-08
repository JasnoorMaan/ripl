import os
from fastapi import APIRouter, Request, Depends, HTTPException
from fastapi.responses import RedirectResponse
from authlib.integrations.starlette_client import OAuth
from sqlmodel import Session, select
from database import get_session
from models import User
from auth import generate_token

oauth = OAuth()
oauth.register(
    name="google",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},
)

router = APIRouter(prefix="/auth/google", tags=["google-auth"])

@router.get("/login")
async def google_login(request: Request):
    redirect_uri = os.getenv("OAUTH_REDIRECT_URI")
    return await oauth.google.authorize_redirect(request, redirect_uri)

@router.get("/callback")
async def google_callback(request: Request, session: Session = Depends(get_session)):
    try:
        token = await oauth.google.authorize_access_token(request)
    except Exception:
        raise HTTPException(status_code=401, detail="Google auth failed")

    info = token.get("userinfo")
    if not info:
        info = await oauth.google.userinfo(token=token)   # ← explicit fallback across authlib versions
    if not info:
        raise HTTPException(status_code=401, detail="No user info")

    google_sub = info["sub"]
    email = info["email"]

    user = session.exec(select(User).where(User.google_sub == google_sub)).first()
    if not user:
        # existing email (earlier manual signup) → link it; else create fresh with a token
        user = session.exec(select(User).where(User.email == email)).first()
        if user:
            user.google_sub = google_sub
        else:
            user = User(email=email, google_sub=google_sub, token=generate_token())
            session.add(user)
        session.commit()
        session.refresh(user)

    request.session["user_id"] = user.id
    return RedirectResponse(url="/dashboard")