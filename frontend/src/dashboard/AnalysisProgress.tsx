import { useEffect, useRef, useState } from 'react';
import { Check, Circle, LoaderCircle } from 'lucide-react';
import type { AnalysisRun, Stage } from './useAnalyze';

interface AnalysisProgressProps {
  run: AnalysisRun;
  onRetry: () => void;
}

// Cada etapa corresponde a um sinal real: servidor respondeu, análise voltou, orientações voltaram.
const STAGES: { id: Stage; label: string }[] = [
  { id: 'waking', label: 'Acordando o servidor (demora mais se ninguém usou a ferramenta há pouco)…' },
  { id: 'analyzing', label: 'Abrindo a página e verificando as regras de acessibilidade…' },
  { id: 'finishing', label: 'Montando o resultado…' }
];

const SLOW_AFTER_SECONDS = 90;

export const AnalysisProgress = ({ run, onRetry }: AnalysisProgressProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [seconds, setSeconds] = useState(0);
  const currentIndex = STAGES.findIndex(({ id }) => id === run.stage);
  const isSlow = seconds >= SLOW_AFTER_SECONDS;

  useEffect(() => {
    titleRef.current?.focus();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - run.startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [run.startedAt]);

  return (
    <section aria-labelledby="progress-title" className="max-w-3xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h2 id="progress-title" ref={titleRef} tabIndex={-1} className="text-xl font-bold text-slate-800">Analisando o site</h2>
      <p className="mt-1 text-sm text-slate-600 break-all">{run.url}</p>

      <ol className="mt-4 space-y-3">
        {STAGES.map(({ id, label }, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <li
              key={id}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex items-start gap-3 ${isCurrent ? 'font-bold text-[#00509d]' : 'text-slate-600'}`}
            >
              {isDone && <Check className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />}
              {isCurrent && <LoaderCircle className="w-5 h-5 shrink-0 mt-0.5 motion-safe:animate-spin" />}
              {!isDone && !isCurrent && <Circle className="w-5 h-5 shrink-0 mt-0.5" />}
              <span>
                {label}
                {isDone && <span className="sr-only"> Concluída.</span>}
              </span>
            </li>
          );
        })}
      </ol>

      {/* O contador fica fora da região anunciada, para o leitor de tela não falar a cada segundo */}
      <p className="mt-4 text-sm text-slate-600 tabular-nums">
        Tempo de espera: {seconds} {seconds === 1 ? 'segundo' : 'segundos'}
      </p>

      <div role="status">
        <p className="sr-only">{STAGES[currentIndex].label}</p>
        {isSlow && (
          <p className="mt-4 font-medium text-slate-800">
            Está demorando mais que o normal. Você pode esperar mais um pouco ou tentar de novo.
          </p>
        )}
      </div>
      {isSlow && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 px-4 py-2 rounded-lg border border-[#00509d] text-[#00509d] font-medium hover:bg-slate-50 transition-colors"
        >
          Tentar de novo
        </button>
      )}
    </section>
  );
};
