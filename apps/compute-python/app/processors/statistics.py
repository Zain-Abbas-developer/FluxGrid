
import math
import statistics
from typing import Any

from app.core.exceptions import ComputationFailed
from app.processors.arithmetic import validate_numbers


def process_statistics(payload: dict[str, Any]) -> dict[str, Any]:
    operation = payload.get("operation")
    numbers = validate_numbers(payload.get("values"))

    if operation == "statistics.mean":
        result = statistics.mean(numbers)

    elif operation == "statistics.median":
        result = statistics.median(numbers)

    elif operation == "statistics.min":
        result = min(numbers)

    elif operation == "statistics.max":
        result = max(numbers)

    elif operation == "statistics.stddev":
        result = statistics.pstdev(numbers)

    else:
        raise ComputationFailed(
            f"Unsupported statistics operation: {operation}"
        )

    if not math.isfinite(result):
        raise ComputationFailed("Statistical result is not finite.")

    return {
        "operation": operation,
        "count": len(numbers),
        "result": result,
    }
