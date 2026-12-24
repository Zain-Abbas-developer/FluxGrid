
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_compute_arithmetic_success():
    response = client.post(
        "/compute",
        json={
            "job_id": "test-job-001",
            "type": "compute",
            "payload": {
                "operation": "arithmetic.add",
                "values": [10, 20, 30],
            },
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["job_id"] == "test-job-001"
    assert data["processed_by"] == "python"
    assert data["result"]["result"] == 60


def test_compute_statistics_success():
    response = client.post(
        "/compute",
        json={
            "job_id": "test-job-002",
            "type": "compute",
            "payload": {
                "operation": "statistics.mean",
                "values": [10, 20, 30],
            },
        },
    )

    assert response.status_code == 200
    assert response.json()["result"]["result"] == 20


def test_compute_unsupported_operation():
    response = client.post(
        "/compute",
        json={
            "job_id": "test-job-003",
            "type": "compute",
            "payload": {
                "operation": "unknown.operation",
                "values": [1, 2],
            },
        },
    )

    assert response.status_code == 422
    assert response.json()["success"] is False
    assert response.json()["error"]["code"] == "UNSUPPORTED_COMPUTE_TYPE"


def test_compute_invalid_request():
    response = client.post(
        "/compute",
        json={
            "job_id": "",
            "type": "compute",
            "payload": {},
        },
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_compute_extra_fields_rejected():
    response = client.post(
        "/compute",
        json={
            "job_id": "test-job-004",
            "type": "compute",
            "payload": {},
            "unexpected": True,
        },
    )

    assert response.status_code == 422
