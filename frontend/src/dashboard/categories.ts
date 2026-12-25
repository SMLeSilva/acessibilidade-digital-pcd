import type { DashboardData } from './types';

export interface Category {
  name: string;
  shortName: string;
  info: string;
  /** null quando as regras atuais não permitem dar uma nota honesta. */
  score: number | null;
}

export type ScoredCategory = Category & { score: number };

export const getCategories = (scores: DashboardData['scores']): Category[] => [
  {
    name: 'Para quem não enxerga ou enxerga pouco (visual)',
    shortName: 'Visual',
    info: 'Verificamos descrições de imagens, nomes de campos, títulos, tabelas e se dá para ampliar o texto. Não avaliamos o contraste das cores.',
    score: scores.visual_score
  },
  {
    name: 'Para quem usa só o teclado (motora)',
    shortName: 'Motora',
    info: 'Verificamos a ordem do teclado, o atalho para pular o menu e os nomes dos campos. Não testamos o uso real do teclado.',
    score: scores.motor_score
  },
  {
    name: 'Para quem tem dificuldade de leitura e memória (cognitiva)',
    shortName: 'Cognitiva',
    info: 'Verificamos a ordem dos títulos, os nomes de campos, links e botões e textos que se movem sozinhos. Não avaliamos se o texto é fácil de entender.',
    score: scores.cognitive_score
  },
  {
    name: 'Para quem não ouve (auditiva)',
    shortName: 'Auditiva',
    info: 'Ainda não verificamos legendas, transcrições nem Libras. Hoje, só o idioma da página entra nesta parte da nota geral.',
    score: null
  }
];

export const isScored = (category: Category): category is ScoredCategory => category.score !== null;

export const formatScore = (score: number) =>
  `${score.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
