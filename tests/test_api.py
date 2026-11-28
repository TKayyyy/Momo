from fastapi.testclient import TestClient
from conftest import approve, run_payment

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
    assert client.post("/api/inspect",json={"text":"hello"},headers={"Origin":"http://testserver"}).status_code==200
    assert client.post("/api/inspect",json={"text":"hello"},headers={
        "Origin":"https://fintrust-demo.cloudfront.net",
        "X-Forwarded-Proto":"https",
        "X-Forwarded-Host":"fintrust-demo.cloudfront.net",
    }).status_code==200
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

def test_public_brand_assets_served(client):
    expected={
        "/logo.svg":"image/svg+xml",
        "/logo-symbol.svg":"image/svg+xml",
        "/logo-light.svg":"image/svg+xml",
        "/logo-dark.svg":"image/svg+xml",
        "/logo-monochrome.svg":"image/svg+xml",
        "/app-icon.svg":"image/svg+xml",
        "/favicon.svg":"image/svg+xml",
        "/favicon.ico":"image/x-icon",
        "/og-image.png":"image/png",
        "/art/hero-sky-piggy.jpg":"image/jpeg",
        "/art/shield-piggy-defense.jpg":"image/jpeg",
        "/art/approved-wallet-coins.jpg":"image/jpeg",
        "/art/khat-vong-banner.jpg":"image/jpeg",
        "/art/moni-orb.mp4":"video/mp4",
    }
    for path, media in expected.items():
        res=client.get(path)
        assert res.status_code==200, path
        assert media in res.headers["content-type"], (path, res.headers["content-type"])
        assert len(res.content)>200, path

def test_wallet_reset_restores_demo_state(client):
    action=run_payment(client)
    approval_id=approve(client, action)
    exec_res=client.post(f"/api/actions/{action['action_id']}/execute",
        json={"approval_id":approval_id,"idempotency_key":"idem-reset-1"})
    assert exec_res.status_code==200
    paid_wallet=client.get("/api/wallet").json()
    assert paid_wallet["balance"]==4680000
    assert any(b["id"]=="INV-123" and b["paid"] is True for b in paid_wallet["invoices"])

    reset_res=client.post("/api/wallet/reset", json={})
    assert reset_res.status_code==200
    fresh=reset_res.json()
    assert fresh["balance"]==5000000
    assert any(b["id"]=="INV-123" and b["paid"] is False for b in fresh["invoices"])
    assert len(fresh["transactions"])==3
