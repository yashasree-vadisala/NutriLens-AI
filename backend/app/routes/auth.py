"""Authentication endpoints: register, login, current user."""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.deps import get_current_user, get_user_repo
from app.core.security import (
    DUMMY_HASH, create_access_token, hash_password, verify_password,
)
from app.database.repositories.users import EmailAlreadyExists, UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserPublic

router = APIRouter(prefix="/auth", tags=["Authentication"])

# One message for both "unknown email" and "wrong password" (does not reveal which emails exist).
BAD_LOGIN = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Incorrect email or password.",
    headers={"WWW-Authenticate": "Bearer"},
)


def _token_response(user: dict) -> TokenResponse:
    return TokenResponse(
        access_token=create_access_token(str(user["_id"])),
        user=UserPublic.from_doc(user),
    )


async def _authenticate(email: str, password: str, users: UserRepository) -> dict:
    user = await users.get_by_email(email.strip().lower())
    # Always run one bcrypt comparison, even if the user does not exist.
    hash_to_check = user["password_hash"] if user else DUMMY_HASH
    password_ok = verify_password(password, hash_to_check)
    if user is None or not password_ok:
        raise BAD_LOGIN
    return user


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest, users: UserRepository = Depends(get_user_repo)):
    try:
        user = await users.create(body.email, hash_password(body.password))
    except EmailAlreadyExists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Try logging in.",
        )
    return _token_response(user)


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest, users: UserRepository = Depends(get_user_repo)):
    """JSON login used by the React app."""
    return _token_response(await _authenticate(body.email, body.password, users))


@router.post("/token", response_model=TokenResponse, include_in_schema=True)
async def login_for_swagger(
    form: OAuth2PasswordRequestForm = Depends(), users: UserRepository = Depends(get_user_repo)
):
    """Form login used only by the 'Authorize' button in /docs. Put your email in `username`."""
    return _token_response(await _authenticate(form.username, form.password, users))


@router.get("/me", response_model=UserPublic)
async def me(current_user: dict = Depends(get_current_user)):
    return UserPublic.from_doc(current_user)
