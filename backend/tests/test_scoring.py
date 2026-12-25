from app.core.scoring import calculate_scores


def issue(rule="regra", impact="critico", disabilities=("visual",)):
    return {"rule": rule, "impact": impact, "disabilities_affected": list(disabilities)}


def test_sem_problemas_todas_as_notas_sao_100():
    scores = calculate_scores([])
    for key in ("overall_score", "visual_score", "motor_score", "cognitive_score", "auditory_score"):
        assert scores[key] == 100.0


def test_penalidade_por_impacto():
    assert calculate_scores([issue(impact="critico")])["visual_score"] == 85.0
    assert calculate_scores([issue(impact="medio")])["visual_score"] == 92.5
    assert calculate_scores([issue(impact="leve")])["visual_score"] == 97.5


def test_so_afeta_as_deficiencias_indicadas():
    scores = calculate_scores([issue(disabilities=("motora", "cognitiva"))])
    assert scores["motor_score"] == scores["cognitive_score"] == 85.0
    assert scores["visual_score"] == scores["auditory_score"] == 100.0


def test_penalidade_da_mesma_regra_tem_teto_de_30():
    assert calculate_scores([issue()] * 10)["visual_score"] == 70.0


def test_teto_corta_a_penalidade_que_o_ultrapassa():
    issues = [issue(impact="critico"), issue(impact="medio"), issue(impact="critico")]
    assert calculate_scores(issues)["visual_score"] == 70.0


def test_nota_nunca_fica_negativa():
    issues = [issue(rule=f"regra_{n}") for n in range(10)]
    assert calculate_scores(issues)["visual_score"] == 0.0


def test_nota_geral_e_a_media_das_quatro():
    scores = calculate_scores([issue(disabilities=("visual", "motora"))])
    assert scores["overall_score"] == 92.5


def test_contagem_por_impacto_e_por_regra():
    scores = calculate_scores([issue("a"), issue("a"), issue("b", impact="medio")])
    assert scores["issues_summary_by_impact"] == {"critico": 2, "medio": 1, "leve": 0}
    assert scores["detailed_issues_count_by_rule"] == {"a": 2, "b": 1}
