from fastapi import APIRouter, Depends, HTTPException

from app.database.client import get_db

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health(db=Depends(get_db)):
    try:
        await db.command("ping")
    except Exception:
        raise HTTPException(status_code=503, detail="Database is unreachable")
    return {"status": "ok", "database": "ok"}
