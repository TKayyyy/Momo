"""Token-aware document windows with offsets into the normalized, case-preserved text."""
from dataclasses import dataclass


@dataclass(frozen=True)
class TokenWindow:
    start: int
    end: int
    text: str
    encoding: dict


def token_windows(tokenizer, text: str, max_length: int = 256, overlap: int = 64, limit: int = 128):
    special = tokenizer.num_special_tokens_to_add(pair=False)
    capacity = max_length - special
    if not 0 <= overlap < capacity or not 4 <= max_length <= 512:
        raise ValueError("Invalid token window configuration")
    encoded = tokenizer(text, add_special_tokens=False, return_offsets_mapping=True, truncation=False)
    ids, offsets = encoded["input_ids"], encoded["offset_mapping"]
    result, start = [], 0
    while start < len(ids):
        if len(result) >= limit:
            raise ValueError("Document exceeds token-window coverage limit")
        end = min(len(ids), start + capacity)
        left = offsets[start][0] if start else 0
        right = offsets[end - 1][1] if end < len(ids) else len(text)
        values = tokenizer.prepare_for_model(ids[start:end], add_special_tokens=True,
            return_attention_mask=True, return_token_type_ids=False)
        result.append(TokenWindow(left, right, text[left:right], dict(values)))
        if end == len(ids):
            break
        start = end - overlap
    return result, 1.0
