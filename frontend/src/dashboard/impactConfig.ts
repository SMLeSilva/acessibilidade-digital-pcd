import { AlertOctagon, AlertTriangle, Info, type LucideIcon } from 'lucide-react';

interface ImpactStyle {
  color: string;
  bg: string;
  Icon: LucideIcon;
  /** Texto para leigos. */
  label: string;
  technicalLabel: string;
}

const IMPACT_CONFIG: Record<string, ImpactStyle> = {
  critico: { color: 'text-red-700', bg: 'bg-red-50', Icon: AlertOctagon, label: 'Atrapalha muito', technicalLabel: 'crítico' },
  medio: { color: 'text-orange-700', bg: 'bg-orange-50', Icon: AlertTriangle, label: 'Atrapalha', technicalLabel: 'médio' },
  leve: { color: 'text-blue-700', bg: 'bg-blue-50', Icon: Info, label: 'Atrapalha um pouco', technicalLabel: 'leve' }
};

const IMPACT_ORDER = ['critico', 'medio', 'leve'];

/** Menor peso = maior impacto; valores desconhecidos vão para o fim. */
export const getImpactWeight = (impact: string) => {
  const index = IMPACT_ORDER.indexOf(impact.toLowerCase());
  return index === -1 ? IMPACT_ORDER.length : index;
};

export const getImpactStyle = (impact?: string) =>
  IMPACT_CONFIG[impact?.toLowerCase() ?? ''] ?? IMPACT_CONFIG.leve;
