"""Request and response shapes for authentication endpoints."""
from datetime import datetime

from pydantic import BaseModel, EmailStr, field_validator


def _normalise_email(value: str) -> str:
    return value.strip().lower()


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

    _email = field_validator("email")(_normalise_email)

    @field_validator("password")
    @classmethod
    def check_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(v.encode("utf-8")) > 72:  # bcrypt only uses the first 72 bytes
            raise ValueError("Password must be at most 72 characters long")
        if not any(c.isalpha() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one letter and one number")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    _email = field_validator("email")(_normalise_email)


class UserPublic(BaseModel):
    """What the API returns about a user. Never includes the password hash."""
    id: str
    email: str
    onboarding_complete: bool
    created_at: datetime

    @classmethod
    def from_doc(cls, doc: dict) -> "UserPublic":
        return cls(
            id=str(doc["_id"]),
            email=doc["email"],
            onboarding_complete=doc.get("onboarding_complete", False),
            created_at=doc["created_at"],
        )


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic
