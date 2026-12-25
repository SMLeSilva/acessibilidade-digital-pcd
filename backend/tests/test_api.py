from datetime import datetime, timedelta, timezone

import pytest
from bs4 import BeautifulSoup
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine, select
from sqlmodel.pool import StaticPool

from app.api import analyses
from app.core.fetch_errors import PageFetchError
from app.db.database import get_session
from app.db.models import SiteAnalysis
from main import app

URL = "https://exemplo.com"
CLEAN_HTML = (
    '<html lang="pt-BR"><head><title>Início</title></head>'
    '<body><a href="#main">Pular para o conteúdo</a></body></html>'
)


class FakeSite:
    """Substitui o Playwright: devolve o HTML definido no teste e conta os acessos."""

    def __init__(self):
        self.html = CLEAN_HTML
        self.visits = 0

    async def fetch(self, url):
        self.visits += 1
        if self.html is None:
            raise PageFetchError("blocked", 403)
        return BeautifulSoup(self.html, "lxml")


@pytest.fixture
def site(monkeypatch):
    fake = FakeSite()
    monkeypatch.setattr(analyses, "fetch_and_parse", fake.fetch)
    return fake


@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    SQLModel.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


@pytest.fixture
def client(site, session):
    app.dependency_overrides[get_session] = lambda: session
    yield TestClient(app)
    app.dependency_overrides.clear()


def analyze(client, **body):
    return client.post("/api/analyze/", json={"url": URL, **body})


def test_sem_force_a_segunda_analise_vem_do_cache(client, site):
    first = analyze(client).json()
    site.html = "<html></html>"
    second = analyze(client).json()

    assert site.visits == 1
    assert second["id"] == first["id"]
    assert second["issues"] == first["issues"] == []
    assert second["analyzed_at"] == first["analyzed_at"]


def test_resposta_mantem_os_campos_existentes(client):
    body = analyze(client).json()
    assert {"id", "url", "scores", "total_issues", "issues"} <= set(body)
    assert {"overall_score", "visual_score", "motor_score", "cognitive_score", "auditory_score"} <= set(body["scores"])


def test_force_reanalisa_e_atualiza_o_mesmo_registro(client, site, session):
    first = analyze(client).json()
    record = session.get(SiteAnalysis, first["id"])
    record.created_at -= timedelta(days=30)
    session.commit()

    site.html = "<html></html>"
    second = analyze(client, force=True).json()

    assert site.visits == 2
    assert second["id"] == first["id"]
    assert second["total_issues"] > 0
    assert second["scores"]["overall_score"] < first["scores"]["overall_score"]
    assert datetime.now(timezone.utc) - datetime.fromisoformat(second["analyzed_at"]) < timedelta(minutes=1)
    assert len(session.exec(select(SiteAnalysis)).all()) == 1
    assert analyze(client).json()["issues"] == second["issues"]


def test_le_registro_antigo_gravado_sem_fuso(client, session):
    analyze(client)
    session.connection().exec_driver_sql("UPDATE siteanalysis SET created_at = '2026-02-21 15:00:00.000000'")
    session.commit()
    assert analyze(client).json()["analyzed_at"] == "2026-02-21T15:00:00+00:00"


def test_force_em_url_nova_cria_o_registro(client):
    assert analyze(client, force=True).status_code == 200


def test_analises_simultaneas_da_mesma_url_nao_falham(client, site, session, monkeypatch):
    async def fetch_while_another_request_saves(url):
        if site.visits == 0:
            site.visits += 1
            assert analyze(client).status_code == 200
        return await site.fetch(url)

    monkeypatch.setattr(analyses, "fetch_and_parse", fetch_while_another_request_saves)
    assert analyze(client).status_code == 200
    assert len(session.exec(select(SiteAnalysis)).all()) == 1


def test_falha_na_reanalise_preserva_a_anterior(client, site):
    first = analyze(client).json()
    site.html = None
    assert analyze(client, force=True).status_code == 400
    assert analyze(client).json()["analyzed_at"] == first["analyzed_at"]


def test_falha_informa_o_motivo_sem_mudar_o_formato_anterior(client, site):
    site.html = None
    response = analyze(client)
    assert response.status_code == 400
    assert response.json() == {
        "detail": "Não foi possível acessar a URL informada. Verifique se o site está no ar ou se a URL é válida.",
        "code": "blocked",
        "site_status": 403,
    }


def test_recomendacoes_agrupadas_e_ordenadas_por_impacto(client, site):
    site.html = '<html lang="pt"><head><title>x</title></head><body><button></button><button></button></body></html>'
    analysis = analyze(client).json()
    body = client.get(f"/api/recommendations/{analysis['id']}").json()

    assert [(r["rule"], r["occurrences"]) for r in body["recommendations"]] == [
        ("button_without_accessible_name", 2),
        ("missing_skip_link", 1),
    ]


def test_recomendacoes_sem_problemas(client):
    analysis = analyze(client).json()
    body = client.get(f"/api/recommendations/{analysis['id']}").json()
    assert body["total_recommendations"] == 0
    assert body["recommendations"] == []


def test_recomendacoes_de_analise_inexistente(client):
    assert client.get("/api/recommendations/999").status_code == 404
