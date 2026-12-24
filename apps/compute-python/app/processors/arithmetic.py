
import math
from typing import Any

from app.core.exceptions import ComputationFailed

MAX_VALUES = 10_000
MAX_EXPONENT = 1_000


def validate_numbers(values: Any) -> list[float]:
    if not isinstance(values, list) or not values:
        raise ComputationFailed("'values' must be a non-empty list.")

    if len(values) > MAX_VALUES:
        raise ComputationFailed("Maximum 10000 values are allowed.")

    numbers = []

    for value in values:
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ComputationFailed("All values must be numbers.")

        number = float(value)

        if not math.isfinite(number):
            raise ComputationFailed("Values must be finite.")

        numbers.append(number)

    return numbers


def process_arithmetic(payload: dict[str, Any]) -> dict[str, Any]:
    operation = payload.get("operation")
    numbers = validate_numbers(payload.get("values"))

    if operation == "arithmetic.add":
        result = sum(numbers)

    elif operation == "arithmetic.subtract":
        if len(numbers) < 2:
            raise ComputationFailed("Subtraction requires at least two values.")

        result = numbers[0]
        for number in numbers[1:]:
            result -= number

    elif operation == "arithmetic.multiply":
        result = math.prod(numbers)

    elif operation == "arithmetic.divide":
        if len(numbers) < 2:
            raise ComputationFailed("Division requires at least two values.")

        result = numbers[0]

        for number in numbers[1:]:
            if number == 0:
                raise ComputationFailed("Division by zero is not allowed.")
            result /= number

    elif operation == "arithmetic.power":
        if len(numbers) != 2:
            raise ComputationFailed("Power requires exactly two values.")

        if abs(numbers[1]) > MAX_EXPONENT:
            raise ComputationFailed("Exponent exceeds the allowed limit.")

        try:
            result = numbers[0] ** numbers[1]
        except (OverflowError, ValueError, ZeroDivisionError):
            raise ComputationFailed("Invalid power operation.")

    else:
        raise ComputationFailed(f"Unsupported arithmetic operation: {operation}")

    if isinstance(result, complex) or not math.isfinite(result):
        raise ComputationFailed("Invalid or excessively large numeric result.")

    return {
        "operation": operation,
        "input": numbers,
        "result": result,
    }
