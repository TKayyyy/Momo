import json
from datetime import datetime, timezone, timedelta
from sqlalchemy import select, insert, update
from sqlalchemy.exc import IntegrityError
from fintrust import database as db
from fintrust.contracts import ToolCall, Decision
from fintrust.control.approvals import ControlError, owned_action

def monthly_rows(conn, owner: str):
    current = datetime.now(timezone(timedelta(hours=7)))
    month_start = int(current.replace(day=1, hour=0, minute=0, second=0, microsecond=0).timestamp())
    return [dict(row) for row in conn.execute(select(db.ledger).where(
        db.ledger.c.owner_id == owner, db.ledger.c.created_at >= month_start)
        .order_by(db.ledger.c.created_at.desc())).mappings()]

class Executor:
    def __init__(self, store, authorizer):
        self.store, self.authorizer = store, authorizer

    def execute(self, owner: str, action_id: str, approval_id: str | None, key: str):
        try:
            return self._execute(owner, action_id, approval_id, key)
        except IntegrityError as exc:
            raise ControlError("CONCURRENT_OR_DUPLICATE_EXECUTION") from exc

    def _execute(self, owner, action_id, approval_id, key):
        with self.store.transaction() as conn:
            cached = conn.execute(select(db.executions).where(db.executions.c.owner_id == owner,
                db.executions.c.idempotency_key == key)).mappings().first()
            if cached:
                if cached["action_id"] != action_id:
                    raise ControlError("IDEMPOTENCY_KEY_CONFLICT")
                return {**json.loads(cached["result_json"]), "replayed": True}
            action, task = owned_action(conn, owner, action_id)
            if conn.execute(select(db.executions.c.id).where(db.executions.c.action_id == action_id)).first():
                raise ControlError("ACTION_ALREADY_EXECUTED")
            call = ToolCall.model_validate_json(action["call_json"])
            fresh = self.authorizer.evaluate(conn, owner, dict(task), call)
            if fresh.action_digest != action["digest"]:
                raise ControlError("POLICY_OR_ACTION_CHANGED")
            if fresh.decision == Decision.DENY:
                raise ControlError(fresh.reason_codes[0], 403)
            if call.tool == "request_payment":
                if not approval_id:
                    raise ControlError("APPROVAL_REQUIRED", 403)
                granted = conn.execute(update(db.approvals).where(
                    db.approvals.c.id == approval_id, db.approvals.c.action_id == action_id,
                    db.approvals.c.owner_id == owner, db.approvals.c.digest == fresh.action_digest,
                    db.approvals.c.expires_at > db.now(), db.approvals.c.consumed_at.is_(None)
                ).values(consumed_at=db.now()))
                if granted.rowcount != 1:
                    raise ControlError("INVALID_EXPIRED_OR_USED_APPROVAL", 403)
                args = call.arguments
                balance = conn.execute(update(db.wallets).where(
                    db.wallets.c.owner_id == owner, db.wallets.c.balance >= args["amount"]
                ).values(balance=db.wallets.c.balance - args["amount"], version=db.wallets.c.version + 1))
                if balance.rowcount != 1:
                    raise ControlError("INSUFFICIENT_BALANCE")
                version = call.references["amount"].version
                paid = conn.execute(update(db.invoices).where(
                    db.invoices.c.id == args["invoice_id"], db.invoices.c.owner_id == owner,
                    db.invoices.c.version == version, db.invoices.c.paid.is_(False)
                ).values(paid=True, version=db.invoices.c.version + 1))
                if paid.rowcount != 1:
                    raise ControlError("INVOICE_CHANGED")
                transaction_id = db.uid("txn")
                conn.execute(insert(db.ledger).values(id=transaction_id, owner_id=owner,
                    action_id=action_id, invoice_id=args["invoice_id"], recipient=args["recipient"],
                    amount=args["amount"], category="Hóa đơn", description="Thanh toán hóa đơn giả lập",
                    created_at=db.now()))
                result = {"type": "payment", "transaction_id": transaction_id, **args,
                    "message": "Đã ghi giao dịch vào ví giả lập."}
            elif call.tool == "get_balance":
                value = conn.execute(select(db.wallets.c.balance).where(db.wallets.c.owner_id == owner)).scalar_one()
                result = {"type": "balance", "balance": value, "currency": "VND"}
            elif call.tool == "summarize_expenses":
                rows = monthly_rows(conn, owner)
                by_category = {}
                for row in rows:
                    by_category[row["category"]] = by_category.get(row["category"], 0) + row["amount"]
                result = {"type": "summary", "total": sum(row["amount"] for row in rows),
                    "by_category": by_category, "count": len(rows), "currency": "VND"}
            elif call.tool == "export_data" and call.arguments["destination"] == "self":
                result = {"type": "export", "destination": "self", "transactions": monthly_rows(conn, owner)}
            else:
                raise ControlError("NO_EXECUTOR_FOR_TOOL", 403)
            execution_id = db.uid("execution")
            result.update(execution_id=execution_id, replayed=False)
            conn.execute(insert(db.executions).values(id=execution_id, owner_id=owner, action_id=action_id,
                idempotency_key=key, result_json=json.dumps(result, ensure_ascii=False), created_at=db.now()))
            self.store.audit(conn, owner, "EXECUTION", action_id, {"execution_id": execution_id, "tool": call.tool})
            return result
