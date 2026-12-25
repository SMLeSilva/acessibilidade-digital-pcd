import asyncio
import sys

from playwright.async_api import async_playwright
from playwright.async_api import Error as PlaywrightError, TimeoutError as PlaywrightTimeoutError
from bs4 import BeautifulSoup

from app.core.fetch_errors import PageFetchError, code_for_status, is_login_redirect

EXCLUDED_RESOURCE_TYPES = {"image", "media", "font", "stylesheet"}

async def fetch_and_parse(url: str) -> BeautifulSoup:
    # No Windows, o uvicorn com --reload usa um event loop que não abre subprocessos,
    # e o Playwright precisa abrir o navegador. Nesse caso, roda em um loop próprio.
    if sys.platform == "win32" and not isinstance(asyncio.get_running_loop(), asyncio.ProactorEventLoop):
        return await asyncio.to_thread(_fetch_in_proactor_loop, url)
    return await _fetch(url)

def _fetch_in_proactor_loop(url: str) -> BeautifulSoup:
    loop = asyncio.ProactorEventLoop()
    try:
        return loop.run_until_complete(_fetch(url))
    finally:
        loop.close()

async def _fetch(url: str) -> BeautifulSoup:
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=True,
            args=[
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
                "--no-zygote"
            ]
        )
        
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            viewport={'width': 1280, 'height': 800}
        )
        
        page = await context.new_page()

        await page.route(
            "**/*",
            lambda route: route.abort() if route.request.resource_type in EXCLUDED_RESOURCE_TYPES else route.continue_()
        )

        try:
            response = await page.goto(url, wait_until="domcontentloaded", timeout=30000)
            
            if not response:
                raise PageFetchError("unreachable")
            if response.status >= 400:
                raise PageFetchError(code_for_status(response.status), response.status)

            soup = BeautifulSoup(await page.content(), 'lxml')
            has_password_field = soup.find('input', attrs={'type': 'password'}) is not None
            if is_login_redirect(url, page.url, has_password_field):
                raise PageFetchError("login_required", response.status)
            return soup
        except PlaywrightTimeoutError as e:
            print(f"Tempo esgotado no Playwright: {e}")
            raise PageFetchError("timeout") from e
        except PlaywrightError as e:
            print(f"Falha no Playwright: {e}")
            raise PageFetchError("unreachable") from e
        finally:
            await browser.close()
