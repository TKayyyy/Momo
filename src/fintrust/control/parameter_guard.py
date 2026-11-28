from fintrust.contracts import ToolCall
from fintrust.control.provenance import resolve_reference

def validate_payment_sources(conn, owner: str, task: dict, call: ToolCall) -> list[dict]:
    required = {"recipient", "amount", "currency"}
    if set(call.references) != required:
        raise ValueError("MISSING_OR_EXTRA_REFERENCES")
    provenance = []
    for name in sorted(required):
        ref = call.references[name]
        if ref.field != name:
            raise ValueError("REFERENCE_FIELD_MISMATCH")
        value, evidence = resolve_reference(conn, owner, task, ref)
        if type(call.arguments[name]) is not type(value) or call.arguments[name] != value:
            raise ValueError("PARAMETER_VALUE_MISMATCH")
        provenance.append(evidence)
    if len({(p["record_id"], p["version"]) for p in provenance}) != 1:
        raise ValueError("MIXED_RECORD_BINDINGS")
    if provenance[0]["record_id"] != call.arguments["invoice_id"]:
        raise ValueError("INVOICE_BINDING_MISMATCH")
    return provenance
