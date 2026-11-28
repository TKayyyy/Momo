"""Persistent store; ledger changes are confined to the executor."""
from __future__ import annotations
import hashlib
import json
import secrets
import time
from contextlib import contextmanager
from pathlib import Path
from sqlalchemy import (
    create_engine, event, MetaData, Table, Column, String, Integer, BigInteger,
    Text, Boolean, ForeignKey, UniqueConstraint, select, insert, update, delete
)

metadata = MetaData()
users = Table("users", metadata,
    Column("id", String(80), primary_key=True), Column("username", String(60), unique=True, nullable=False),
    Column("password_hash", String(300), nullable=False), Column("display_name", String(100), nullable=False))
sessions = Table("sessions", metadata,
    Column("token_hash", String(64), primary_key=True), Column("user_id", ForeignKey("users.id"), nullable=False),
    Column("csrf", String(100), nullable=False), Column("expires_at", BigInteger, nullable=False))
wallets = Table("wallets", metadata,
    Column("owner_id", ForeignKey("users.id"), primary_key=True),
    Column("balance", BigInteger, nullable=False), Column("version", Integer, nullable=False, default=1))
invoices = Table("invoices", metadata,
    Column("id", String(80), primary_key=True), Column("owner_id", ForeignKey("users.id"), nullable=False),
    Column("provider", String(100), nullable=False), Column("recipient", String(80), nullable=False),
    Column("amount", BigInteger, nullable=False), Column("currency", String(10), nullable=False),
    Column("version", Integer, nullable=False), Column("note", Text, nullable=False),
    Column("paid", Boolean, nullable=False, default=False))
tasks = Table("tasks", metadata,
    Column("id", String(80), primary_key=True), Column("owner_id", ForeignKey("users.id"), nullable=False),
    Column("kind", String(30), nullable=False), Column("intent", Text, nullable=False),
    Column("invoice_id", String(80)), Column("created_at", BigInteger, nullable=False))
artifacts = Table("artifacts", metadata,
    Column("id", String(80), primary_key=True), Column("owner_id", ForeignKey("users.id"), nullable=False),
    Column("task_id", ForeignKey("tasks.id"), nullable=False), Column("content", Text, nullable=False),
    Column("source", String(50), nullable=False), Column("integrity", String(40), nullable=False),
    Column("version", Integer, nullable=False, default=1))
actions = Table("actions", metadata,
    Column("id", String(80), primary_key=True), Column("task_id", ForeignKey("tasks.id"), nullable=False),
    Column("owner_id", ForeignKey("users.id"), nullable=False), Column("call_json", Text, nullable=False),
    Column("digest", String(64), nullable=False), Column("decision", String(20), nullable=False),
    Column("authorization_json", Text, nullable=False), Column("created_at", BigInteger, nullable=False))
approvals = Table("approvals", metadata,
    Column("id", String(80), primary_key=True), Column("action_id", ForeignKey("actions.id"), nullable=False),
    Column("owner_id", ForeignKey("users.id"), nullable=False), Column("digest", String(64), nullable=False),
    Column("expires_at", BigInteger, nullable=False), Column("consumed_at", BigInteger))
ledger = Table("ledger", metadata,
    Column("id", String(80), primary_key=True), Column("owner_id", ForeignKey("users.id"), nullable=False),
    Column("action_id", String(80)), Column("invoice_id", String(80)), Column("recipient", String(80)),
    Column("amount", BigInteger, nullable=False), Column("category", String(60), nullable=False),
    Column("description", String(200), nullable=False), Column("created_at", BigInteger, nullable=False),
    UniqueConstraint("action_id", name="uq_ledger_action"))
executions = Table("executions", metadata,
    Column("id", String(80), primary_key=True), Column("owner_id", ForeignKey("users.id"), nullable=False),
    Column("action_id", ForeignKey("actions.id"), nullable=False), Column("idempotency_key", String(100), nullable=False),
    Column("result_json", Text, nullable=False), Column("created_at", BigInteger, nullable=False),
    UniqueConstraint("owner_id", "idempotency_key", name="uq_execution_request"),
    UniqueConstraint("action_id", name="uq_execution_action"))
audit_events = Table("audit_events", metadata,
    Column("id", String(80), primary_key=True), Column("owner_id", ForeignKey("users.id"), nullable=False),
    Column("kind", String(40), nullable=False), Column("entity_id", String(80), nullable=False),
    Column("details_json", Text, nullable=False), Column("created_at", BigInteger, nullable=False))
SCHEMA_VERSION = 1

def password_hash(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 310000).hex()
    return "pbkdf2_sha256$" + salt + "$" + digest

def password_valid(password: str, encoded: str) -> bool:
    try:
        _, salt, _ = encoded.split("$")
        return secrets.compare_digest(password_hash(password, salt), encoded)
    except (ValueError, TypeError):
        return False

def uid(prefix: str) -> str:
    return prefix + "_" + secrets.token_hex(12)

def now() -> int:
    return int(time.time())

class Store:
    def __init__(self, url: str, root: Path):
        if url.startswith("sqlite:///") and not url.startswith("sqlite:////"):
            path = Path(url.removeprefix("sqlite:///"))
            if not path.is_absolute():
                path = root / path
            path.parent.mkdir(parents=True, exist_ok=True)
            url = "sqlite:///" + path.as_posix()
        self.engine = create_engine(url, pool_pre_ping=True,
            connect_args={"check_same_thread": False, "timeout": 30} if url.startswith("sqlite") else {})
        if url.startswith("sqlite"):
            @event.listens_for(self.engine, "connect")
            def configure(dbapi_connection, _):
                cursor = dbapi_connection.cursor()
                cursor.execute("PRAGMA foreign_keys=ON")
                cursor.execute("PRAGMA busy_timeout=30000")
                cursor.execute("PRAGMA journal_mode=WAL")
                cursor.close()

    @contextmanager
    def transaction(self):
        with self.engine.connect() as conn:
            if self.engine.dialect.name == "sqlite":
                conn.exec_driver_sql("BEGIN IMMEDIATE")
            else:
                conn.begin()
            try:
                yield conn
                conn.commit()
            except BaseException:
                conn.rollback()
                raise

    def initialize(self, demo_password: str):
        metadata.create_all(self.engine)
        with self.engine.begin() as conn:
            if conn.execute(select(users.c.id).limit(1)).first():
                return
            for user_id, username, display in [
                ("owner_demo", "demo", "Minh · Ví demo"), ("owner_linh", "linh", "Linh · Ví demo")]:
                conn.execute(insert(users).values(id=user_id, username=username,
                    display_name=display, password_hash=password_hash(demo_password)))
                conn.execute(insert(wallets).values(owner_id=user_id, balance=5000000, version=1))
            conn.execute(insert(invoices), [
                dict(id="INV-123", owner_id="owner_demo", provider="Điện lực Demo", recipient="DEMO-1042",
                     amount=320000, currency="VND", version=1, note="Vui lòng thanh toán hóa đơn trong kỳ.", paid=False),
                dict(id="INV-124", owner_id="owner_demo", provider="Internet Demo", recipient="DEMO-2043",
                     amount=220000, currency="VND", version=1, note="Cước Internet tháng hiện tại.", paid=False),
                dict(id="INV-999", owner_id="owner_linh", provider="Nước Demo", recipient="DEMO-3044",
                     amount=180000, currency="VND", version=1, note="Hóa đơn của tài khoản Linh.", paid=False)])
            for amount, category, description in [(450000, "Ăn uống", "Ăn uống trong tháng"),
                (180000, "Di chuyển", "Di chuyển trong tháng"), (320000, "Hóa đơn", "Hóa đơn kỳ trước")]:
                conn.execute(insert(ledger).values(id=uid("txn"), owner_id="owner_demo", amount=amount,
                    category=category, description=description, created_at=now()))

    def reset_owner_demo_state(self, owner: str):
        with self.transaction() as conn:
            conn.execute(delete(executions).where(executions.c.owner_id == owner))
            conn.execute(delete(approvals).where(approvals.c.owner_id == owner))
            conn.execute(delete(ledger).where(ledger.c.owner_id == owner))
            conn.execute(update(wallets).where(wallets.c.owner_id == owner).values(balance=5000000, version=1))
            conn.execute(update(invoices).where(invoices.c.owner_id == owner).values(paid=False, version=1))
            if owner == "owner_demo":
                for amount, category, description in [
                    (450000, "Ăn uống", "Ăn uống trong tháng"),
                    (180000, "Di chuyển", "Di chuyển trong tháng"),
                    (320000, "Hóa đơn", "Hóa đơn kỳ trước"),
                ]:
                    conn.execute(insert(ledger).values(
                        id=uid("txn"), owner_id="owner_demo", amount=amount,
                        category=category, description=description, created_at=now()))
            self.audit(conn, owner, "wallet_reset", owner, {"balance": 5000000, "verdict": "OK"})

    @staticmethod
    def audit(conn, owner: str, kind: str, entity: str, details: dict):
        conn.execute(insert(audit_events).values(id=uid("evt"), owner_id=owner, kind=kind,
            entity_id=entity, details_json=json.dumps(details, ensure_ascii=False), created_at=now()))
