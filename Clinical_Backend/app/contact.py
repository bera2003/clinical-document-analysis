
import logging

from collections import deque
from threading import Lock
from time import monotonic

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field, ConfigDict

from app.resend_email import send_contact_email


logger = logging.getLogger(__name__)


# ================= ROUTER =================

router = APIRouter(
    prefix="/api",
    tags=["Contact"]
)


# ================= REQUEST VALIDATION =================

class ContactRequest(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    subject: str = Field(
        min_length=3,
        max_length=150
    )

    message: str = Field(
        min_length=10,
        max_length=5000
    )

    # Hidden honeypot field for basic spam protection
    website: str = Field(
        default="",
        max_length=200
    )


# ================= BASIC RATE LIMITING =================

request_history = deque()
rate_limit_lock = Lock()

MAX_REQUESTS_PER_IP = 5
IP_WINDOW_SECONDS = 600

MAX_TOTAL_REQUESTS = 30
GLOBAL_WINDOW_SECONDS = 3600


def check_rate_limit(request: Request):

    client_ip = (
        request.client.host
        if request.client
        else "unknown"
    )

    now = monotonic()

    with rate_limit_lock:

        # Remove expired request records
        while (
            request_history
            and now - request_history[0][0]
            >= GLOBAL_WINDOW_SECONDS
        ):
            request_history.popleft()

        # Overall email sending limit
        if len(request_history) >= MAX_TOTAL_REQUESTS:

            raise HTTPException(
                status_code=429,
                detail=(
                    "The contact service is temporarily busy. "
                    "Please try again later."
                )
            )

        # Individual visitor limit
        recent_requests = sum(
            1
            for timestamp, ip in request_history
            if ip == client_ip
            and now - timestamp < IP_WINDOW_SECONDS
        )

        if recent_requests >= MAX_REQUESTS_PER_IP:

            raise HTTPException(
                status_code=429,
                detail=(
                    "Too many contact requests. "
                    "Please try again later."
                )
            )

        request_history.append((now, client_ip))


# ================= CONTACT ENDPOINT =================

@router.post("/contact")
def submit_contact_form(
    payload: ContactRequest,
    request: Request
):

    # Reject automated submissions filling the hidden field
    if payload.website:

        raise HTTPException(
            status_code=400,
            detail="Invalid contact submission."
        )

    # Check basic rate limits
    check_rate_limit(request)

    try:

        # Send notification to the configured admin email
        result = send_contact_email(
            name=payload.name,
            email=str(payload.email),
            subject=payload.subject,
            message=payload.message
        )

        if not isinstance(result, dict) or not result.get("id"):

            raise RuntimeError(
                "Email provider did not confirm acceptance."
            )

        return {
            "success": True,
            "message": (
                "Thank you for contacting CliniQ! "
                "Your message has been submitted."
            )
        }

    except Exception:

        logger.error("Contact email submission failed")

        raise HTTPException(
            status_code=502,
            detail=(
                "Unable to send your message at the moment. "
                "Please try again later."
            )
        )
