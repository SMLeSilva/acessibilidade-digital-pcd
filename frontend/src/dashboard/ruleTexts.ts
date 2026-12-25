interface RuleText {
  title: string;
  /** O que a falha causa na vida de quem usa o site. */
  effect: string;
  term: string;
  /** "Boa prática relacionada": a falha, sozinha, não descumpre o critério citado. */
  wcag: string;
}

const RULE_TEXTS: Record<string, RuleText> = {
  missing_alt_text: {
    title: 'Imagens sem descrição',
    effect: 'Quem usa leitor de tela ouve só "imagem" e não sabe o que ela mostra.',
    term: 'alt',
    wcag: '1.1.1'
  },
  missing_form_label: {
    title: 'Campos de formulário sem nome',
    effect: 'Quem usa leitor de tela chega ao campo e não sabe o que deve preencher.',
    term: 'label',
    wcag: '1.3.1, 3.3.2, 4.1.2'
  },
  missing_lang_attribute: {
    title: 'A página não diz em que idioma está',
    effect: 'O leitor de tela pode ler o texto com a pronúncia de outra língua, e fica difícil entender.',
    term: 'lang',
    wcag: '3.1.1'
  },
  link_without_discernible_text: {
    title: 'Links que não dizem para onde vão',
    effect: 'Quem usa leitor de tela ouve só "link" e precisa clicar para descobrir aonde ele leva.',
    term: 'nome acessível',
    wcag: '2.4.4, 4.1.2'
  },
  button_without_accessible_name: {
    title: 'Botões que não dizem o que fazem',
    effect: 'Quem usa leitor de tela ouve só "botão" e não sabe o que acontece ao apertar.',
    term: 'nome acessível',
    wcag: '4.1.2'
  },
  tabindex_greater_than_zero: {
    title: 'Ordem do teclado alterada',
    effect: 'Quem navega pelo teclado pode pular de um ponto a outro da página sem lógica e se perder.',
    term: 'tabindex maior que 0',
    wcag: '2.4.3 (boa prática relacionada)'
  },
  invalid_tabindex_value: {
    title: 'Ordem do teclado com valor inválido',
    effect: 'O navegador ignora o valor, e quem usa teclado pode não conseguir chegar a esse item.',
    term: 'tabindex',
    wcag: 'erro de HTML, sem critério WCAG direto'
  },
  table_without_headers: {
    title: 'Tabelas sem títulos de coluna ou linha',
    effect: 'Quem usa leitor de tela ouve os valores soltos, sem saber a que cada um se refere.',
    term: 'th',
    wcag: '1.3.1'
  },
  missing_or_empty_title: {
    title: 'Página sem título',
    effect: 'Quem tem várias abas abertas ou usa leitor de tela não consegue saber que página é esta.',
    term: 'title',
    wcag: '2.4.2'
  },
  iframe_missing_title: {
    title: 'Conteúdo incorporado sem nome',
    effect: 'Quem usa leitor de tela não sabe se ali há um vídeo, um mapa ou um anúncio antes de entrar.',
    term: 'title do iframe',
    wcag: '4.1.2'
  },
  viewport_zoom_disabled: {
    title: 'A página impede ampliar o texto',
    effect: 'Quem enxerga pouco pode não conseguir aumentar a letra no celular para ler.',
    term: 'viewport',
    wcag: '1.4.4'
  },
  obsolete_animated_tags: {
    title: 'Texto que pisca ou se move sozinho',
    effect: 'Quem tem dificuldade de atenção ou de leitura pode não conseguir acompanhar o texto.',
    term: 'marquee, blink',
    wcag: '2.2.2'
  },
  skipped_heading_level: {
    title: 'Títulos fora de ordem',
    effect: 'Quem usa os títulos para se localizar pode achar que falta uma parte da página.',
    term: 'h1–h6',
    wcag: '1.3.1 (boa prática relacionada)'
  },
  missing_skip_link: {
    title: 'Falta atalho para pular o menu',
    effect: 'Quem usa só o teclado pode ter de passar por todos os itens do menu em cada página.',
    term: 'skip link',
    wcag: '2.4.1'
  },
  table_header_without_scope: {
    title: 'Títulos de tabela sem direção',
    effect: 'Em tabelas complexas, o leitor de tela pode ligar um valor ao título errado.',
    term: 'scope',
    wcag: '1.3.1 (boa prática relacionada)'
  },
  autofocus_usage: {
    title: 'A página escolhe sozinha onde começar',
    effect: 'Quem usa leitor de tela pode cair no meio da página e perder o que veio antes.',
    term: 'autofocus',
    wcag: '2.4.3 (boa prática relacionada)'
  }
};

const FALLBACK: RuleText = {
  title: 'Outro problema de acessibilidade',
  effect: 'Pode dificultar o uso do site por pessoas com deficiência.',
  term: 'não informado',
  wcag: 'não informado'
};

export const getRuleText = (rule: string): RuleText => RULE_TEXTS[rule] ?? FALLBACK;
