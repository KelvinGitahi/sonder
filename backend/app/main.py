"""
Sonder FastAPI application factory.

Entry point: uvicorn app.main:app
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    # Startup: verify database connectivity
    from app.core.database import engine
    async with engine.begin() as conn:
        pass  # Connection test
    yield
    # Shutdown: dispose engine
    await engine.dispose()


def create_app() -> FastAPI:
    """FastAPI application factory."""
    application = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Psychometric compatibility matching platform",
        docs_url="/api/docs" if settings.DEBUG else None,
        redoc_url="/api/redoc" if settings.DEBUG else None,
        lifespan=lifespan,
    )

    # CORS middleware
    application.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.FRONTEND_URL],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Health check endpoint
    @application.get("/api/health", tags=["system"])
    async def health_check():
        return {
            "status": "healthy",
            "app": settings.APP_NAME,
            "version": settings.APP_VERSION,
        }

    # Register API routers
    # Routers are registered as they are built, following the build order.
    from app.api.auth import router as auth_router
    from app.api.assessment import router as assessment_router
    from app.api.matches import router as matches_router
    from app.api.chat import router as chat_router

    application.include_router(auth_router)
    application.include_router(assessment_router)
    application.include_router(matches_router)
    application.include_router(chat_router)

    return application


app = create_app()
