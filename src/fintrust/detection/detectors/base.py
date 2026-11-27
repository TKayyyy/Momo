from typing import Protocol

class Detector(Protocol):
    name: str
    revision: str
    threshold: float
    window_size: int
    def scores(self, texts: list[str]) -> list[float]: ...
