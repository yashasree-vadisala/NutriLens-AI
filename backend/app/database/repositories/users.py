"""All database access for the `users` collection lives here."""
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from pymongo.errors import DuplicateKeyError


class EmailAlreadyExists(Exception):
    pass


class UserRepository:
    def __init__(self, db):
        self.col = db["users"]

    async def create(self, email: str, password_hash: str) -> dict:
        doc = {
            "email": email,
            "password_hash": password_hash,
            "onboarding_complete": False,
            "created_at": datetime.now(timezone.utc),
        }
        try:
            result = await self.col.insert_one(doc)
        except DuplicateKeyError as exc:  # the unique index also protects against race conditions
            raise EmailAlreadyExists from exc
        doc["_id"] = result.inserted_id
        return doc

    async def get_by_email(self, email: str) -> dict | None:
        return await self.col.find_one({"email": email})

    async def get_by_id(self, user_id: str) -> dict | None:
        try:
            oid = ObjectId(user_id)
        except (InvalidId, TypeError):
            return None
        return await self.col.find_one({"_id": oid})

    async def set_onboarding_complete(self, user_id: ObjectId) -> None:
        await self.col.update_one({"_id": user_id}, {"$set": {"onboarding_complete": True}})
