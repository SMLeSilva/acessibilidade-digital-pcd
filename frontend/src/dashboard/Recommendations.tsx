import { Lightbulb, CheckCircle2 } from 'lucide-react';
import { ProblemCard } from './ProblemCard';
import type { RecommendationsResponse } from './types';

interface SiteRecommendationsProps {
  data: RecommendationsResponse | null;
  isLoading: boolean;
}

export const SiteRecommendations = ({ data, isLoading }: SiteRecommendationsProps) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm animate-pulse mt-6">
        <div className="h-6 bg-slate-200 rounded w-1/4 mb-4" />
        <div className="h-4 bg-slate-200 rounded w-2/4 mb-6" />
        <div className="space-y-3">
          <div className="h-20 bg-slate-100 rounded" />
          <div className="h-20 bg-slate-100 rounded" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { recommendations } = data;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-6">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb className="w-6 h-6 text-amber-500" />
          <h2 className="text-xl font-bold text-slate-800">Problemas encontrados</h2>
        </div>
        <p className="text-sm text-slate-600">Se você não cuida deste site, mostre esta lista a quem cuida: cada item explica como corrigir.</p>
      </div>

      <div className="p-6 bg-slate-50/50">
        {recommendations.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-emerald-800 mb-2">Nenhum problema encontrado nas regras verificadas</h3>
            <p className="text-emerald-700/90 text-sm max-w-2xl mx-auto">
              Procuramos falhas comuns, como imagens sem descrição e campos sem nome, e não achamos nenhuma. Ainda podem existir barreiras que só uma avaliação manual, de preferência com pessoas com deficiência, consegue identificar.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <ProblemCard key={rec.rule} problem={rec} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};