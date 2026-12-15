"""Creates database indexes at startup. Safe to run repeatedly.
Each milestone that adds a collection adds its indexes here."""


async def ensure_indexes(db) -> None:
    await db["users"].create_index("email", unique=True)
    await db["dietary_profiles"].create_index("user_id", unique=True)
