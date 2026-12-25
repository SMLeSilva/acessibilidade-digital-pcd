import React, { useRef } from 'react';
import { Search } from 'lucide-react';

const EXAMPLES = [
  { label: 'gov.br', url: 'https://www.gov.br/pt-br' },
  { label: 'Wikipédia', url: 'https://pt.wikipedia.org' },
  { label: 'example.com', url: 'https://example.com' }
];

interface DashboardHeaderProps {
  urlInput: string;
  setUrlInput: (val: string) => void;
  /** Devolve false quando o endereço digitado não é válido. */
  onAnalyze: (url: string) => boolean;
  isLoading: boolean;
  isInvalidUrl: boolean;
}

export const DashboardHeader = ({ urlInput, setUrlInput, onAnalyze, isLoading, isInvalidUrl }: DashboardHeaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAnalyze(urlInput)) inputRef.current?.focus();
  };

  return (
    <header className="mb-8 max-w-3xl">
      <h1 className="text-3xl md:text-4xl font-bold text-[#00509d]">Esse site funciona para todo mundo?</h1>
      <p className="text-lg text-slate-600 mt-2 mb-6">
        Cole o endereço de um site e descubra, em linguagem simples, o que pode impedir pessoas com deficiência de usá-lo.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="site-url" className="block text-sm font-semibold text-slate-700 mb-1">Endereço do site</label>
        <div className="flex flex-col sm:flex-row relative shadow-sm rounded-lg overflow-hidden">
          <div className="relative grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              ref={inputRef}
              id="site-url"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Ex.: exemplo.com.br"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              aria-invalid={isInvalidUrl}
              aria-describedby={isInvalidUrl ? 'site-url-error' : undefined}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-500 rounded-t-lg sm:rounded-tr-none sm:rounded-l-lg placeholder:text-slate-500 focus-visible:-outline-offset-3"
              required
            />
          </div>
          <button
            type="submit"
            aria-disabled={isLoading}
            className="bg-[#00509d] hover:bg-[#003f7a] text-white px-6 py-3 font-medium transition-colors aria-disabled:opacity-70 min-w-40 focus-visible:outline-white focus-visible:-outline-offset-6"
          >
            {isLoading ? 'Analisando…' : 'Analisar site'}
          </button>
        </div>
        {isInvalidUrl && (
          <p id="site-url-error" role="alert" className="mt-2 text-sm font-medium text-red-700">
            Esse endereço não parece completo. Confira se está como exemplo.com.br ou cole o link direto da barra do navegador.
          </p>
        )}
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-slate-700">
        <span id="examples-label">Testar com um exemplo:</span>
        <ul aria-labelledby="examples-label" className="flex flex-wrap items-center gap-x-1">
          {EXAMPLES.map(({ label, url }, index) => (
            <li key={url} className="flex items-center gap-x-1">
              {index > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                aria-disabled={isLoading}
                onClick={() => {
                  if (isLoading) return;
                  setUrlInput(url);
                  onAnalyze(url);
                }}
                className="px-1 py-1 rounded text-[#00509d] font-medium underline hover:text-[#003f7a] aria-disabled:opacity-70"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 space-y-1 text-sm text-slate-600">
        <p>Funciona com páginas públicas. Sites que pedem login ou bloqueiam robôs podem não ser analisados.</p>
        <p>
          Se ninguém usou a ferramenta há pouco, a análise pode levar cerca de um minuto a mais: o servidor gratuito
          precisa acordar.
        </p>
      </div>
    </header>
  );
};
