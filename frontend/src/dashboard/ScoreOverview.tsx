import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Info, AlertCircle, ExternalLink } from 'lucide-react';

interface ScoreOverviewProps {
  overallScore: number;
  totalIssues: number;
  getScoreColor: (score: number) => string;
  neutralColor: string;
}

const getScoreReading = (score: number) => {
  if (score >= 80) return { label: 'Nota alta', detail: 'As regras verificadas encontraram poucos tipos de problema.', style: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  if (score >= 50) return { label: 'Nota intermediária', detail: 'As regras verificadas encontraram problemas que merecem correção.', style: 'bg-amber-50 text-amber-800 border-amber-200' };
  return { label: 'Nota baixa', detail: 'As regras verificadas encontraram muitos tipos de problema. Comece pelos críticos.', style: 'bg-red-50 text-red-800 border-red-200' };
};

export const ScoreOverview = ({ overallScore, totalIssues, getScoreColor, neutralColor }: ScoreOverviewProps) => {
  const pieData = [
    { name: 'Pontuação', value: overallScore },
    { name: 'Faltante', value: 100 - overallScore }
  ];

  const reading = getScoreReading(overallScore);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1 md:col-span-2 flex flex-col md:flex-row items-center justify-around">
        <div className="max-w-md">
          <h2 className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-2">Nota Geral do Site</h2>

          <div className="flex items-center gap-4">
            <span className="text-5xl font-extrabold text-slate-800">{overallScore.toFixed(1)}%</span>
            <span className={`px-3 py-1 rounded-lg border font-bold ${reading.style}`}>{reading.label}</span>
          </div>
          <p className="text-sm text-slate-600 mt-2">{reading.detail}</p>

          <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <Info className="w-5 h-5 text-[#00509d] shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700">
              <strong>Esta nota é uma estimativa.</strong> Ela vem de uma análise automática e{' '}
              <strong>não certifica conformidade</strong> com a WCAG nem com normas da ABNT (NBR). Uma avaliação
              completa exige testes manuais. Conheça as{' '}
              <a
                href="https://www.w3.org/WAI/standards-guidelines/wcag/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[#00509d] hover:text-[#003f7a] underline font-medium transition-colors"
              >
                diretrizes WCAG<span className="sr-only"> (abre em nova aba)</span> <ExternalLink className="w-3 h-3" />
              </a>
              .
            </p>
          </div>
        </div>

        {/* Decorativo: a nota já aparece em texto ao lado */}
        <div className="h-40 w-40 mt-6 md:mt-0 shrink-0" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
              <Pie
                rootTabIndex={-1}
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
                stroke="none"
              >
                <Cell fill={getScoreColor(overallScore)} />
                <Cell fill={neutralColor} />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center text-center md:text-left">
        <h2 className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-2">Barreiras Encontradas</h2>
        <div className="flex items-center justify-center md:justify-start gap-4">
          <div className="p-4 bg-red-50 rounded-full">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <span className="text-5xl font-extrabold text-slate-800">{totalIssues}</span>
        </div>
        <p className="text-sm text-slate-600 mt-4">
          Quantidade de problemas técnicos que podem impedir pessoas com deficiência de usar seu site.
        </p>
      </div>
    </div>
  );
};