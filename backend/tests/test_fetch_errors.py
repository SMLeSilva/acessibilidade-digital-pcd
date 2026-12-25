import pytest

from app.core.fetch_errors import code_for_status, is_login_redirect


@pytest.mark.parametrize(
    "status, code",
    [
        (401, "login_required"),
        (403, "blocked"),
        (429, "blocked"),
        (404, "not_found"),
        (410, "not_found"),
        (400, "site_error"),
        (500, "site_error"),
        (503, "site_error"),
    ],
)
def test_codigo_por_status(status, code):
    assert code_for_status(status) == code


@pytest.mark.parametrize(
    "requested, final, has_password, expected",
    [
        ("https://a.com/conta", "https://a.com/login?next=/conta", True, True),
        ("https://a.com/conta", "https://sso.a.com/", True, True),
        ("https://a.com/conta", "https://a.com/login", False, False),
        ("https://a.com/", "https://a.com/inicio", True, False),
        ("https://a.com/", "https://a.com/acesso", True, False),
        ("https://a.com/login", "https://a.com/login/", True, False),
        ("https://a.com/", "https://a.com/", True, False),
    ],
)
def test_redirecionamento_para_login(requested, final, has_password, expected):
    assert is_login_redirect(requested, final, has_password) is expected
