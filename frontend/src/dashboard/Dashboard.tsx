import { useState } from 'react';
import { useAnalyze } from './useAnalyze';
import { useRecommendations } from './useRecommendations';
import { DashboardHeader } from './DashboardHeader';
import { AnalyzedSite } from './AnalyzedSite';
import { ErrorMessage } from './ErrorMessage';
import { ScoreOverview } from './ScoreOverview';
import { CategoryChart } from './CategoryChart';
import { CategoryDetails } from './CategoryDetails';
import { SiteRecommendations } from './Recommendations';
import { IssuesDetails } from './IssuesDetails';
import { COLORS, getScoreColor } from './scoreColors';
import { toAnalyzableUrl } from './url';
import { getCategories } from './categories';

const Dashboard = () => {
  const [urlInput, setUrlInput] = useState('');
  const [isInvalidUrl, setIsInvalidUrl] = useState(false);
  const { data, isLoading, error, analyzeUrl } = useAnalyze();
  const { recommendationsData, isLoadingRecs } = useRecommendations(data?.id, data?.analyzed_at);

  const handleAnalyze = (input: string) => {
    if (isLoading) return true;
    const url = toAnalyzableUrl(input);
    setIsInvalidUrl(!url);
    if (url) analyzeUrl(url);
    return url !== null;
  };

  const categories = data ? getCategories(data.scores) : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader
          urlInput={urlInput}
          setUrlInput={setUrlInput}
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
          isInvalidUrl={isInvalidUrl}
        />

        <main>
          {error && <ErrorMessage error={error} />}

          {data && !error && (
            <div className="space-y-6">
              <AnalyzedSite
                url={data.url}
                analyzedAt={data.analyzed_at}
                isLoading={isLoading}
                onReanalyze={() => !isLoading && analyzeUrl(data.url, true)}
              />

              <ScoreOverview
                overallScore={data.scores.overall_score}
                totalIssues={data.total_issues}
                categories={categories}
                getScoreColor={getScoreColor}
                neutralColor={COLORS.neutral}
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <CategoryDetails categories={categories} getScoreColor={getScoreColor} />
                <CategoryChart categories={categories} getScoreColor={getScoreColor} />
              </div>

              <SiteRecommendations data={recommendationsData} isLoading={isLoadingRecs} />

              <IssuesDetails issues={data.issues} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;