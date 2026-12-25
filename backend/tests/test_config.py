import pytest

from app.core.config import DEFAULT_CORS_ORIGINS, get_cors_origins


@pytest.mark.parametrize("value", [None, "", " , "])
def test_sem_valor_usa_as_origens_padrao(monkeypatch, value):
    if value is None:
        monkeypatch.delenv("CORS_ORIGINS", raising=False)
    else:
        monkeypatch.setenv("CORS_ORIGINS", value)
    assert get_cors_origins() == DEFAULT_CORS_ORIGINS


def test_le_origens_separadas_por_virgula(monkeypatch):
    monkeypatch.setenv("CORS_ORIGINS", "https://a.com, https://b.com/")
    assert get_cors_origins() == ["https://a.com", "https://b.com"]
