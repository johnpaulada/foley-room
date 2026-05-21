import os
from pathlib import Path


def library_dir() -> Path:
    """Directory where generated clips and the metadata index live."""
    return Path(os.environ.get("FOLEY_LIBRARY_DIR", "library"))
