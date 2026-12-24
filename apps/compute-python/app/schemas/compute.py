
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, StrictStr


class ComputeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    job_id: StrictStr = Field(min_length=1, max_length=128)
    type: StrictStr = Field(min_length=2, max_length=100)
    payload: dict[str, Any] = Field(default_factory=dict)
