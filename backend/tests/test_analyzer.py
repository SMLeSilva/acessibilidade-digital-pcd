import pytest
from bs4 import BeautifulSoup

from app.core.analyzer import analyze_accessibility

# (regra, HTML que dispara, HTML que não dispara)
RULE_CASES = [
    ("missing_alt_text", '<img src="a.png">', '<img src="a.png" alt="Logo">'),
    (
        "missing_form_label",
        '<input type="text" id="nome">',
        '<label for="nome">Nome</label><input type="text" id="nome">',
    ),
    ("skipped_heading_level", "<h1>A</h1><h3>B</h3>", "<h1>A</h1><h2>B</h2><h3>C</h3><h1>D</h1>"),
    ("missing_lang_attribute", "<html><body></body></html>", '<html lang="pt-BR"><body></body></html>'),
    ("link_without_discernible_text", '<a href="/x"></a>', '<a href="/x">Contato</a>'),
    (
        "missing_skip_link",
        '<a href="/x">Contato</a>',
        '<a href="#main">Pular para o conteúdo</a>',
    ),
    ("tabindex_greater_than_zero", '<div tabindex="3">x</div>', '<div tabindex="0">x</div>'),
    ("invalid_tabindex_value", '<div tabindex="abc">x</div>', '<div tabindex="-1">x</div>'),
    ("button_without_accessible_name", "<button></button>", "<button>Enviar</button>"),
    (
        "table_without_headers",
        "<table><tr><td>1</td></tr></table>",
        '<table><tr><th scope="col">A</th></tr><tr><td>1</td></tr></table>',
    ),
    (
        "table_header_without_scope",
        "<table><tr><th>A</th></tr></table>",
        '<table><tr><th scope="col">A</th></tr></table>',
    ),
    (
        "missing_or_empty_title",
        "<html><head><title> </title></head></html>",
        "<html><head><title>Início</title></head></html>",
    ),
    ("iframe_missing_title", '<iframe src="/v"></iframe>', '<iframe src="/v" title="Vídeo"></iframe>'),
    (
        "viewport_zoom_disabled",
        '<meta name="viewport" content="width=device-width, user-scalable=no">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
    ),
    ("obsolete_animated_tags", "<marquee>x</marquee>", "<p>x</p>"),
    ("autofocus_usage", '<input aria-label="Busca" autofocus>', '<input aria-label="Busca">'),
]


def find_issues(html: str, rule: str) -> list:
    issues = analyze_accessibility(BeautifulSoup(html, "lxml"))
    return [issue for issue in issues if issue["rule"] == rule]


@pytest.mark.parametrize("rule, failing, _", RULE_CASES, ids=[c[0] for c in RULE_CASES])
def test_regra_dispara(rule, failing, _):
    assert len(find_issues(failing, rule)) == 1


@pytest.mark.parametrize("rule, _, passing", RULE_CASES, ids=[c[0] for c in RULE_CASES])
def test_regra_nao_dispara(rule, _, passing):
    assert find_issues(passing, rule) == []


@pytest.mark.parametrize(
    "html",
    [
        "<label>Nome <input></label>",
        '<input aria-label="Nome">',
        '<span id="r">Nome</span><input aria-labelledby="r">',
        '<input type="hidden">',
        '<input type="submit">',
    ],
)
def test_campo_com_rotulo_ou_que_dispensa_rotulo(html):
    assert find_issues(html, "missing_form_label") == []


@pytest.mark.parametrize("attr", ['aria-label="Menu"', 'title="Menu"'])
def test_atributos_dao_nome_a_link_e_botao(attr):
    assert find_issues(f'<a href="/" {attr}></a>', "link_without_discernible_text") == []
    assert find_issues(f"<button {attr}></button>", "button_without_accessible_name") == []


@pytest.mark.parametrize("img", ['<img src="a.png" alt="">', '<img src="a.png" alt>'])
def test_imagem_decorativa_com_alt_vazio_nao_e_erro(img):
    assert find_issues(img, "missing_alt_text") == []


NAMING_CONTENT = [
    '<img src="a.png" alt="Início">',
    "<svg><title>Início</title><path/></svg>",
    '<svg role="img" aria-label="Início"></svg>',
]

UNNAMED_CONTENT = [
    '<img src="a.png" alt="">',
    '<img src="a.png">',
    "<svg><path/></svg>",
    '<img src="a.png" alt="Início" aria-hidden="true">',
    '<span aria-hidden="true"><img src="a.png" alt="Início"></span>',
]


@pytest.mark.parametrize("content", NAMING_CONTENT)
def test_imagem_ou_svg_da_nome_a_link_e_botao(content):
    assert find_issues(f'<a href="/">{content}</a>', "link_without_discernible_text") == []
    assert find_issues(f"<button>{content}</button>", "button_without_accessible_name") == []


@pytest.mark.parametrize("content", UNNAMED_CONTENT)
def test_imagem_ou_svg_sem_nome_nao_nomeia_link_nem_botao(content):
    assert len(find_issues(f'<a href="/">{content}</a>', "link_without_discernible_text")) == 1
    assert len(find_issues(f"<button>{content}</button>", "button_without_accessible_name")) == 1


def test_aria_labelledby_so_da_nome_se_a_referencia_existir():
    html = '<span id="r">Menu</span><button aria-labelledby="{}"></button>'
    assert find_issues(html.format("r"), "button_without_accessible_name") == []
    assert len(find_issues(html.format("inexistente"), "button_without_accessible_name")) == 1


@pytest.mark.parametrize(
    "scale, blocks_zoom", [("1", True), ("1.0", True), ("0.5", True), ("10", False), ("1.5", False), ("5", False)]
)
def test_maximum_scale_compara_o_valor_numerico(scale, blocks_zoom):
    html = f'<meta name="viewport" content="width=device-width, maximum-scale={scale}">'
    assert bool(find_issues(html, "viewport_zoom_disabled")) is blocks_zoom


def test_title_de_svg_nao_conta_como_titulo_da_pagina():
    html = "<html><head></head><body><svg><title>Ícone</title></svg></body></html>"
    assert len(find_issues(html, "missing_or_empty_title")) == 1


@pytest.mark.parametrize(
    "link",
    [
        '<a href="#bodyContent">Ir para o conteúdo</a>',
        '<a href="https://exemplo.com/#conteudo">Ir para o <span>Conteúdo</span> <span>1</span></a>',
        '<a href="#c">Saltar ao conteudo</a>',
        '<a href="#c">Ir direto para o conteúdo</a>',
        '<a href="#c">Skip to content</a>',
    ],
)
def test_reconhece_variacoes_do_link_de_pular_conteudo(link):
    assert find_issues(link, "missing_skip_link") == []


@pytest.mark.parametrize(
    "link",
    [
        '<a href="/conteudo">Ir para o conteúdo</a>',
        '<a href="#topo">Ir para o topo</a>',
        '<a href="#c">Conteúdo</a>',
    ],
)
def test_link_que_nao_pula_para_o_conteudo_nao_conta(link):
    assert len(find_issues(link, "missing_skip_link")) == 1


def test_issue_tem_os_campos_usados_pela_api():
    [issue] = find_issues("<button></button>", "button_without_accessible_name")
    assert set(issue) == {"rule", "line", "element", "impact", "disabilities_affected", "description"}
