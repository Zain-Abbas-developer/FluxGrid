
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_missing_operation_returns_computation_error():
    response = client.post(
        "/compute",
        json={
            "job_id": "error-job-001",
            "type": "compute",
            "payload": {},
        },
    )

    assert response.status_code == 422

    data = response.json()

    assert data["success"] is False
    assert data["error"]["code"] == "COMPUTATION_FAILED"


def test_division_by_zero_returns_computation_error():
    response = client.post(
        "/compute",
        json={
            "job_id": "error-job-002",
            "type": "compute",
            "payload": {
                "operation": "arithmetic.divide",
                "values": [10, 0],
            },
        },
    )

    assert response.status_code == 422

    data = response.json()

    assert data["success"] is False
    assert "error" in data
    assert data["error"]["code"] == "COMPUTATION_FAILED"
