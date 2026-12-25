import pytest
from bs4 import BeautifulSoup

from app.api.recommendations import RECOMMENDATIONS_MAP
from app.core.analyzer import analyze_accessibility
from app.core.scoring import PENALTIES
from tests.test_analyzer import RULE_CASES


@pytest.mark.parametrize("rule, failing, _", RULE_CASES, ids=[c[0] for c in RULE_CASES])
def test_regra_tem_recomendacao_e_impacto_conhecido(rule, failing, _):
    assert rule in RECOMMENDATIONS_MAP
    issues = analyze_accessibility(BeautifulSoup(failing, "lxml"))
    assert all(issue["impact"] in PENALTIES for issue in issues)


def test_nao_ha_recomendacao_sem_regra_testada():
    assert set(RECOMMENDATIONS_MAP) == {case[0] for case in RULE_CASES}
