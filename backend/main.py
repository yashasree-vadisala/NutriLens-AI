"""NutriLens AI backend entry point.   Run:  uvicorn main:app --reload"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.database import client as db_client
from app.database.indexes import ensure_indexes
from app.routes import auth, health, profile

logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(name)s  %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await db_client.connect()
    await ensure_indexes(db_client.get_db())
    yield
    await db_client.close()


settings = get_settings()
app = FastAPI(
    title=settings.app_name,
    description="Backend for NutriLens AI: AI-powered food recognition and personalised nutrition analysis.",
    version="0.3.0",
    lifespan=lifespan,
)

# Only the frontends listed in CORS_ORIGINS may call this API from a browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,  # we use an Authorization header, not cookies
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(profile.router, prefix="/api")


@app.get("/", include_in_schema=False)
async def root():
    return {"name": settings.app_name, "docs": "/docs"}
