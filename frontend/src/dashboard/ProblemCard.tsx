import { getImpactStyle } from './impactConfig';
import { getRuleText } from './ruleTexts';
import type { Recommendation } from './types';

export const ProblemCard = ({ problem }: { problem: Recommendation }) => {
  const impact = getImpactStyle(problem.impact);
  const text = getRuleText(problem.rule);

  return (
    <article className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800">{text.title}</h3>
      <p className="text-slate-700 mt-1">{text.effect}</p>

      <div className="flex flex-wrap items-center gap-2 mt-3 text-sm">
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${impact.bg} ${impact.color}`}>
          <impact.Icon className="w-4 h-4" /> {impact.label}
        </span>
        <span className="text-slate-600">
          {problem.occurrences === 1 ? 'Aparece 1 vez' : `Aparece ${problem.occurrences} vezes`}
        </span>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer w-fit rounded py-1 font-medium text-[#00509d] hover:text-[#003f7a]">
          Como corrigir<span className="sr-only">: {text.title}</span>
        </summary>
        <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 space-y-2 break-words">
          <p>{problem.actionable_recommendation}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt className="font-semibold">Termo técnico</dt>
            <dd>{text.term}</dd>
            <dt className="font-semibold">WCAG</dt>
            <dd>{text.wcag}</dd>
            <dt className="font-semibold">Nível</dt>
            <dd>{impact.technicalLabel}</dd>
            <dt className="font-semibold">Regra</dt>
            <dd><code className="break-all">{problem.rule}</code></dd>
          </dl>
        </div>
      </details>
    </article>
  );
};
