import re
from typing import Optional
from urllib.parse import urlsplit

# Palavras inteiras, para "sso" não casar com "acesso" nem "auth" com "author"
LOGIN_PATTERN = re.compile(r"(?<![a-z])(login|logon|sign[-_]?in|entrar|o?auth|sso)(?![a-z])")

class PageFetchError(Exception):
    """Falha ao abrir a página. O code permite ao frontend explicar o motivo."""

    def __init__(self, code: str, site_status: Optional[int] = None):
        super().__init__(code)
        self.code = code
        self.site_status = site_status

def code_for_status(status: int) -> str:
    if status == 401: return "login_required"
    if status in (403, 429): return "blocked"
    if status in (404, 410): return "not_found"
    return "site_error"

def is_login_redirect(requested_url: str, final_url: str, has_password_field: bool) -> bool:
    """Exige os três sinais, para não confundir com páginas públicas que só têm um campo de senha."""
    requested, final = urlsplit(requested_url), urlsplit(final_url)
    was_redirected = (requested.netloc, requested.path.rstrip("/")) != (final.netloc, final.path.rstrip("/"))
    final_address = f"{final.netloc}{final.path}".lower()
    return was_redirected and has_password_field and LOGIN_PATTERN.search(final_address) is not None
