import pytest
from training.language_balance import language_label_weights


def make_rows():
    counts = {("vi",0):50,("vi",1):10,("en",0):30,("en",1):10}
    return [{"id":str(index),"language":language,"label":label}
            for (language,label),count in counts.items() for index in range(count)]


def test_balancing_sets_language_and_class_mass_from_train_counts():
    rows=make_rows()
    weights, report=language_label_weights(rows,.6,cap=100)
    assert len(weights)==len(rows) and sum(weights)==pytest.approx(len(rows))
    cells=report["cells"]
    assert cells["vi:0"]["effective_mass"]==pytest.approx(.3)
    assert cells["vi:1"]["effective_mass"]==pytest.approx(.3)
    assert cells["en:0"]["effective_mass"]==pytest.approx(.2)
    assert cells["en:1"]["effective_mass"]==pytest.approx(.2)
    assert report["resampled"] is False and report["labels_changed"] is False


def test_weight_cap_limits_rare_cells_before_global_normalization():
    rows=make_rows()+[{"language":"und","label":label} for label in [0,1]]
    weights, report=language_label_weights(rows,.6,cap=2)
    assert sum(weights)==pytest.approx(len(rows))
    assert weights[-1]==pytest.approx(weights[-2])
    assert max(weights)/min(weights) < 10


def test_missing_language_class_fails_instead_of_silently_skipping_it():
    with pytest.raises(ValueError,match="both classes"):
        language_label_weights([{"language":"vi","label":0},{"language":"en","label":1}])
