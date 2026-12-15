"""Profile endpoints: options, create, read, update, preview targets."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import ValidationError

from app.core.deps import get_current_user, get_profile_repo, get_user_repo
from app.database.repositories.profiles import ProfileAlreadyExists, ProfileRepository
from app.database.repositories.users import UserRepository
from app.schemas.profile import Computed, ProfileInput, ProfileResponse, ProfileUpdate
from app.services.profile_options import OPTIONS
from app.services.targets import compute_targets

router = APIRouter(prefix="/profile", tags=["Profile"])

INPUT_FIELDS = list(ProfileInput.model_fields.keys())


def _to_response(doc: dict) -> ProfileResponse:
    data = {k: doc[k] for k in INPUT_FIELDS}
    return ProfileResponse(
        **data,
        computed=doc["computed"],
        weight_history=doc["weight_history"],
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


@router.get("/options")
async def get_options():
    """Choices for the onboarding / profile forms (public, not user data)."""
    return OPTIONS


@router.post("/calculate", response_model=Computed)
async def calculate(body: ProfileInput, _user: dict = Depends(get_current_user)):
    """Preview BMI and targets for the given details WITHOUT saving anything."""
    return compute_targets(body)


@router.get("", response_model=ProfileResponse)
async def get_profile(user: dict = Depends(get_current_user), profiles: ProfileRepository = Depends(get_profile_repo)):
    doc = await profiles.get(user["_id"])
    if doc is None:
        raise HTTPException(status_code=404, detail="Profile not set up yet.")
    return _to_response(doc)


@router.post("", response_model=ProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_profile(
    body: ProfileInput,
    user: dict = Depends(get_current_user),
    profiles: ProfileRepository = Depends(get_profile_repo),
    users: UserRepository = Depends(get_user_repo),
):
    computed = compute_targets(body)
    try:
        doc = await profiles.create(user["_id"], body.model_dump(), computed.model_dump())
    except ProfileAlreadyExists:
        raise HTTPException(status_code=409, detail="You already have a profile. Use update instead.")
    await users.set_onboarding_complete(user["_id"])
    return _to_response(doc)


@router.patch("", response_model=ProfileResponse)
async def update_profile(
    body: ProfileUpdate,
    user: dict = Depends(get_current_user),
    profiles: ProfileRepository = Depends(get_profile_repo),
):
    """Change any subset of fields (e.g. just `weight_kg`). Targets are recalculated."""
    doc = await profiles.get(user["_id"])
    if doc is None:
        raise HTTPException(status_code=404, detail="Profile not set up yet.")

    merged = {k: doc[k] for k in INPUT_FIELDS}
    merged.update(body.model_dump(exclude_unset=True))
    try:
        new_input = ProfileInput(**merged)  # re-runs every validation rule on the combined data
    except ValidationError as exc:
        message = ". ".join(e["msg"].replace("Value error, ", "") for e in exc.errors())
        raise HTTPException(status_code=422, detail=message)

    computed = compute_targets(new_input)
    weight_changed = new_input.weight_kg != doc["weight_kg"]
    updated = await profiles.update(user["_id"], new_input.model_dump(), computed.model_dump(), weight_changed)
    return _to_response(updated)
