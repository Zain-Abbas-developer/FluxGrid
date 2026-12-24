
from typing import Any

from pydantic import BaseModel


class ComputeResponse(BaseModel):
    success: bool = True
    job_id: str
    processed_by: str = "python"
    result: dict[str, Any]


class ErrorResponse(BaseModel):
    success: bool = False
    error: dict[str, Any]
