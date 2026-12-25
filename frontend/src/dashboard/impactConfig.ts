import { AlertOctagon, AlertTriangle, Info, type LucideIcon } from 'lucide-react';

interface ImpactStyle {
  color: string;
  bg: string;
  Icon: LucideIcon;
  label: string;
}

const IMPACT_CONFIG: Record<string, ImpactStyle> = {
  critico: { color: 'text-red-700', bg: 'bg-red-50', Icon: AlertOctagon, label: 'Crítico' },
  medio: { color: 'text-orange-700', bg: 'bg-orange-50', Icon: AlertTriangle, label: 'Médio' },
  leve: { color: 'text-blue-700', bg: 'bg-blue-50', Icon: Info, label: 'Leve' }
};

export const getImpactStyle = (impact?: string) =>
  IMPACT_CONFIG[impact?.toLowerCase() ?? ''] ?? IMPACT_CONFIG.leve;
