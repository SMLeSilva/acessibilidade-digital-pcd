import { isScored, type Category } from './categories';

interface Verdict {
  title: string;
  detail: string;
  style: string;
}

const HIGH_SCORE = 80;
const LOW_SCORE = 50;

const STYLES = {
  high: 'bg-emerald-50 border-emerald-300 text-emerald-900',
  medium: 'bg-amber-50 border-amber-300 text-amber-900',
  low: 'bg-red-50 border-red-300 text-red-900'
};

/**
 * Além da nota geral, considera a pior categoria: a média pode esconder
 * barreiras graves para um grupo específico de pessoas.
 */
export const getVerdict = (overallScore: number, categories: Category[], totalIssues: number): Verdict => {
  const hasCriticalGroup = categories.filter(isScored).some(({ score }) => score < LOW_SCORE);

  if (overallScore < LOW_SCORE || hasCriticalGroup) {
    return {
      title: 'Este site tem barreiras importantes.',
      detail:
        overallScore < LOW_SCORE
          ? 'Encontramos problemas que podem impedir pessoas com deficiência de usar o site.'
          : 'A nota geral esconde um ponto importante: pelo menos um grupo de pessoas encontra muitas barreiras aqui.',
      style: STYLES.low
    };
  }
  if (overallScore < HIGH_SCORE) {
    return {
      title: 'Este site está no caminho certo, com ajustes a fazer.',
      detail: 'Encontramos problemas que podem atrapalhar pessoas com deficiência.',
      style: STYLES.medium
    };
  }
  return {
    title: totalIssues === 0 ? 'Nenhuma barreira encontrada nesta análise.' : 'Poucas barreiras encontradas nesta análise.',
    detail: 'Isso é um bom sinal, mas ainda podem existir barreiras que só um teste com pessoas revela.',
    style: STYLES.high
  };
};
