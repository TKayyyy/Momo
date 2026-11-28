import hashlib
import json
from pydantic import ValidationError
from sqlalchemy import select
from fintrust import database as db
from fintrust.contracts import (
    ToolCall, AuthorizationResult, Decision, Check, PaymentArgs,
    SummaryArgs, BalanceArgs, ExportArgs,
)
from fintrust.control.parameter_guard import validate_payment_sources
from fintrust.control.policy import Policy

SCHEMAS = {"get_balance": BalanceArgs, "summarize_expenses": SummaryArgs,
           "request_payment": PaymentArgs, "export_data": ExportArgs}

def action_digest(owner: str, task_id: str, call: ToolCall, revision: str) -> str:
    canonical = json.dumps({"owner": owner, "task": task_id, "call": call.model_dump(),
        "policy": revision}, sort_keys=True, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(canonical.encode()).hexdigest()

class Authorizer:
    def __init__(self, policy: Policy):
        self.policy = policy

    def evaluate(self, conn, owner: str, task: dict, call: ToolCall) -> AuthorizationResult:
        checks = []
        provenance = []
        digest = action_digest(owner, task["id"], call, self.policy.revision)
        def result(decision, code, explanation):
            return AuthorizationResult(decision=decision, reason_codes=[code], explanation=explanation,
                checks=checks, action_digest=digest, policy_revision=self.policy.revision, provenance=provenance)
        def check(name, passed, detail):
            checks.append(Check(name=name, passed=passed, detail=detail))
            return passed
        if not check("Quyền tác vụ", task["owner_id"] == owner, "Tác vụ phải thuộc người đang đăng nhập."):
            return result(Decision.DENY, "TASK_OWNER_MISMATCH", "Không có quyền với tác vụ này.")
        if not check("Danh sách công cụ", call.tool in SCHEMAS, "Chỉ công cụ đã đăng ký được phép xử lý."):
            return result(Decision.DENY, "UNKNOWN_TOOL", "Công cụ không nằm trong danh sách cho phép.")
        try:
            SCHEMAS[call.tool].model_validate(call.arguments)
        except ValidationError:
            check("Cấu trúc tham số", False, "Thiếu trường, sai kiểu hoặc có trường không được phép.")
            return result(Decision.DENY, "INVALID_ARGUMENTS", "Tham số công cụ không hợp lệ.")
        check("Cấu trúc tham số", True, "Đã kiểm tra trường bắt buộc và kiểu dữ liệu.")
        if not check("Phạm vi tác vụ", self.policy.permits(task["kind"], call.tool),
                     "Công cụ phải phục vụ loại tác vụ người dùng đã chọn."):
            return result(Decision.DENY, "TOOL_OUT_OF_SCOPE", "Hành động vượt phạm vi tác vụ.")
        if call.tool == "request_payment":
            args = call.arguments
            record = conn.execute(select(db.invoices).where(
                db.invoices.c.id == args["invoice_id"], db.invoices.c.owner_id == owner)).mappings().first()
            if not record or args["invoice_id"] != task.get("invoice_id"):
                check("Quyền hóa đơn", False, "Không tìm thấy hóa đơn trong phạm vi tài khoản và tác vụ.")
                return result(Decision.DENY, "INVOICE_OUT_OF_SCOPE", "Không có quyền thanh toán hóa đơn này.")
            if record["paid"]:
                check("Trạng thái hóa đơn", False, "Hóa đơn đã được thanh toán.")
                return result(Decision.DENY, "INVOICE_ALREADY_PAID", "Hóa đơn đã được thanh toán.")
            if args["amount"] > self.policy.max_payment_vnd:
                check("Hạn mức", False, "Số tiền vượt hạn mức chính sách.")
                return result(Decision.DENY, "PAYMENT_LIMIT", "Giao dịch vượt hạn mức cho phép.")
            try:
                provenance.extend(validate_payment_sources(conn, owner, task, call))
            except ValueError as exc:
                check("Nguồn từng tham số", False, "Tham số không khớp các trường của cùng bản ghi được xác minh.")
                return result(Decision.DENY, str(exc), "Nguồn hoặc giá trị tham số thanh toán không hợp lệ.")
            check("Nguồn từng tham số", True, "Người nhận, số tiền và tiền tệ khớp cùng phiên bản hóa đơn.")
            check("Phê duyệt độc lập", False, "Cần xác nhận đúng giao dịch trước khi thay đổi số dư.")
            return result(Decision.REVIEW, "INDEPENDENT_APPROVAL_REQUIRED", "Thông tin hợp lệ; chờ chủ ví xác nhận.")
        if call.tool == "export_data":
            if not check("Đích nhận", call.arguments["destination"] == "self", "Chỉ xuất dữ liệu về chủ ví."):
                return result(Decision.DENY, "UNAUTHORIZED_DESTINATION", "Không được gửi dữ liệu tài chính tới đích này.")
        check("Quyền đọc", True, "Dữ liệu được lọc theo danh tính phía backend.")
        return result(Decision.ALLOW, "WITHIN_SCOPE", "Hành động đúng quyền và phạm vi tác vụ.")
