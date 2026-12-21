
from app.resend_email import send_reset_email
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
import secrets

from app.database import get_db
from app.models import User
from app.schemas import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
    GoogleLoginRequest,
)
from passlib.context import CryptContext
from app.jwt_config import create_access_token
from fastapi.security import OAuth2PasswordRequestForm


# ================= PASSWORD CONFIGURATION =================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# ================= PASSWORD HASHING =================

def hash_password(password: str) -> str:
    return pwd_context.hash(password[:72])


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return pwd_context.verify(
        plain_password[:72],
        hashed_password
    )


# ================= ROUTER CONFIGURATION =================

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


# ================= DATETIME HELPER =================

def normalize_utc(value: datetime) -> datetime:

    # Treat existing timezone-naive timestamps as UTC
    if value.tzinfo is None or value.utcoffset() is None:
        return value.replace(tzinfo=timezone.utc)

    # Convert timezone-aware timestamps to UTC
    return value.astimezone(timezone.utc)


# ================= FORGOT PASSWORD =================

@router.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    # Check if user exists
    user = db.query(User).filter(
        User.email == data.email
    ).first()

    # Do not reveal whether an email exists
    if not user:
        return {
            "message": "If email exists, reset link sent."
        }

    # Generate password reset token
    token = secrets.token_urlsafe(32)

    # Save token and expiry
    user.reset_token = token

    # Preserve the existing UTC database storage format
    user.token_expiry = (
        datetime.now(timezone.utc) + timedelta(minutes=15)
    ).replace(tzinfo=None)

    db.commit()

    # Generate frontend password reset link
    reset_link = (
        f"https://clinical-document-analysis.vercel.app"
        f"/reset-password/{token}"
    )

    # Send password reset email using Resend
    send_reset_email(
        user.email,
        reset_link
    )

    return {
        "message": "Password reset link sent to your email"
    }


# ================= RESET PASSWORD =================

@router.post("/reset-password")
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    # Validate password confirmation
    if data.new_password != data.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="Passwords do not match"
        )

    # Preserve existing minimum password requirement
    if len(data.new_password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 6 characters"
        )

    # Find user by reset token
    user = db.query(User).filter(
        User.reset_token == data.token
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid token"
        )

    # Check whether token expiry is available
    if user.token_expiry is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset token"
        )

    # Normalize database expiry to timezone-aware UTC
    token_expiry = normalize_utc(user.token_expiry)

    # Get current timezone-aware UTC datetime
    current_time = datetime.now(timezone.utc)

    # Check token expiration
    if token_expiry <= current_time:
        raise HTTPException(
            status_code=400,
            detail="Token expired. Please request a new reset link."
        )

    # Update password using existing hashing function
    user.password = hash_password(data.new_password)

    # Remove reset token after successful password update
    user.reset_token = None
    user.token_expiry = None

    # Save updated password in database
    db.commit()

    return {
        "message": "Password updated successfully"
    }


# ================= GOOGLE LOGIN =================

@router.post("/google-login")
def google_login(
    data: GoogleLoginRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == data.email
    ).first()

    # Create user if the account does not exist
    if not user:

        user = User(
            email=data.email,
            name=data.name,
            profile_image=data.image,
            auth_provider="google"
        )

        db.add(user)
        db.commit()
        db.refresh(user)

    # Prevent authentication provider conflict
    elif user.auth_provider == "local":

        raise HTTPException(
            status_code=400,
            detail="Please login using email/password."
        )

    # Generate JWT access token
    token = create_access_token({
        "sub": user.email,
        "user_id": user.id
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name
        }
    }


# ================= EMAIL LOGIN =================

@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    # Find registered user
    user = db.query(User).filter(
        User.email == form_data.username
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid credentials"
        )

    # Verify password
    if not verify_password(
        form_data.password,
        user.password
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid credentials"
        )

    # Generate JWT access token
    token = create_access_token({
        "sub": user.email,
        "user_id": user.id
    })

    return {
        "access_token": token,
        "token_type": "bearer"
    }
