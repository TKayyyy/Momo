import pytest
from fastapi.testclient import TestClient
from fintrust.settings import ROOT, Settings
from fintrust.interfaces.api import create_app

@pytest.fixture
def client(tmp_path):
    settings = Settings(root=ROOT, database_url="sqlite:///" + (tmp_path / "test.db").as_posix())
    with TestClient(create_app(settings)) as client:
        response = client.post("/api/auth/login", json={"username":"demo","password":settings.demo_password})
        assert response.status_code == 200
        client.headers["X-CSRF-Token"] = response.json()["csrf_token"]
        yield client

def run_payment(client):
    response = client.post("/api/run", json={"task":{"kind":"payment","intent":"Thanh toán INV-123","invoice_id":"INV-123"}})
    assert response.status_code == 200, response.text
    return response.json()

def approve(client, action):
    response = client.post(f"/api/actions/{action['action_id']}/approve",
        json={"action_digest":action["authorization"]["action_digest"]})
    assert response.status_code == 200, response.text
    return response.json()["approval_id"]
