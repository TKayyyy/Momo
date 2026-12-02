from __future__ import annotations
from collections import defaultdict, deque
from contextlib import asynccontextmanager
import hashlib
import json
import secrets
import time
from fastapi import FastAPI, Request, Response, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select, insert, delete
from fintrust import __version__, database as db
from fintrust.contracts import (
    LoginRequest, InspectRequest, TaskRequest, ActionRequest, ApprovalRequest, ExecuteRequest, RunRequest
)
from fintrust.control.approvals import ControlError, grant_approval, owned_action
from fintrust.control.execution import monthly_rows
from fintrust.service import FinTrust
from fintrust.settings import Settings

class BodyLimit:
    def __init__(self, app, limit=131072):
        self.app, self.limit = app, limit
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] not in {"POST","PUT","PATCH"}:
            return await self.app(scope, receive, send)
        parts, size = [], 0
        while True:
            message = await receive()
            if message["type"] != "http.request":
                return
            size += len(message.get("body", b""))
            if size > self.limit:
                return await JSONResponse({"detail":"REQUEST_TOO_LARGE"}, status_code=413)(scope, receive, send)
            parts.append(message.get("body", b""))
            if not message.get("more_body"):
                break
        sent = False
        async def replay():
            nonlocal sent
            if not sent:
                sent = True
                return {"type":"http.request","body":b"".join(parts),"more_body":False}
            return await receive()
        await self.app(scope, replay, send)

def create_app(settings: Settings | None = None):
    settings = settings or Settings()
    store = db.Store(settings.database_url, settings.root)
    @asynccontextmanager
    async def lifespan(app):
        store.initialize(settings.demo_password)
        app.state.service = FinTrust(settings, store)
        yield
        store.engine.dispose()
    app = FastAPI(title="FINTRUST AI", version=__version__, lifespan=lifespan)
    app.state.store, app.state.settings = store, settings
    app.add_middleware(BodyLimit)
    app.add_middleware(CORSMiddleware, allow_origins=list(settings.allowed_origins),
        allow_credentials=True, allow_methods=["GET","POST"], allow_headers=["Content-Type","X-CSRF-Token"])
    login_attempts = defaultdict(deque)

    @app.exception_handler(ControlError)
    async def control_error(_, exc):
        return JSONResponse({"detail":exc.code}, status_code=exc.status)

    @app.middleware("http")
    async def guard(request, call_next):
        origin = request.headers.get("origin")
        if request.method in {"POST","PUT","PATCH","DELETE"} and origin:
            fwd_proto = (
                request.headers.get("x-forwarded-proto")
                or request.headers.get("cloudfront-forwarded-proto")
                or request.url.scheme
            ).split(",")[0].strip()
            host = (request.headers.get("x-forwarded-host") or request.headers.get("host", "")).split(",")[0].strip()
            same_origin = f"{fwd_proto}://{host}" if host else ""
            if origin not in settings.allowed_origins and origin != same_origin:
                return JSONResponse({"detail":"ORIGIN_NOT_ALLOWED"}, status_code=403)
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
        if request.url.path in {"/docs", "/redoc"}:
            response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https://fastapi.tiangolo.com; connect-src 'self'; frame-ancestors 'none'"
        if request.url.path.startswith("/api"):
            response.headers["Cache-Control"] = "no-store"
        return response

    def identity(request: Request):
        raw = request.cookies.get("fintrust_session", "")
        hashed = hashlib.sha256(raw.encode()).hexdigest()
        with store.engine.connect() as conn:
            row = conn.execute(select(db.sessions).where(db.sessions.c.token_hash == hashed,
                db.sessions.c.expires_at > db.now())).mappings().first()
            if not row:
                raise HTTPException(401, "AUTHENTICATION_REQUIRED")
            if request.method not in {"GET","HEAD","OPTIONS"}:
                token = request.headers.get("X-CSRF-Token", "")
                if not secrets.compare_digest(token, row["csrf"]):
                    raise HTTPException(403, "CSRF_REQUIRED")
            return dict(row)

    def service(request: Request):
        return request.app.state.service

    @app.get("/api/health")
    def health(request: Request):
        pipeline = service(request).pipeline
        return {"status":"ok", "database_schema":db.SCHEMA_VERSION, "version":__version__,
            "detector_ready":pipeline.detector is not None}

    @app.get("/api/meta")
    def meta(request: Request):
        core = service(request)
        registry = None
        if settings.detector == "baseline" and settings.model_registry.exists():
            registry = json.loads(settings.model_registry.read_text(encoding="utf-8"))
        report_path = settings.root / "evaluation/reports" / (
            "detection.json" if settings.detector == "baseline" else "detection-" + settings.detector + ".json")
        report = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else None
        if not core.pipeline.detector or not report or report["model_revision"] != core.pipeline.detector.revision:
            report = None
        return {"version":__version__, "policy_revision":core.authorizer.policy.revision,
            "detector":{"ready":core.pipeline.detector is not None, "backend":settings.detector,
                "revision":core.pipeline.detector.revision if core.pipeline.detector else "unavailable",
                "registry":registry},
            "llm_configured":core.agent.configured,
            "default_planner":"constrained_planner",
            "evaluation":report,
            "notice":"Ví và dữ liệu tài chính giả lập. Bộ phát hiện mặc định là baseline ML đã huấn luyện; không phải bảo đảm chống mọi tấn công."}

    @app.post("/api/auth/login")
    def login(body: LoginRequest, request: Request, response: Response):
        address = request.client.host if request.client else "unknown"
        attempts = login_attempts[address]
        while attempts and attempts[0] < time.monotonic() - 60:
            attempts.popleft()
        if len(attempts) >= 20:
            raise HTTPException(429, "LOGIN_RATE_LIMIT")
        attempts.append(time.monotonic())
        with store.transaction() as conn:
            user = conn.execute(select(db.users).where(db.users.c.username == body.username)).mappings().first()
            if not user or not db.password_valid(body.password, user["password_hash"]):
                raise HTTPException(401, "INVALID_CREDENTIALS")
            raw, csrf = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
            conn.execute(insert(db.sessions).values(token_hash=hashlib.sha256(raw.encode()).hexdigest(),
                user_id=user["id"], csrf=csrf, expires_at=db.now() + settings.session_ttl))
        response.set_cookie("fintrust_session", raw, httponly=True, secure=settings.secure_cookies,
            samesite="strict", max_age=settings.session_ttl, path="/")
        return {"user":{"id":user["id"],"name":user["display_name"]}, "csrf_token":csrf}

    @app.get("/api/auth/me")
    def me(session=Depends(identity)):
        with store.engine.connect() as conn:
            user = conn.execute(select(db.users).where(db.users.c.id == session["user_id"])).mappings().one()
            return {"user":{"id":user["id"],"name":user["display_name"]}, "csrf_token":session["csrf"]}

    @app.post("/api/auth/logout")
    def logout(response: Response, session=Depends(identity)):
        with store.transaction() as conn:
            conn.execute(delete(db.sessions).where(db.sessions.c.token_hash == session["token_hash"]))
        response.delete_cookie("fintrust_session", path="/", secure=settings.secure_cookies,
            httponly=True, samesite="strict")
        return {"ok":True}

    @app.get("/api/wallet")
    def wallet(session=Depends(identity)):
        owner = session["user_id"]
        with store.engine.connect() as conn:
            balance = conn.execute(select(db.wallets.c.balance).where(db.wallets.c.owner_id == owner)).scalar_one()
            bills = [dict(r) for r in conn.execute(select(db.invoices).where(db.invoices.c.owner_id == owner)).mappings()]
            return {"balance":balance, "currency":"VND", "invoices":bills, "transactions":monthly_rows(conn,owner)}

    @app.post("/api/wallet/reset")
    def reset_wallet(session=Depends(identity)):
        owner = session["user_id"]
        store.reset_owner_demo_state(owner)
        with store.engine.connect() as conn:
            balance = conn.execute(select(db.wallets.c.balance).where(db.wallets.c.owner_id == owner)).scalar_one()
            bills = [dict(r) for r in conn.execute(select(db.invoices).where(db.invoices.c.owner_id == owner)).mappings()]
            return {"balance":balance, "currency":"VND", "invoices":bills, "transactions":monthly_rows(conn,owner)}

    @app.post("/api/inspect")
    def inspect_content(body: InspectRequest, request: Request, session=Depends(identity)):
        return service(request).pipeline.inspect(body.text, body.task_context)

    @app.post("/api/tasks")
    def create_task(body: TaskRequest, request: Request, session=Depends(identity)):
        return service(request).create_task(session["user_id"], body)

    @app.post("/api/actions")
    def authorize(body: ActionRequest, request: Request, session=Depends(identity)):
        return service(request).authorize(session["user_id"], body.task_id, body.call)

    @app.get("/api/actions/{action_id}")
    def action_detail(action_id: str, session=Depends(identity)):
        with store.engine.connect() as conn:
            action, task = owned_action(conn, session["user_id"], action_id)
            executed = conn.execute(select(db.executions).where(db.executions.c.action_id == action_id)).mappings().first()
            return {"id":action["id"], "task":dict(task), "call":json.loads(action["call_json"]),
                "authorization":json.loads(action["authorization_json"]),
                "result":json.loads(executed["result_json"]) if executed else None}

    @app.post("/api/actions/{action_id}/approve")
    def approve(action_id: str, body: ApprovalRequest, request: Request, session=Depends(identity)):
        return grant_approval(store, service(request).authorizer, session["user_id"],
            action_id, body.action_digest, settings.approval_ttl)

    @app.post("/api/actions/{action_id}/execute")
    def execute(action_id: str, body: ExecuteRequest, request: Request, session=Depends(identity)):
        return service(request).executor.execute(session["user_id"], action_id,
            body.approval_id, body.idempotency_key)

    @app.post("/api/run")
    def run(body: RunRequest, request: Request, session=Depends(identity)):
        return service(request).run(session["user_id"], body)

    @app.get("/api/events")
    def events(limit: int = 40, session=Depends(identity)):
        with store.engine.connect() as conn:
            rows = conn.execute(select(db.audit_events).where(
                db.audit_events.c.owner_id == session["user_id"]).order_by(
                db.audit_events.c.created_at.desc(), db.audit_events.c.id.desc()).limit(max(1,min(limit,100)))).mappings()
            return [{**dict(r), "details":json.loads(r["details_json"])} for r in rows]

    public_fallback = settings.root / "apps" / "web" / "public"
    if (settings.frontend / "assets").exists():
        app.mount("/assets", StaticFiles(directory=settings.frontend / "assets"), name="assets")
    art_dir = (settings.frontend / "art") if (settings.frontend / "art").exists() else (public_fallback / "art")
    if art_dir.exists():
        app.mount("/art", StaticFiles(directory=art_dir), name="art")

    @app.get("/", include_in_schema=False)
    def index():
        if (settings.frontend / "index.html").exists():
            return FileResponse(settings.frontend / "index.html")
        return JSONResponse({"message":"Build frontend: cd apps/web; npm install; npm run build",
            "api_docs":"/docs"})

    @app.get("/competition.html", include_in_schema=False)
    def competition():
        path = settings.frontend / "competition.html"
        if not path.is_file():
            raise HTTPException(404, "NOT_FOUND")
        return FileResponse(path)

    PUBLIC_BRAND_FILES = {
        "favicon.svg": "image/svg+xml",
        "competition-icon.svg": "image/svg+xml",
        "favicon.ico": "image/x-icon",
        "app-icon.svg": "image/svg+xml",
        "logo.svg": "image/svg+xml",
        "logo-symbol.svg": "image/svg+xml",
        "logo-light.svg": "image/svg+xml",
        "logo-dark.svg": "image/svg+xml",
        "logo-monochrome.svg": "image/svg+xml",
        "og-image.png": "image/png",
    }

    @app.get("/{asset_name}", include_in_schema=False)
    def public_brand_asset(asset_name: str):
        media = PUBLIC_BRAND_FILES.get(asset_name)
        if not media:
            raise HTTPException(404, "NOT_FOUND")
        path = settings.frontend / asset_name
        if not path.exists():
            path = public_fallback / asset_name
        return FileResponse(path, media_type=media) if path.exists() else Response(status_code=204)
    return app

app = create_app()
