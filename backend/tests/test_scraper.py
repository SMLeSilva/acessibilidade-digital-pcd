import asyncio
import sys

import pytest

from app.utils import scraper


@pytest.mark.skipif(sys.platform != "win32", reason="o problema só existe no Windows")
@pytest.mark.parametrize("loop_name", ["SelectorEventLoop", "ProactorEventLoop"])
def test_playwright_sempre_roda_em_loop_que_abre_subprocessos(monkeypatch, loop_name):
    async def fake_fetch(url):
        return type(asyncio.get_running_loop()).__name__

    monkeypatch.setattr(scraper, "_fetch", fake_fetch)
    loop = getattr(asyncio, loop_name)()
    try:
        assert loop.run_until_complete(scraper.fetch_and_parse("https://exemplo.com")) == "ProactorEventLoop"
    finally:
        loop.close()
