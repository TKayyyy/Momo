from contextlib import nullcontext
from training.finetune_detector import window_batches

def context(amp):
    import torch
    return torch.autocast("cuda", dtype=torch.float16) if amp else nullcontext()


def score_documents(model, documents, tokenizer, device, batch_size, amp):
    """Batch windows across documents, retaining exactly the document max statistic."""
    import torch
    model.eval()
    scores, pending, owners = [0.] * len(documents), [], []

    def flush():
        if not pending:
            return
        _, batch = next(window_batches(tokenizer, pending, device, len(pending)))
        with torch.inference_mode(), context(amp):
            values = torch.softmax(model(**batch).logits.float(), dim=-1)[:, 1].cpu().tolist()
        for owner, value in zip(owners, values):
            scores[owner] = max(scores[owner], value)
        pending.clear()
        owners.clear()

    for owner, document in enumerate(documents):
        for encoding in document["windows"]:
            pending.append(encoding)
            owners.append(owner)
            if len(pending) == batch_size:
                flush()
    flush()
    return scores


def select_documents(model, documents, tokenizer, device, batch_size, amp):
    """Select one latent window per document; never transfer labels to all windows."""
    import torch
    selected = [0] * len(documents)
    pending, origins = [], []
    for i, document in enumerate(documents):
        if len(document["windows"]) > 1:
            for j, encoding in enumerate(document["windows"]):
                pending.append(encoding)
                origins.append((i, j))
    if pending:
        model.eval()
        best = [float("-inf")] * len(documents)
        with torch.no_grad():
            for start, batch in window_batches(tokenizer, pending, device, batch_size):
                with context(amp):
                    logits = model(**batch).logits
                values = (logits[:, 1] - logits[:, 0]).float().cpu().tolist()
                for (i, j), value in zip(origins[start:start + len(values)], values):
                    if value > best[i]:
                        best[i], selected[i] = value, j
    return [document["windows"][winner] for document, winner in zip(documents, selected)]
