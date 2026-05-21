from __future__ import annotations

import os
from pathlib import Path

_model = None  # loaded lazily on first generate


def _import_torch():
    import torch  # imported lazily so unit tests need not install it

    return torch


def select_device() -> str:
    torch = _import_torch()
    if torch.backends.mps.is_available():
        return "mps"
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"


def model_ready() -> bool:
    return _model is not None


def reset() -> None:
    """Clear loaded model state (used by tests)."""
    global _model
    _model = None
