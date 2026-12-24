import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api.routes import router as compute_router
from app.core.config import settings
from app.core.exceptions import ComputeException
from app.core.logging import configure_logging
from app.core.middleware import PayloadSizeLimitMiddleware
from app.schemas.response import ErrorResponse


configure_logging()

logger = logging.getLogger("fluxgrid.compute")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("FluxGrid Compute Service starting")
    yield
    logger.info("FluxGrid Compute Service shutting down")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(PayloadSizeLimitMiddleware)
app.include_router(compute_router)


@app.exception_handler(ComputeException)
async def compute_exception_handler(
    request: Request,
    exc: ComputeException,
):
    logger.warning(
        "Compute exception [%s]: %s",
        exc.code,
        exc.message,
    )

    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error={
                "code": exc.code,
                "message": exc.message,
            }
        ).model_dump(),
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Invalid request payload",
                "details": exc.errors(),
            },
        },
    )


@app.get("/health")
async def health():
    return {
        "success": True,
        "service": "fluxgrid-compute",
        "status": "healthy",
    }


@app.get("/ready")
async def ready():
    return {
        "success": True,
        "service": "fluxgrid-compute",
        "status": "ready",
    }