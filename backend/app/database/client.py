"""MongoDB connection (PyMongo's native async client)."""
import logging

from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase

from app.core.config import get_settings

logger = logging.getLogger("nutrilens.db")
_client: AsyncMongoClient | None = None


async def connect() -> None:
    """Open the connection and verify it works. Called once at app startup."""
    global _client
    settings = get_settings()
    _client = AsyncMongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=8000)
    try:
        await _client.admin.command("ping")
    except Exception as exc:
        logger.error(
            "Could not connect to MongoDB. Check: (1) MONGODB_URI in backend/.env, "
            "(2) the password is URL-encoded if it has special characters, "
            "(3) Atlas > Network Access allows your IP address."
        )
        raise RuntimeError("MongoDB connection failed") from exc
    logger.info("Connected to MongoDB database '%s'", settings.mongodb_db_name)


async def close() -> None:
    global _client
    if _client is not None:
        await _client.close()
        _client = None


def get_db() -> AsyncDatabase:
    """FastAPI dependency that returns the database."""
    if _client is None:
        raise RuntimeError("Database is not connected")
    return _client[get_settings().mongodb_db_name]
