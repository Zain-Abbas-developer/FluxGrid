
import pytest
from pydantic import ValidationError

from app.schemas.compute import ComputeRequest


def test_valid_compute_request():
    request = ComputeRequest(
        job_id="validation-job-001",
        type="compute",
        payload={"operation": "arithmetic.add", "values": [1, 2]},
    )

    assert request.job_id == "validation-job-001"
    assert request.type == "compute"
    assert request.payload["operation"] == "arithmetic.add"


def test_empty_job_id_rejected():
    with pytest.raises(ValidationError):
        ComputeRequest(
            job_id="",
            type="compute",
            payload={},
        )


def test_missing_job_id_rejected():
    with pytest.raises(ValidationError):
        ComputeRequest(
            type="compute",
            payload={},
        ) # pyright: ignore[reportCallIssue]


def test_invalid_type_rejected():
    with pytest.raises(ValidationError):
        ComputeRequest(
            job_id="validation-job-002",
            type="",
            payload={},
        )


def test_non_string_job_id_rejected():
    with pytest.raises(ValidationError):
        ComputeRequest(
            job_id=123, # pyright: ignore[reportArgumentType]
            type="compute",
            payload={},
        )


def test_payload_must_be_dictionary():
    with pytest.raises(ValidationError):
        ComputeRequest(
            job_id="validation-job-003",
            type="compute",
            payload="invalid", # pyright: ignore[reportArgumentType]
        )


def test_extra_request_fields_rejected():
    with pytest.raises(ValidationError):
        ComputeRequest(
            job_id="validation-job-004",
            type="compute",
            payload={},
            unexpected="not allowed", # pyright: ignore[reportCallIssue]
        )
