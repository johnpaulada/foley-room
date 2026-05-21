import pytest
import foley.inference as inf


@pytest.fixture(autouse=True)
def reset_inference():
    inf.reset()
    yield
    inf.reset()
