"""Test setup. Tests use an in-memory fake database, so they need no MongoDB or internet.
(The fake only implements what the auth tests need.)"""
import os

# Must be set BEFORE the app is imported.
os.environ["MONGODB_URI"] = "mongodb://unused-in-tests"
os.environ["JWT_SECRET_KEY"] = "test-secret-key-that-is-at-least-32-characters-long"
os.environ["CORS_ORIGINS"] = "http://localhost:5173"

import pytest
from bson import ObjectId
from fastapi.testclient import TestClient
from pymongo.errors import DuplicateKeyError

from app.database.client import get_db
from main import app


class FakeCollection:
    def __init__(self):
        self.docs = []

    async def insert_one(self, doc):
        for unique_field in ("email", "user_id"):
            if unique_field in doc and any(d.get(unique_field) == doc[unique_field] for d in self.docs):
                raise DuplicateKeyError(f"duplicate {unique_field}")
        doc["_id"] = ObjectId()
        self.docs.append(dict(doc))
        return type("Result", (), {"inserted_id": doc["_id"]})()

    async def find_one(self, query):
        for d in self.docs:
            if all(d.get(k) == v for k, v in query.items()):
                return dict(d)
        return None


    async def update_one(self, query, update):
        for d in self.docs:
            if all(d.get(k) == v for k, v in query.items()):
                d.update(update.get("$set", {}))
                for key, item in update.get("$push", {}).items():
                    d.setdefault(key, []).append(item)
                return


class FakeDB:
    def __init__(self):
        self.cols = {}

    def __getitem__(self, name):
        return self.cols.setdefault(name, FakeCollection())

    async def command(self, *_args, **_kwargs):
        return {"ok": 1}


@pytest.fixture()
def fake_db():
    return FakeDB()


@pytest.fixture()
def client(fake_db):
    app.dependency_overrides[get_db] = lambda: fake_db
    yield TestClient(app)  # no `with` -> startup (real Mongo connection) is skipped
    app.dependency_overrides.clear()
