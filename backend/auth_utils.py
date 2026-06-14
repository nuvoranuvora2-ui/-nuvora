"""Auth utilities for PARISBELLE: JWT, password hashing, session token verification."""
import os
import uuid
import bcrypt
import jwt
from datetime import datetime, timedelta, timezone
from fastapi import Header, Cookie, HTTPException, Request

JWT_SECRET = os.environ.get("JWT_SECRET", "dev-secret")
JWT_ALG = "HS256"
JWT_EXP_DAYS = 30


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def make_jwt(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXP_DAYS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def decode_jwt(token: str):
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.PyJWTError:
        return None


def new_user_id() -> str:
    return f"user_{uuid.uuid4().hex[:12]}"


async def get_current_user(
    request: Request,
    db,
    authorization: str = None,
    session_token: str = None,
    required: bool = True,
):
    """Verify either Bearer JWT (email/phone login) or session_token cookie (Google)."""
    # Try Bearer JWT
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        payload = decode_jwt(token)
        if payload and payload.get("user_id"):
            user = await db.users.find_one(
                {"user_id": payload["user_id"]}, {"_id": 0, "password_hash": 0}
            )
            if user:
                return user

    # Try session cookie (Emergent Google auth)
    if session_token:
        session = await db.user_sessions.find_one(
            {"session_token": session_token}, {"_id": 0}
        )
        if session:
            expires_at = session.get("expires_at")
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at and expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at and expires_at > datetime.now(timezone.utc):
                user = await db.users.find_one(
                    {"user_id": session["user_id"]},
                    {"_id": 0, "password_hash": 0},
                )
                if user:
                    return user

    if required:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return None


async def require_admin(user):
    if not user or not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user
