
import math
from typing import Any

from app.core.exceptions import ComputationFailed
from app.processors.arithmetic import validate_numbers

MAX_RECORDS = 10_000


def validate_records(records: Any) -> list[dict]:
    if not isinstance(records, list):
        raise ComputationFailed("'records' must be a list.")

    if len(records) > MAX_RECORDS:
        raise ComputationFailed("Maximum 10000 records allowed.")

    if any(not isinstance(record, dict) for record in records):
        raise ComputationFailed("Every record must be an object.")

    return records


def process_transformation(payload: dict[str, Any]) -> dict[str, Any]:
    operation = payload.get("operation")

    processors = {
        "data.normalize": normalize_data,
        "data.sort": sort_data,
        "data.filter": filter_data,
        "data.aggregate": aggregate_data,
    }

    processor = processors.get(operation) # pyright: ignore[reportArgumentType]

    if processor is None:
        raise ComputationFailed(
            f"Unsupported transformation: {operation}"
        )

    return processor(payload)


def normalize_data(payload: dict[str, Any]) -> dict[str, Any]:
    values = validate_numbers(payload.get("values"))

    minimum = min(values)
    maximum = max(values)

    normalized = (
        [(value - minimum) / (maximum - minimum) for value in values]
        if minimum != maximum
        else [0.0] * len(values)
    )

    return {
        "operation": "data.normalize",
        "result": normalized,
        "minimum": minimum,
        "maximum": maximum,
    }


def sort_data(payload: dict[str, Any]) -> dict[str, Any]:
    records = validate_records(payload.get("records"))
    field = payload.get("field")
    order = payload.get("order", "asc")

    if not isinstance(field, str) or not field:
        raise ComputationFailed("'field' is required.")

    if order not in ("asc", "desc"):
        raise ComputationFailed("Invalid sorting order.")

    if any(field not in record for record in records):
        raise ComputationFailed("Sorting field missing from a record.")

    values = [record[field] for record in records]

    if any(
        isinstance(value, bool)
        or not isinstance(value, (int, float, str))
        for value in values
    ):
        raise ComputationFailed("Unsupported sorting values.")

    if any(
        isinstance(value, float) and not math.isfinite(value)
        for value in values
    ):
        raise ComputationFailed("Sorting values must be finite.")

    if any(type(value) is not type(values[0]) for value in values):
        raise ComputationFailed("Sorting values must have the same type.")

    try:
        result = sorted(
            records,
            key=lambda record: record[field],
            reverse=order == "desc",
        )
    except TypeError:
        raise ComputationFailed("Records cannot be sorted.")

    return {"operation": "data.sort", "result": result}


def filter_data(payload: dict[str, Any]) -> dict[str, Any]:
    records = validate_records(payload.get("records"))
    field = payload.get("field")
    operator = payload.get("operator")
    expected = payload.get("value")

    if not isinstance(field, str) or not field:
        raise ComputationFailed("'field' is required.")

    if any(field not in record for record in records):
        raise ComputationFailed("Filter field missing from a record.")

    operators = {
        "eq": lambda a, b: a == b,
        "ne": lambda a, b: a != b,
        "gt": lambda a, b: a > b,
        "gte": lambda a, b: a >= b,
        "lt": lambda a, b: a < b,
        "lte": lambda a, b: a <= b,
    }

    if operator not in operators:
        raise ComputationFailed("Unsupported filter operator.")

    if operator not in ("eq", "ne"):
        if (
            isinstance(expected, bool)
            or not isinstance(expected, (int, float, str))
        ):
            raise ComputationFailed("Invalid comparison value.")

        for record in records:
            actual = record[field]

            if (
                isinstance(actual, bool)
                or type(actual) is not type(expected)
            ):
                raise ComputationFailed("Incompatible filter values.")

            if isinstance(actual, float) and not math.isfinite(actual):
                raise ComputationFailed("Filter values must be finite.")

    try:
        result = [
            record for record in records
            if operators[operator](record[field], expected)
        ]
    except TypeError:
        raise ComputationFailed("Incompatible filter values.")

    return {
        "operation": "data.filter",
        "result": result,
        "count": len(result),
    }


def aggregate_data(payload: dict[str, Any]) -> dict[str, Any]:
    operation = payload.get("aggregation")

    if operation == "count":
        records = payload.get("values")

        if not isinstance(records, list):
            raise ComputationFailed("'values' must be a list.")

        if len(records) > MAX_RECORDS:
            raise ComputationFailed("Maximum 10000 values allowed.")

        result = len(records)

    else:
        values = validate_numbers(payload.get("values"))

        if operation == "sum":
            result = math.fsum(values)
        elif operation == "average":
            result = math.fsum(values) / len(values)
        elif operation == "min":
            result = min(values)
        elif operation == "max":
            result = max(values)
        else:
            raise ComputationFailed("Unsupported aggregation operation.")

    if isinstance(result, float) and not math.isfinite(result):
        raise ComputationFailed("Aggregation result is not finite.")

    return {
        "operation": "data.aggregate",
        "aggregation": operation,
        "result": result,
    }
