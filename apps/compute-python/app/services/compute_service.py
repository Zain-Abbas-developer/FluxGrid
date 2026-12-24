from typing import Any

from app.core.exceptions import ComputationFailed
from app.processors import get_processor


def execute_computation(
    payload: dict[str, Any],
) -> dict[str, Any]:

    operation = payload.get("operation")

    if not isinstance(operation, str):
        raise ComputationFailed("'operation' is required.")

    processor = get_processor(operation)
    result = processor(payload)

    return result