from dataclasses import dataclass

@dataclass(frozen=True)
class Window:
    start: int
    end: int
    text: str

def windows(text: str, size: int = 1200, overlap: int = 300, limit: int = 64):
    if size <= overlap or overlap < 0:
        raise ValueError("Invalid window configuration")
    result, start = [], 0
    while start < len(text) and len(result) < limit:
        end = min(len(text), start + size)
        result.append(Window(start, end, text[start:end]))
        if end == len(text):
            break
        start = end - overlap
    coverage = result[-1].end / len(text) if text and result else 1.0
    return result, coverage
