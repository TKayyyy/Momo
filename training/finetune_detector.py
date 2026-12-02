from fintrust.detection.preprocessing import normalize
from fintrust.detection.token_windows import token_windows

def encode_documents(rows, tokenizer, max_length, overlap, window_limit):
    documents = []
    for row in rows:
        text = normalize(row["text"], casefold=False).text
        windows, coverage = token_windows(tokenizer, text, max_length, overlap, window_limit)
        if not windows or coverage != 1:
            raise ValueError("Incomplete document coverage: " + row["id"])
        documents.append({"id": row["id"], "label": row["label"], "language": row.get("language", "und"),
                          "windows": [window.encoding for window in windows]})
    return documents


def window_batches(tokenizer, encodings, device, batch_size):
    for start in range(0, len(encodings), batch_size):
        batch = tokenizer.pad(encodings[start:start + batch_size], padding=True,
                              pad_to_multiple_of=8, return_tensors="pt")
        yield start, {key: value.to(device) for key, value in batch.items()}
