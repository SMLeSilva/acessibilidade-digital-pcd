import { useRef, useState } from 'react';
import type { DashboardData, RecommendationsResponse } from './types';
import { API_URL } from './api';
import { AnalysisError, errorFromResponse } from './errorMessages';

export type Stage = 'waking' | 'analyzing' | 'finishing';

export interface AnalysisRun {
  url: string;
  force: boolean;
  stage: Stage;
  startedAt: number;
}

interface AnalysisResult {
  data: DashboardData;
  /** null quando a análise deu certo, mas as orientações não carregaram. */
  recommendations: RecommendationsResponse | null;
}

const WAKE_LIMIT_MS = 75_000;
const WAKE_RETRY_MS = 3_000;

/** O servidor gratuito dorme sem uso; espera ele responder antes de pedir a análise. */
const wakeServer = async (signal: AbortSignal) => {
  const deadline = Date.now() + WAKE_LIMIT_MS;
  while (true) {
    try {
      const response = await fetch(`${API_URL}/`, { signal });
      if (response.ok) return;
    } catch (err) {
      if (signal.aborted) throw err;
    }
    if (Date.now() > deadline) throw new AnalysisError('server_offline', 'sem resposta da API');
    await new Promise((resolve) => setTimeout(resolve, WAKE_RETRY_MS));
    signal.throwIfAborted();
  }
};

const requestAnalysis = async (url: string, force: boolean, signal: AbortSignal): Promise<DashboardData> => {
  const response = await fetch(`${API_URL}/api/analyze/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(force ? { url, force } : { url }),
    signal
  }).catch((err) => {
    if (signal.aborted) throw err;
    throw new AnalysisError('server_offline', 'a conexão com a API caiu durante a análise');
  });
  if (!response.ok) throw await errorFromResponse(response);
  return response.json();
};

const requestRecommendations = async (id: number, signal: AbortSignal): Promise<RecommendationsResponse | null> => {
  try {
    const response = await fetch(`${API_URL}/api/recommendations/${id}`, { signal });
    return response.ok ? await response.json() : null;
  } catch (err) {
    if (signal.aborted) throw err;
    return null;
  }
};

export const useAnalyze = () => {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [run, setRun] = useState<AnalysisRun | null>(null);
  const [error, setError] = useState<AnalysisError | null>(null);
  const [lastRequest, setLastRequest] = useState<{ url: string; force: boolean } | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const analyzeUrl = async (url: string, force = false) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;

    const startedAt = Date.now();
    const goTo = (stage: Stage) => setRun({ url, force, stage, startedAt });

    setError(null);
    setLastRequest({ url, force });
    goTo('waking');
    try {
      await wakeServer(signal);
      goTo('analyzing');
      const data = await requestAnalysis(url, force, signal);
      goTo('finishing');
      const recommendations = await requestRecommendations(data.id, signal);
      setResult({ data, recommendations });
      setRun(null);
    } catch (err) {
      if (signal.aborted) return; // uma nova tentativa já assumiu
      console.error(err);
      setError(err instanceof AnalysisError ? err : new AnalysisError('unknown', String(err)));
      setRun(null);
    }
  };

  const retry = () => {
    if (lastRequest) analyzeUrl(lastRequest.url, lastRequest.force);
  };

  return { result, run, error, analyzeUrl, retry };
};
