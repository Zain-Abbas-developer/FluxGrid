from typing import Any, Callable

from app.core.exceptions import UnsupportedComputeType
from app.processors.arithmetic import process_arithmetic
from app.processors.statistics import process_statistics
from app.processors.transformations import process_transformation


Processor = Callable[[dict[str, Any]], dict[str, Any]]

PROCESSORS: dict[str, Processor] = {
    "arithmetic": process_arithmetic,
    "statistics": process_statistics,
    "data": process_transformation,
}


def get_processor(operation: str) -> Processor:
    if not isinstance(operation, str) or "." not in operation:
        raise UnsupportedComputeType(str(operation))

    category = operation.split(".", 1)[0]
    processor = PROCESSORS.get(category)

    if processor is None:
        raise UnsupportedComputeType(operation)

    return processor