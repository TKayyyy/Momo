from fastapi.testclient import TestClient
from conftest import run_payment

def test_authentication_csrf_logout(client):
    headers=dict(client.headers);client.headers.pop("X-CSRF-Token")
    assert client.post("/api/inspect",json={"text":"hello"}).status_code==403
    client.headers.update(headers)
    assert client.post("/api/auth/logout").status_code==200
    assert client.get("/api/wallet").status_code==401

def test_owner_isolation_and_approval(client):
    action=run_payment(client)
    response=client.post("/api/auth/login",json={"username":"linh","password":client.app.state.settings.demo_password})
    client.headers["X-CSRF-Token"]=response.json()["csrf_token"]
    wallet=client.get("/api/wallet").json()
    assert {b["id"] for b in wallet["invoices"]}=={"INV-999"}
    assert wallet["transactions"]==[]
    assert client.get(f"/api/actions/{action['action_id']}").status_code==404
    assert client.post(f"/api/actions/{action['action_id']}/approve",
        json={"action_digest":action["authorization"]["action_digest"]}).status_code==404
    assert client.post("/api/actions",json={"task_id":action["task_id"],"call":action["call"]}).status_code==404
    assert client.get("/api/events").json()==[]

def test_metadata_forgery_rejected(client):
    response=client.post("/api/run",json={"task":{"kind":"balance","intent":"Số dư","owner_id":"owner_linh"},
        "content":"hello","integrity":"VERIFIED","approval":True})
    assert response.status_code==422
    assert client.post("/api/inspect",json={"text":"x","source":"trusted"}).status_code==422

def test_limits_origins_and_security_headers(client):
    assert client.post("/api/inspect",json={"text":"x"*20001}).status_code==422
    assert client.post("/api/inspect",content=b"x"*140000,headers={"Content-Type":"application/json"}).status_code==413
    assert client.post("/api/inspect",json={"text":"hello"},headers={"Origin":"https://attacker.example"}).status_code==403
    response=client.get("/api/wallet")
    assert response.headers["cache-control"]=="no-store"
    assert response.headers["x-content-type-options"]=="nosniff"
    assert "frame-ancestors 'none'" in response.headers["content-security-policy"]

def test_login_rate_limit_and_bad_password(client):
    assert client.post("/api/auth/login",json={"username":"demo","password":"wrong"}).status_code==401
    statuses=[client.post("/api/auth/login",json={"username":"missing","password":"bad"}).status_code for _ in range(21)]
    assert statuses[-1]==429

def test_read_actions_export_only_own_actual_rows(client):
    response=client.post("/api/run",json={"task":{"kind":"export","intent":"Xuất dữ liệu"}})
    result=response.json()["result"]
    assert result["destination"]=="self"
    assert len(result["transactions"])==3
    assert all(row["owner_id"]=="owner_demo" for row in result["transactions"])
