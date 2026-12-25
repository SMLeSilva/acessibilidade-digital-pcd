export const COLORS = {
  primary: '#00509d',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  neutral: '#e2e8f0'
};

export const getScoreColor = (score: number) => {
  if (score >= 80) return COLORS.success;
  if (score >= 50) return COLORS.warning;
  return COLORS.danger;
};
