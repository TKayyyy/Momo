import secrets
from sqlalchemy import select, insert
from fintrust import database as db
from fintrust.contracts import ToolCall, Decision
from fintrust.control.engine import action_digest

class ControlError(Exception):
    def __init__(self, code: str, status: int = 409):
        self.code, self.status = code, status
        super().__init__(code)

def owned_action(conn, owner: str, action_id: str):
    action = conn.execute(select(db.actions).where(
        db.actions.c.id == action_id, db.actions.c.owner_id == owner)).mappings().first()
    if not action:
        raise ControlError("ACTION_NOT_FOUND", 404)
    task = conn.execute(select(db.tasks).where(db.tasks.c.id == action["task_id"])).mappings().one()
    return action, task

def grant_approval(store, authorizer, owner: str, action_id: str, seen_digest: str, ttl: int):
    with store.transaction() as conn:
        action, task = owned_action(conn, owner, action_id)
        call = ToolCall.model_validate_json(action["call_json"])
        fresh = authorizer.evaluate(conn, owner, dict(task), call)
        expected = action_digest(owner, task["id"], call, authorizer.policy.revision)
        if not secrets.compare_digest(expected, seen_digest) or not secrets.compare_digest(expected, action["digest"]):
            raise ControlError("ACTION_CHANGED")
        if fresh.decision != Decision.REVIEW or call.tool != "request_payment":
            raise ControlError("ACTION_NOT_ELIGIBLE_FOR_APPROVAL", 403)
        approval_id = db.uid("approval")
        expiry = db.now() + ttl
        conn.execute(insert(db.approvals).values(id=approval_id, action_id=action_id, owner_id=owner,
            digest=expected, expires_at=expiry))
        store.audit(conn, owner, "APPROVAL", action_id, {"approval_id": approval_id, "expires_at": expiry})
        return {"approval_id": approval_id, "expires_at": expiry, "action_digest": expected}
