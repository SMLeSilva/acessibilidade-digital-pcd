import React, { useState } from 'react';
import { useAnalyze } from './useAnalyze';
import { useRecommendations } from './useRecommendations';
import { DashboardHeader } from './DashboardHeader';
import { ScoreOverview } from './ScoreOverview';
import { CategoryChart } from './CategoryChart';
import { CategoryDetails } from './CategoryDetails';
import { SiteRecommendations } from './Recommendations';
import { IssuesDetails } from './IssuesDetails';
import { COLORS, getScoreColor } from './scoreColors';

const CATEGORY_INFO: Record<string, string> = {
  Visual: 'Textos alternativos, rótulos, cabeçalhos, tabelas e zoom, que afetam quem usa leitor de tela ou tem baixa visão. Não avalia contraste.',
  Motor: 'Ordem de foco (tabindex), link para pular ao conteúdo, foco automático e rótulos de campos. Não testa a navegação real por teclado.',
  Cognitivo: 'Rótulos, hierarquia de cabeçalhos, nomes de links e botões e tags animadas. Não avalia a clareza da linguagem.',
  Auditivo: 'Por enquanto, considera apenas o idioma declarado da página. Não avalia legendas, transcrições nem Libras.'
};

const Dashboard = () => {
  const [urlInput, setUrlInput] = useState('');
  const { data, isLoading, error, analyzeUrl } = useAnalyze();
  const { recommendationsData, isLoadingRecs } = useRecommendations(data?.id, data?.analyzed_at);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    analyzeUrl(urlInput);
  };

  const chartData = data
    ? [
        { name: 'Visual', score: data.scores.visual_score },
        { name: 'Motor', score: data.scores.motor_score },
        { name: 'Cognitivo', score: data.scores.cognitive_score },
        { name: 'Auditivo', score: data.scores.auditory_score }
      ]
    : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader
          urlInput={urlInput}
          setUrlInput={setUrlInput}
          handleAnalyze={handleAnalyze}
          isLoading={isLoading}
          error={error}
          analyzedUrl={data?.url}
          analyzedAt={data?.analyzed_at}
          onReanalyze={() => data && analyzeUrl(data.url, true)}
        />

        {data && !error && (
          <main className="space-y-6">
            <ScoreOverview
              overallScore={data.scores.overall_score}
              totalIssues={data.total_issues}
              getScoreColor={getScoreColor}
              neutralColor={COLORS.neutral}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CategoryChart chartData={chartData} getScoreColor={getScoreColor} />
              <CategoryDetails
                chartData={chartData}
                categoryInfo={CATEGORY_INFO}
                getScoreColor={getScoreColor}
              />
            </div>

            <SiteRecommendations data={recommendationsData} isLoading={isLoadingRecs} />

            <IssuesDetails issues={data.issues} />
          </main>
        )}
      </div>
    </div>
  );
};

export default Dashboard;