import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { FileUpload } from './components/FileUpload';
import { LoadingState } from './components/LoadingState';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { analyzeResumeFile, MOCK_SAMPLE_ANALYSIS } from './services/api';
import type { AnalyzeResponse } from './types/resume';

function App() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isApiDone, setIsApiDone] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingResult, setPendingResult] = useState<AnalyzeResponse | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeResponse | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const handleAnalyzeFile = async (file: File) => {
    setIsLoading(true);
    setIsApiDone(false);
    setPendingResult(null);
    setErrorMessage(null);

    try {
      const response = await analyzeResumeFile(file);
      setPendingResult(response);
      setIsApiDone(true);
    } catch (err: unknown) {
      setIsLoading(false);
      setIsApiDone(false);
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Could not connect to the analysis server. Check that the backend is running.');
      }
    }
  };

  const handleUseSample = () => {
    setIsLoading(true);
    setIsApiDone(false);
    setPendingResult(null);
    setErrorMessage(null);

    setTimeout(() => {
      setPendingResult(MOCK_SAMPLE_ANALYSIS);
      setIsApiDone(true);
    }, 1500);
  };

  const handleLoadingComplete = () => {
    if (pendingResult) {
      setAnalysisResult(pendingResult);
    }
    setIsLoading(false);
    setIsApiDone(false);
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setPendingResult(null);
    setIsLoading(false);
    setIsApiDone(false);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink font-sans">
      <Navbar
        onReset={handleReset}
        showReset={Boolean(analysisResult) && !isLoading}
      />

      <main className={`w-full flex-1 flex flex-col ${isLoading ? 'items-center justify-center' : ''}`}>
        {isLoading ? (
          <LoadingState
            isApiDone={isApiDone}
            onComplete={handleLoadingComplete}
          />
        ) : analysisResult ? (
          <AnalysisDashboard
            filename={analysisResult.filename}
            data={analysisResult.data}
            onReset={handleReset}
          />
        ) : (
          <FileUpload
            onAnalyzeFile={handleAnalyzeFile}
            onUseSample={handleUseSample}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        )}
      </main>
    </div>
  );
}

export default App;
