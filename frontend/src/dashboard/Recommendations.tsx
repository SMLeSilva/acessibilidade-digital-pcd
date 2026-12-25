import { Lightbulb, CheckCircle2 } from 'lucide-react';
import { getImpactWeight } from './impactConfig';
import { ProblemCard } from './ProblemCard';
import type { Recommendation, RecommendationsResponse } from './types';

interface SiteRecommendationsProps {
  data: RecommendationsResponse | null;
  isLoading: boolean;
}

const TOP_PROBLEMS = 3;

/** Maior impacto primeiro; no empate, o que mais se repete e o que afeta mais grupos. */
const byPriority = (a: Recommendation, b: Recommendation) =>
  getImpactWeight(a.impact) - getImpactWeight(b.impact) ||
  b.occurrences - a.occurrences ||
  b.disabilities_affected.length - a.disabilities_affected.length;

export const SiteRecommendations = ({ data, isLoading }: SiteRecommendationsProps) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm motion-safe:animate-pulse" aria-hidden="true">
        <div className="h-6 bg-slate-200 rounded w-1/4 mb-4" />
        <div className="h-20 bg-slate-100 rounded" />
      </div>
    );
  }

  if (!data) return null;

  if (data.recommendations.length === 0) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-emerald-800 mb-2">Nenhum problema encontrado nas regras verificadas</h2>
        <p className="text-emerald-800 text-sm max-w-2xl mx-auto">
          Procuramos falhas comuns, como imagens sem descrição e campos sem nome, e não achamos nenhuma. Ainda podem
          existir barreiras que só uma avaliação manual, de preferência com pessoas com deficiência, consegue identificar.
        </p>
      </div>
    );
  }

  const problems = [...data.recommendations].sort(byPriority);
  const topProblems = problems.slice(0, TOP_PROBLEMS);
  const otherProblems = problems.slice(TOP_PROBLEMS);

  return (
    <>
      <section aria-labelledby="start-here" className="bg-white p-6 rounded-xl border-2 border-[#00509d] shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb className="w-6 h-6 text-amber-600" />
          <h2 id="start-here" className="text-xl font-bold text-slate-800">Comece por aqui</h2>
        </div>
        <p className="text-slate-600 mb-4">
          O que mais atrapalha as pessoas neste site. Se você não cuida dele, mostre esta lista a quem cuida: cada item
          explica como corrigir.
        </p>
        <div className="space-y-4">
          {topProblems.map((problem) => (
            <ProblemCard key={problem.rule} problem={problem} />
          ))}
        </div>
      </section>

      {otherProblems.length > 0 && (
        <section aria-labelledby="other-problems" className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 id="other-problems" className="text-xl font-bold text-slate-800 mb-4">Outros problemas encontrados</h2>
          <div className="space-y-4">
            {otherProblems.map((problem) => (
              <ProblemCard key={problem.rule} problem={problem} />
            ))}
          </div>
        </section>
      )}
    </>
  );
};
