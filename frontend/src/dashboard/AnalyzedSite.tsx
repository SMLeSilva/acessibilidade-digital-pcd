import { Activity, RefreshCw } from 'lucide-react';

interface AnalyzedSiteProps {
  url: string;
  analyzedAt?: string;
  isLoading: boolean;
  onReanalyze: () => void;
}

const formatDate = (isoDate: string) =>
  new Date(isoDate).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' });

export const AnalyzedSite = ({ url, analyzedAt, isLoading, onReanalyze }: AnalyzedSiteProps) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
    <Activity className="w-4 h-4 text-[#00509d] shrink-0" />
    <span role="status" className="grow basis-60 break-words min-w-0">
      Mostrando resultados para: <strong className="text-slate-800 break-all">{url}</strong>
      {analyzedAt && (
        <span className="block">
          Análise feita em <time dateTime={analyzedAt}>{formatDate(analyzedAt)}</time>
        </span>
      )}
    </span>
    <button
      type="button"
      onClick={onReanalyze}
      aria-disabled={isLoading}
      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#00509d] text-[#00509d] font-medium hover:bg-slate-50 transition-colors aria-disabled:opacity-70"
    >
      <RefreshCw className="w-4 h-4" />
      {isLoading ? 'Analisando…' : 'Reanalisar'}
    </button>
  </div>
);
