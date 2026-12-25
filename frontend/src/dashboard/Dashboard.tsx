import { useState } from 'react';
import { useAnalyze } from './useAnalyze';
import { DashboardHeader } from './DashboardHeader';
import { AnalysisProgress } from './AnalysisProgress';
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
  const { result, run, error, analyzeUrl, retry } = useAnalyze();

  const handleAnalyze = (input: string) => {
    if (run) return true;
    const url = toAnalyzableUrl(input);
    setIsInvalidUrl(!url);
    if (url) analyzeUrl(url);
    return url !== null;
  };

  const renderContent = () => {
    if (run) return <AnalysisProgress key={run.startedAt} run={run} onRetry={retry} />;
    if (error) return <ErrorMessage error={error} onRetry={retry} />;
    if (!result) return null;

    const { data, recommendations } = result;
    const categories = getCategories(data.scores);

    return (
      <div className="space-y-6">
        <AnalyzedSite url={data.url} analyzedAt={data.analyzed_at} onReanalyze={() => analyzeUrl(data.url, true)} />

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

        <SiteRecommendations data={recommendations} />

        <IssuesDetails issues={data.issues} />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-8 font-sans">
      {result && !run && !error && (
        <a
          href="#resultado"
          className="sr-only focus:not-sr-only focus:inline-block focus:mb-4 focus:px-4 focus:py-2 focus:bg-white focus:text-[#00509d] focus:font-medium focus:underline"
        >
          Pular para o resultado
        </a>
      )}
      <div className="max-w-7xl mx-auto">
        <DashboardHeader
          urlInput={urlInput}
          setUrlInput={setUrlInput}
          onAnalyze={handleAnalyze}
          isLoading={run !== null}
          isInvalidUrl={isInvalidUrl}
        />

        <main id="resultado" tabIndex={-1}>{renderContent()}</main>
      </div>
    </div>
  );
};

export default Dashboard;
