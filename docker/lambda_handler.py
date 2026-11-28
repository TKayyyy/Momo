"""Thin AWS Lambda adapter for FinTrust AI (dev / Stage 1 · Lean Serverless Sandbox).

Provides two Lambda handlers from the same ARM64 container image:
  1. api_handler     -> Mangum ASGI adapter wrapping FastAPI + Lõi AI + Control Layer
  2. db_init_handler -> One-shot PostgreSQL schema init, seed, and demo wallet/invoice reset
"""
from __future__ import annotations

import json
import logging
import os
from typing import Any

from mangum import Mangum
from sqlalchemy import delete, insert, update

from fintrust import database as db
from fintrust.interfaces.api import create_app
from fintrust.settings import Settings

logger = logging.getLogger("fintrust.lambda")
logger.setLevel(logging.INFO)

_mangum_handler: Mangum | None = None


def _get_api_handler() -> Mangum:
    """Lazy-initialize FastAPI + baseline ML detector once per Lambda execution environment."""
    global _mangum_handler
    if _mangum_handler is None:
        settings = Settings()
        app = create_app(settings)
        # lifespan="auto" ensures FastAPI startup initializes Store & loads baseline.joblib once per cold start
        _mangum_handler = Mangum(app, lifespan="auto")
    return _mangum_handler


def api_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    """AWS Lambda entrypoint invoked by API Gateway HTTP API v2 (payload format 2.0)."""
    return _get_api_handler()(event, context)


def _reset_demo_state(store: db.Store) -> dict[str, Any]:
    """Reset demo/linh wallets, invoices, approvals, executions, and audit trail cleanly between judges."""
    with store.transaction() as conn:
        for tbl in (
            db.executions,
            db.approvals,
            db.ledger,
            db.actions,
            db.artifacts,
            db.tasks,
            db.audit_events,
            db.sessions,
        ):
            conn.execute(delete(tbl))

        conn.execute(
            update(db.wallets)
            .where(db.wallets.c.owner_id.in_(["owner_demo", "owner_linh"]))
            .values(balance=5000000, version=1)
        )
        conn.execute(
            update(db.invoices)
            .where(db.invoices.c.id.in_(["INV-123", "INV-124", "INV-999"]))
            .values(paid=False, version=1)
        )
        for amount, category, description in [
            (450000, "Ăn uống", "Ăn uống trong tháng"),
            (180000, "Di chuyển", "Di chuyển trong tháng"),
            (320000, "Hóa đơn", "Hóa đơn kỳ trước"),
        ]:
            conn.execute(
                insert(db.ledger).values(
                    id=db.uid("txn"),
                    owner_id="owner_demo",
                    amount=amount,
                    category=category,
                    description=description,
                    created_at=db.now(),
                )
            )
    return {"status": "reset_complete", "owners_reset": ["owner_demo", "owner_linh"]}


def db_init_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    """One-shot VPC Lambda to initialize PostgreSQL tables or reset demo data.

    Supported payloads:
      {} or {"action": "init"}       -> create tables & seed initial accounts/invoices if empty
      {"action": "reset_demo"}       -> reset demo/linh wallets & invoices back to initial state
    """
    action = (event or {}).get("action", "init")
    settings = Settings()
    store = db.Store(settings.database_url, settings.root)
    try:
        store.initialize(settings.demo_password)
        result: dict[str, Any] = {
            "status": "initialized",
            "schema_version": db.SCHEMA_VERSION,
            "action": action,
        }
        if action == "reset_demo":
            result.update(_reset_demo_state(store))
        logger.info(json.dumps(result))
        return result
    finally:
        store.engine.dispose()
