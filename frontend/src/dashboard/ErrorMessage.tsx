import { useEffect, useRef } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { getErrorMessage, type AnalysisError } from './errorMessages';

interface ErrorMessageProps {
  error: AnalysisError;
  onRetry: () => void;
}

export const ErrorMessage = ({ error, onRetry }: ErrorMessageProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { title, advice, canRetry } = getErrorMessage(error.kind);

  // Leva o leitor de tela e o teclado direto para a mensagem
  useEffect(() => titleRef.current?.focus(), [error]);

  return (
    <section aria-labelledby="error-title" className="max-w-3xl p-6 bg-red-50 border border-red-300 rounded-xl shadow-sm">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
        <div>
          <h2 id="error-title" ref={titleRef} tabIndex={-1} className="text-xl font-bold text-red-900">{title}</h2>
          <p className="mt-2 text-slate-800">{advice}</p>
          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00509d] hover:bg-[#003f7a] text-white font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Tentar de novo
            </button>
          )}
          <p className="mt-4 text-xs text-slate-600">Detalhe técnico: {error.detail}</p>
        </div>
      </div>
    </section>
  );
};
