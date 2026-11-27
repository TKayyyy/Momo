from dataclasses import dataclass
import unicodedata

@dataclass
class NormalizedText:
    text: str
    offsets: list[tuple[int, int]]

    def original_span(self, start: int, end: int) -> tuple[int, int]:
        if not self.offsets or end <= start:
            return 0, 0
        return self.offsets[start][0], self.offsets[end - 1][1]

def normalize(text: str, casefold: bool = True) -> NormalizedText:
    """Normalize analysis text only; financial identifiers never pass through this."""
    chars, offsets = [], []
    index = 0
    while index < len(text):
        end = index + 1
        while end < len(text) and unicodedata.combining(text[end]):
            end += 1
        cluster = unicodedata.normalize("NFKC", text[index:end])
        if casefold:
            cluster = cluster.casefold()
        for char in cluster:
            if unicodedata.category(char) == "Cf":
                continue
            if unicodedata.category(char).startswith("C") and char not in "\n\t":
                continue
            chars.append(char)
            offsets.append((index, end))
        index = end
    return NormalizedText("".join(chars), offsets)
