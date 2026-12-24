import asyncio
import logging

from fastapi import APIRouter

from app.core.config import settings
from app.core.exceptions import ComputationTimedOut
from app.schemas.compute import ComputeRequest
from app.schemas.response import ComputeResponse
from app.services.compute_service import execute_computation

logger = logging.getLogger("fluxgrid.compute")

router = APIRouter()


@router.post(
    "/compute",
    response_model=ComputeResponse,
)
async def compute(request: ComputeRequest):
    logger.info(
        "Processing compute job: %s",
        request.job_id,
    )

    try:
        result = await asyncio.wait_for(
            asyncio.to_thread(
                execute_computation,
                request.payload,
            ),
            timeout=settings.COMPUTE_TIMEOUT_SECONDS,
        )
    except asyncio.TimeoutError:
        logger.warning(
            "Compute job timed out: %s",
            request.job_id,
        )
        raise ComputationTimedOut()

    logger.info(
        "Compute job completed: %s",
        request.job_id,
    )

    return ComputeResponse(
        success=True,
        job_id=request.job_id,
        processed_by="python",
        result=result,
    )