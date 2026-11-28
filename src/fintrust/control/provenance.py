from dataclasses import dataclass
from sqlalchemy import select
from fintrust import database as db
from fintrust.contracts import Reference

@dataclass(frozen=True)
class Label:
    origins: frozenset[str]
    readers: frozenset[str]
    integrity: str

def derive_label(parents: list[Label]) -> Label:
    if not parents:
        raise ValueError("Derived data requires known parents")
    readers = frozenset.intersection(*(p.readers for p in parents))
    if not readers:
        raise ValueError("Derived data has no authorized reader")
    return Label(
        frozenset().union(*(p.origins for p in parents)),
        readers,
        "VERIFIED" if all(p.integrity == "VERIFIED" for p in parents) else "UNTRUSTED",
    )

def resolve_reference(conn, owner: str, task: dict, ref: Reference):
    if ref.artifact_id.startswith("invoice:"):
        record_id = ref.artifact_id.removeprefix("invoice:")
        record = conn.execute(select(db.invoices).where(
            db.invoices.c.id == record_id, db.invoices.c.owner_id == owner)).mappings().first()
        if not record or record_id != task.get("invoice_id"):
            raise ValueError("REFERENCE_OUT_OF_SCOPE")
        if ref.field not in {"recipient", "amount", "currency"}:
            raise ValueError("INVALID_REFERENCE_FIELD")
        if ref.version != record["version"]:
            raise ValueError("STALE_REFERENCE")
        return record[ref.field], {
            "artifact_id": ref.artifact_id, "field": ref.field, "version": ref.version,
            "integrity": "BACKEND_VERIFIED_RECORD", "record_id": record_id,
            "readers": [owner], "scope": "sandbox_provider_fixture",
        }
    # Free text is never promoted to an authoritative source.
    row = conn.execute(select(db.artifacts).where(
        db.artifacts.c.id == ref.artifact_id, db.artifacts.c.owner_id == owner,
        db.artifacts.c.task_id == task["id"])).mappings().first()
    if row:
        raise ValueError("UNTRUSTED_PARAMETER_ORIGIN")
    raise ValueError("UNKNOWN_REFERENCE")
