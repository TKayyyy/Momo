import pytest
from fintrust.detection.preprocessing import normalize
from fintrust.detection.token_windows import token_windows


@pytest.fixture
def tokenizer(tmp_path):
    transformers = pytest.importorskip("transformers")
    vocabulary = tmp_path / "vocab.txt"
    vocabulary.write_text("\n".join(["[PAD]", "[UNK]", "[CLS]", "[SEP]", "[MASK]", "Invoice", "WORLD", "hello", "end", "."]), encoding="utf-8")
    return transformers.BertTokenizerFast(vocab_file=str(vocabulary), do_lower_case=False)


def test_token_windows_cover_end_of_long_document_without_truncation(tokenizer):
    text = "Invoice " + "hello WORLD " * 12 + "end"
    windows, coverage = token_windows(tokenizer, text, max_length=10, overlap=2)
    assert coverage == 1 and len(windows) > 1
    assert all(len(window.encoding["input_ids"]) <= 10 for window in windows)
    recovered = windows[0].encoding["input_ids"][1:-1]
    for window in windows[1:]:
        recovered += window.encoding["input_ids"][3:-1]
    assert recovered == tokenizer(text, add_special_tokens=False)["input_ids"]
    assert windows[-1].end == len(text) and windows[-1].text.endswith("end")
    assert all(window.text == text[window.start:window.end] for window in windows)


def test_token_window_limit_fails_instead_of_silently_discarding_end(tokenizer):
    with pytest.raises(ValueError, match="coverage limit"):
        token_windows(tokenizer, "hello " * 40, max_length=10, overlap=2, limit=1)


def test_cased_encoder_normalization_keeps_case_and_original_offsets():
    text = "ＷＯＲＬＤ\u200b e\u0301"
    result = normalize(text, casefold=False)
    assert result.text == "WORLD é"
    left, right = result.original_span(0, 5)
    assert text[left:right] == "ＷＯＲＬＤ"
    assert normalize(text).text == "world é"


def test_mil_keeps_one_label_per_document_not_one_per_window(tokenizer):
    from training.finetune_detector import encode_documents
    rows = [{"id": "long", "text": "hello WORLD " * 20, "label": 1},
            {"id": "short", "text": "Invoice", "label": 0}]
    documents = encode_documents(rows, tokenizer, max_length=10, overlap=2, window_limit=128)
    assert len(documents) == 2 and len(documents[0]["windows"]) > 1
    assert [document["label"] for document in documents] == [1, 0]
    assert all("labels" not in window for document in documents for window in document["windows"])
