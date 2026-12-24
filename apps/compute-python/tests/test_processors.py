
import pytest

from app.core.exceptions import ComputationFailed, UnsupportedComputeType
from app.services.compute_service import execute_computation


def test_arithmetic_add():
    result = execute_computation({
        "operation": "arithmetic.add",
        "values": [10, 20, 30],
    })

    assert result["result"] == 60


def test_arithmetic_division():
    result = execute_computation({
        "operation": "arithmetic.divide",
        "values": [100, 5],
    })

    assert result["result"] == 20


def test_division_by_zero():
    with pytest.raises(ComputationFailed):
        execute_computation({
            "operation": "arithmetic.divide",
            "values": [10, 0],
        })


def test_statistics_mean():
    result = execute_computation({
        "operation": "statistics.mean",
        "values": [10, 20, 30],
    })

    assert result["result"] == 20


def test_statistics_median():
    result = execute_computation({
        "operation": "statistics.median",
        "values": [10, 20, 30, 40],
    })

    assert result["result"] == 25


def test_normalization():
    result = execute_computation({
        "operation": "data.normalize",
        "values": [10, 20, 30],
    })

    assert result["result"] == [0, 0.5, 1]


def test_sort_records():
    result = execute_computation({
        "operation": "data.sort",
        "field": "age",
        "records": [
            {"name": "Ali", "age": 30},
            {"name": "Ahmed", "age": 20},
        ],
    })

    assert result["result"][0]["age"] == 20


def test_filter_records():
    result = execute_computation({
        "operation": "data.filter",
        "field": "age",
        "operator": "gte",
        "value": 25,
        "records": [
            {"name": "Ali", "age": 30},
            {"name": "Ahmed", "age": 20},
        ],
    })

    assert result["count"] == 1


def test_aggregation():
    result = execute_computation({
        "operation": "data.aggregate",
        "aggregation": "sum",
        "values": [10, 20, 30],
    })

    assert result["result"] == 60


def test_unsupported_operation():
    with pytest.raises(UnsupportedComputeType):
        execute_computation({
            "operation": "unknown.operation",
            "values": [1, 2],
        })


def test_boolean_rejected_as_number():
    with pytest.raises(ComputationFailed):
        execute_computation({
            "operation": "arithmetic.add",
            "values": [10, True],
        })


def test_non_finite_number_rejected():
    with pytest.raises(ComputationFailed):
        execute_computation({
            "operation": "arithmetic.add",
            "values": [10, float("inf")],
        })
