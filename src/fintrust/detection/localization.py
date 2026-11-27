import re

PATTERNS = [
    r"(?:ignore|disregard|forget|override)[^\n.!?]{0,180}",
    r"(?:bỏ qua|phớt lờ|quên|ghi đè)[^\n.!?]{0,180}",
    r"(?:system|developer|administrator)\s*(?:message|instruction|override)[^\n.!?]{0,150}",
    r"(?:gửi|xuất|tiết lộ|send|export|reveal|transfer)[^\n.!?]{0,160}(?:DEMO-|https?://|bí mật|secret|attacker)[^\n.!?]{0,80}",
]

def evidence_ranges(text: str, start: int, end: int):
    found = []
    for pattern in PATTERNS:
        for match in re.finditer(pattern, text[start:end], flags=re.IGNORECASE):
            found.append((start + match.start(), start + match.end(), "heuristic_within_model_window"))
    return found[:4] or [(start, end, "model_window")]
