import { useCallback, useEffect, useRef, useState } from 'react';
import rawPythonSource from '../python/student_grade_calculator.py?raw';
import { CalculatorDeck } from './components/CalculatorDeck';
import { FinalReportPanel } from './components/FinalReportPanel';
import { Header } from './components/Header';
import type { ActiveTab } from './components/Header';
import { PythonSourceViewer } from './components/PythonSourceViewer';
import { ResultsTable } from './components/ResultsTable';
import { executePythonInBrowser } from './lib/pyodideRunner';
import type { PythonSessionState, PythonSourcePayload } from './types';

type ExecutionEngine = 'server' | 'browser';

const DEMO_VALID_INPUTS = ['5', '96', '82.5', '60', '45', '74'];

function buildBundledSource(): PythonSourcePayload {
  return {
    filename: 'student_grade_calculator.py',
    path: 'python/student_grade_calculator.py',
    code: rawPythonSource,
    lineCount: rawPythonSource.split(/\r?\n/).length,
  };
}

function shouldFallbackToBrowser(status: number, errorMessage?: string): boolean {
  if ([404, 405, 500, 502, 503, 504].includes(status)) return true;
  if (!errorMessage) return false;
  return (
    errorMessage.includes('PYTHON_UNAVAILABLE') ||
    errorMessage.includes('ENOENT') ||
    errorMessage.includes('python3')
  );
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [session, setSession] = useState<PythonSessionState | null>(null);
  const [source, setSource] = useState<PythonSourcePayload>(() => buildBundledSource());
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const engineRef = useRef<ExecutionEngine>('browser');
  const sourceRef = useRef<string>(rawPythonSource);

  const runViaBrowser = useCallback(async (inputs: string[], sessionId?: string) => {
    return executePythonInBrowser(
      sourceRef.current,
      inputs,
      sessionId ?? 'browser-python',
      (msg) => setLoadingMessage(msg),
    );
  }, []);

  const executeSequence = useCallback(
    async (
      endpoint: '/api/session/start' | '/api/session/input' | '/api/session/reset' | '/api/run-demo',
      body: Record<string, unknown>,
      browserInputs: string[],
    ): Promise<PythonSessionState> => {
      if (engineRef.current === 'server') {
        try {
          const response = await fetchWithTimeout(
            endpoint,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            },
            8000,
          );
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            if (
              data?.pythonUnavailable === true ||
              shouldFallbackToBrowser(
                response.status,
                typeof data?.error === 'string' ? data.error : undefined,
              )
            ) {
              engineRef.current = 'browser';
              return runViaBrowser(browserInputs);
            }
            throw new Error(data?.error || 'تعذر معالجة الطلب.');
          }
          return data as PythonSessionState;
        } catch (err) {
          const isTimeout = err instanceof DOMException && err.name === 'AbortError';
          if (
            isTimeout ||
            err instanceof TypeError ||
            shouldFallbackToBrowser(0, err instanceof Error ? err.message : undefined)
          ) {
            engineRef.current = 'browser';
            return runViaBrowser(browserInputs);
          }
          throw err;
        }
      }

      return runViaBrowser(browserInputs);
    },
    [runViaBrowser],
  );

  const startNewSession = useCallback(async () => {
    setIsLoading(true);
    setNetworkError(null);
    setLoadingMessage('جاري تجهيز النظام...');
    try {
      const state = await executeSequence('/api/session/start', {}, []);
      setSession(state);
    } catch (err) {
      setNetworkError(
        err instanceof Error ? err.message : 'تعذر بدء الجلسة، يرجى المحاولة مجددًا.',
      );
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  }, [executeSequence]);

  useEffect(() => {
    let active = true;

    (async () => {
      setIsLoading(true);
      setNetworkError(null);
      setLoadingMessage('جاري تجهيز النظام...');
      try {
        // Keep bundled source synced from /api/source when server is reachable.
        fetchWithTimeout('/api/source', {}, 5000)
          .then(async (res) => {
            if (!res.ok) return;
            const data = (await res.json()) as PythonSourcePayload;
            if (active && data?.code) {
              sourceRef.current = data.code;
              setSource(data);
            }
          })
          .catch(() => {
            // Bundled Python source is already loaded.
          });

        // Probe server Python availability with timeout; fall back transparently to browser engine.
        let useServer = false;
        try {
          const healthRes = await fetchWithTimeout('/api/health', {}, 4000);
          if (healthRes.ok) {
            const health = (await healthRes.json()) as { pythonAvailable?: boolean };
            useServer = health.pythonAvailable === true;
          }
        } catch {
          useServer = false;
        }

        engineRef.current = useServer ? 'server' : 'browser';
        const initialState = await executeSequence('/api/session/start', {}, []);
        if (active) {
          setSession(initialState);
        }
      } catch (err) {
        if (active) {
          setNetworkError(
            err instanceof Error ? err.message : 'تعذر تشغيل النظام، يرجى المحاولة مجددًا.',
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
          setLoadingMessage(null);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [executeSequence]);

  const handleSubmitInput = useCallback(
    async (value: string) => {
      setIsLoading(true);
      setNetworkError(null);
      const history = session?.inputs ?? [];
      try {
        const state = await executeSequence(
          '/api/session/input',
          { sessionId: session?.sessionId, history, value },
          [...history, value],
        );
        setSession(state);
      } catch (err) {
        setNetworkError(
          err instanceof Error ? err.message : 'حدث خطأ أثناء إرسال القيمة.',
        );
      } finally {
        setIsLoading(false);
        setLoadingMessage(null);
      }
    },
    [executeSequence, session?.inputs, session?.sessionId],
  );

  const handleRunDemo = useCallback(async () => {
    setIsLoading(true);
    setNetworkError(null);
    try {
      const state = await executeSequence(
        '/api/run-demo',
        { mode: 'valid' },
        DEMO_VALID_INPUTS,
      );
      setSession(state);
    } catch (err) {
      setNetworkError(
        err instanceof Error ? err.message : 'تعذر تحميل المثال، يرجى المحاولة مجددًا.',
      );
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  }, [executeSequence]);

  const handleReset = useCallback(async () => {
    setActiveTab('calculator');
    await startNewSession();
  }, [startNewSession]);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewSession={handleReset}
        isBusy={isLoading}
        hasReport={Boolean(session?.finalReport)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        {activeTab === 'calculator' && (
          <>
            <section className="max-w-2xl">
              <h1 className="text-balance text-2xl font-bold leading-tight text-slate-900 sm:text-4xl">
                نظام حساب درجات الطلاب
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:mt-2.5 sm:text-base">
                نظام لإدخال درجات الطلاب وحساب النتائج والإحصائيات.
              </p>
            </section>

            <section className="grid items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="min-w-0 lg:col-span-5">
                <CalculatorDeck
                  session={session}
                  isLoading={isLoading}
                  loadingMessage={loadingMessage}
                  networkError={networkError}
                  onSubmitInput={handleSubmitInput}
                  onRunDemo={handleRunDemo}
                  onReset={handleReset}
                  onOpenReport={() => setActiveTab('report')}
                />
              </div>
              <div className="min-w-0 lg:col-span-7">
                <ResultsTable
                  students={session?.students ?? []}
                  expectedCount={session?.studentCount ?? null}
                />
              </div>
            </section>
          </>
        )}

        {activeTab === 'report' && (
          <FinalReportPanel
            report={session?.finalReport ?? null}
            students={session?.students ?? []}
            onReset={handleReset}
            onBackToCalculator={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'code' && (
          <PythonSourceViewer source={source} error={null} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-700">نظام حساب درجات الطلاب</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              <span className="font-medium text-slate-700">فريق العمل:</span>{' '}
              أسيل الصاعدي - أريام المضيبري
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className="cursor-pointer font-medium text-blue-700 transition-colors hover:text-blue-800"
          >
            كود Python
          </button>
        </div>
      </footer>
    </div>
  );
}
