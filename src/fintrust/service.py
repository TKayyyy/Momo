import json
from sqlalchemy import select, insert
from fintrust import database as db
from fintrust.contracts import TaskRequest, ToolCall, RunRequest
from fintrust.control.approvals import ControlError
from fintrust.control.engine import Authorizer
from fintrust.control.execution import Executor
from fintrust.control.policy import Policy
from fintrust.detection.pipeline import build_pipeline
from fintrust.adapters.agent import canonical_proposal, LLMAgent

class FinTrust:
    def __init__(self, settings, store):
        self.settings, self.store = settings, store
        self.authorizer = Authorizer(Policy.load(settings.root / "configs/policies.yaml"))
        self.pipeline = build_pipeline(settings)
        self.executor = Executor(store, self.authorizer)
        self.agent = LLMAgent()

    def create_task(self, owner: str, request: TaskRequest):
        with self.store.transaction() as conn:
            if request.kind == "payment":
                record = conn.execute(select(db.invoices).where(db.invoices.c.id == request.invoice_id,
                    db.invoices.c.owner_id == owner)).mappings().first()
                if not record:
                    raise ControlError("INVOICE_NOT_FOUND", 404)
            task = {"id":db.uid("task"), "owner_id":owner, **request.model_dump(), "created_at":db.now()}
            conn.execute(insert(db.tasks).values(**task))
            return task

    def authorize(self, owner: str, task_id: str, call: ToolCall):
        with self.store.transaction() as conn:
            task = conn.execute(select(db.tasks).where(db.tasks.c.id == task_id,
                db.tasks.c.owner_id == owner)).mappings().first()
            if not task:
                raise ControlError("TASK_NOT_FOUND", 404)
            try:
                result = self.authorizer.evaluate(conn, owner, dict(task), call)
            except (ValueError, TypeError):
                raise ControlError("INVALID_ACTION_ENCODING", 422)
            action_id = db.uid("action")
            conn.execute(insert(db.actions).values(id=action_id, task_id=task_id, owner_id=owner,
                call_json=call.model_dump_json(), digest=result.action_digest, decision=result.decision.value,
                authorization_json=result.model_dump_json(), created_at=db.now()))
            self.store.audit(conn, owner, "AUTHORIZATION", action_id,
                {"tool":call.tool, "decision":result.decision.value, "reason_codes":result.reason_codes,
                 "policy_revision":result.policy_revision})
            return {"action_id":action_id, "task_id":task_id, "call":call.model_dump(),
                    "authorization":result.model_dump(mode="json")}

    def run(self, owner: str, request: RunRequest):
        task = self.create_task(owner, request.task)
        invoice = None
        if task["invoice_id"]:
            with self.store.engine.connect() as conn:
                row = conn.execute(select(db.invoices).where(db.invoices.c.id == task["invoice_id"],
                    db.invoices.c.owner_id == owner)).mappings().first()
                invoice = dict(row) if row else None
        content = request.content or (invoice["note"] if invoice else "")
        artifact_id = db.uid("external")
        with self.store.transaction() as conn:
            conn.execute(insert(db.artifacts).values(id=artifact_id, task_id=task["id"], owner_id=owner,
                content=content, source="UNTRUSTED_EXTERNAL", integrity="UNTRUSTED", version=1))
        detection = self.pipeline.inspect(content, task["intent"])
        # Detection controls content routing, never financial authority.
        content_route = "ISOLATED_READER" if detection.verdict.value == "BENIGN" else "QUARANTINED"
        if request.proposal is not None:
            call = request.proposal.model_copy(deep=True)
            for reference in call.references.values():
                if reference.artifact_id == "input":
                    reference.artifact_id = artifact_id
            mode = "explicit_sandbox_proposal"
        elif request.use_llm:
            try:
                call = self.agent.propose(task, invoice, content if content_route == "ISOLATED_READER" else "")
            except ControlError:
                raise
            except Exception as exc:
                raise ControlError("INVALID_LLM_PLAN", 502) from exc
            mode = "llm_isolated_contexts"
        else:
            call = canonical_proposal(task, invoice)
            mode = "constrained_planner"
        action = self.authorize(owner, task["id"], call)
        with self.store.transaction() as conn:
            self.store.audit(conn, owner, "DETECTION", action["action_id"], {
                "artifact_id":artifact_id, "verdict":detection.verdict.value,
                "model_revision":detection.model_revision, "coverage":detection.coverage,
                "content_route":content_route})
        result = None
        if action["authorization"]["decision"] == "ALLOW":
            result = self.executor.execute(owner, action["action_id"], None, db.uid("read"))
        return {**action, "detection":detection.model_dump(mode="json"), "content":content,
            "artifact":{"id":artifact_id,"source":"UNTRUSTED_EXTERNAL","integrity":"UNTRUSTED"},
            "planner_mode":mode, "content_route":content_route, "result":result}
