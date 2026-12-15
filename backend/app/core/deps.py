"""Reusable FastAPI dependencies."""
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import decode_access_token
from app.database.client import get_db
from app.database.repositories.profiles import ProfileRepository
from app.database.repositories.users import UserRepository

# tokenUrl makes the "Authorize" button in /docs work.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")


def get_user_repo(db=Depends(get_db)) -> UserRepository:
    return UserRepository(db)


def get_profile_repo(db=Depends(get_db)) -> ProfileRepository:
    return ProfileRepository(db)


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    users: UserRepository = Depends(get_user_repo),
) -> dict:
    """Returns the logged-in user's database document, or raises 401."""
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Your session is invalid or has expired. Please log in again.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    user_id = decode_access_token(token)
    if user_id is None:
        raise credentials_error
    user = await users.get_by_id(user_id)
    if user is None:
        raise credentials_error
    return user
