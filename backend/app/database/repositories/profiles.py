"""Database access for `dietary_profiles`. EVERY query filters by user_id,
so one user can never read or change another user's profile."""
from datetime import datetime, timezone

from bson import ObjectId
from pymongo.errors import DuplicateKeyError


class ProfileAlreadyExists(Exception):
    pass


def _now() -> datetime:
    return datetime.now(timezone.utc)


class ProfileRepository:
    def __init__(self, db):
        self.col = db["dietary_profiles"]

    async def get(self, user_id: ObjectId) -> dict | None:
        return await self.col.find_one({"user_id": user_id})

    async def create(self, user_id: ObjectId, fields: dict, computed: dict) -> dict:
        now = _now()
        doc = {
            "user_id": user_id,
            **fields,
            "computed": computed,
            "weight_history": [{"date": now, "weight_kg": fields["weight_kg"]}],
            "created_at": now,
            "updated_at": now,
        }
        try:
            await self.col.insert_one(doc)
        except DuplicateKeyError as exc:
            raise ProfileAlreadyExists from exc
        return doc

    async def update(self, user_id: ObjectId, fields: dict, computed: dict, weight_changed: bool) -> dict | None:
        now = _now()
        update = {"$set": {**fields, "computed": computed, "updated_at": now}}
        if weight_changed:
            update["$push"] = {"weight_history": {"date": now, "weight_kg": fields["weight_kg"]}}
        await self.col.update_one({"user_id": user_id}, update)
        return await self.get(user_id)
