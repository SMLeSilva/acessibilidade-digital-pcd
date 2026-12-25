import re
from pathlib import Path

from app.api.recommendations import RECOMMENDATIONS_MAP

RULE_TEXTS_FILE = Path(__file__).parents[2] / "frontend/src/dashboard/ruleTexts.ts"


def test_toda_regra_tem_texto_simples_no_frontend():
    rules = re.findall(r"^  (\w+): \{", RULE_TEXTS_FILE.read_text(encoding="utf-8"), re.MULTILINE)
    assert sorted(rules) == sorted(RECOMMENDATIONS_MAP)
