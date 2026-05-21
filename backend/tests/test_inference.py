import foley.inference as inf


def test_model_not_ready_initially():
    inf.reset()
    assert inf.model_ready() is False


def test_select_device_prefers_mps(monkeypatch):
    fake_torch = type("T", (), {})()
    fake_torch.backends = type("B", (), {})()
    fake_torch.backends.mps = type("M", (), {"is_available": staticmethod(lambda: True)})()
    fake_torch.cuda = type("C", (), {"is_available": staticmethod(lambda: False)})()
    monkeypatch.setattr(inf, "_import_torch", lambda: fake_torch)
    assert inf.select_device() == "mps"


def test_select_device_falls_back_to_cpu(monkeypatch):
    fake_torch = type("T", (), {})()
    fake_torch.backends = type("B", (), {})()
    fake_torch.backends.mps = type("M", (), {"is_available": staticmethod(lambda: False)})()
    fake_torch.cuda = type("C", (), {"is_available": staticmethod(lambda: False)})()
    monkeypatch.setattr(inf, "_import_torch", lambda: fake_torch)
    assert inf.select_device() == "cpu"
