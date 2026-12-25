import { useEffect, useRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Info, ExternalLink } from 'lucide-react';
import { formatScore, type Category } from './categories';
import { getVerdict } from './verdict';

interface ScoreOverviewProps {
  overallScore: number;
  totalIssues: number;
  categories: Category[];
  getScoreColor: (score: number) => string;
  neutralColor: string;
}

export const ScoreOverview = ({ overallScore, totalIssues, categories, getScoreColor, neutralColor }: ScoreOverviewProps) => {
  const verdictRef = useRef<HTMLHeadingElement>(null);

  // Ao terminar a análise, leva o leitor de tela e o teclado direto para o veredito
  useEffect(() => verdictRef.current?.focus(), []);

  const pieData = [
    { name: 'Pontuação', value: overallScore },
    { name: 'Faltante', value: 100 - overallScore }
  ];
  const verdict = getVerdict(overallScore, categories, totalIssues);

  return (
    <section aria-labelledby="verdict" className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className={`p-5 rounded-lg border ${verdict.style}`}>
        <h2 id="verdict" ref={verdictRef} tabIndex={-1} className="text-2xl md:text-3xl font-bold">{verdict.title}</h2>
        <p className="mt-2">{verdict.detail}</p>
      </div>

      <div className="mt-6 flex flex-col md:flex-row items-center gap-6 md:gap-10">
        {/* Decorativo: a nota já aparece em texto ao lado */}
        <div className="h-32 w-32 shrink-0" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
              <Pie
                rootTabIndex={-1}
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={42}
                outerRadius={60}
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

        <dl className="flex gap-10 shrink-0">
          <div>
            <dt className="text-sm font-semibold text-slate-600">Nota geral</dt>
            <dd className="text-3xl font-extrabold text-slate-800">{formatScore(overallScore)}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-slate-600">Problemas encontrados</dt>
            <dd className="text-3xl font-extrabold text-slate-800">{totalIssues}</dd>
          </div>
        </dl>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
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
    </section>
  );
};
