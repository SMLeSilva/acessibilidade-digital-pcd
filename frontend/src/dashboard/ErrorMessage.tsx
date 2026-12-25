import { AlertCircle, Info, CheckCircle2 } from 'lucide-react';

export const ErrorMessage = ({ error }: { error: string }) => (
    <div role="alert" className="p-5 bg-red-50 border border-red-200 rounded-xl mb-6 shadow-sm">
      <div className="flex items-center gap-2 mb-3 font-bold text-red-700">
        <AlertCircle className="w-6 h-6" />
        <span className="text-lg">Ops! Não foi possível analisar este site.</span>
      </div>

      <p className="text-sm mb-4 text-red-700/90 font-medium">Erro técnico: {error}</p>

      <div className="bg-white/60 p-4 rounded-lg border border-red-100 flex flex-col gap-4 text-sm text-slate-700">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <strong className="block text-slate-800 mb-1">Por que isso acontece?</strong>
            Alguns sites possuem barreiras fortes de segurança (como bloqueios contra bots, firewalls corporativos ou regras estritas de CORS) que impedem nossa ferramenta de realizar a varredura automática de acessibilidade.
          </div>
        </div>

        <div className="w-full h-px bg-red-100" />

        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block text-slate-800 mb-1">Onde a ferramenta brilha?</strong>
            A premissa do projeto funciona perfeitamente em páginas de acesso livre. Tente testar em sites institucionais, blogs, páginas governamentais ou portais públicos que não exijam login ou proteções avançadas.
          </div>
        </div>
      </div>
    </div>
);
