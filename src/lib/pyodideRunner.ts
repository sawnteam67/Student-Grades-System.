import type { PythonSessionState, TranscriptLine } from '../types';
import { appendChunkToTranscript, buildStateFromOutput } from './parsePythonOutput';

const PYODIDE_CDNS = [
  {
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/',
    scriptURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js',
  },
  {
    indexURL: 'https://unpkg.com/pyodide@0.27.5/',
    scriptURL: 'https://unpkg.com/pyodide@0.27.5/pyodide.js',
  },
];

const SCRIPT_TIMEOUT_MS = 25000;
const INIT_TIMEOUT_MS = 45000;
const MAX_INPUT_LENGTH = 64;
const MAX_HISTORY_LENGTH = 500;

interface PyProxyLike {
  destroy?: () => void;
}

interface PyodideInstance {
  globals: {
    set: (key: string, value: unknown) => void;
    delete: (key: string) => void;
  };
  runPythonAsync: (code: string) => Promise<unknown>;
  toPy: (value: unknown) => PyProxyLike;
}

declare global {
  interface Window {
    loadPyodide?: (options: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let pyodidePromise: Promise<PyodideInstance> | null = null;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function loadScriptWithTimeout(src: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (typeof window.loadPyodide === 'function') {
        resolve();
        return;
      }
      const timer = setTimeout(() => {
        existing.remove();
        reject(new Error('انتهت مهلة تحميل محرك التشغيل.'));
      }, timeoutMs);
      existing.addEventListener(
        'load',
        () => {
          clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
      existing.addEventListener(
        'error',
        () => {
          clearTimeout(timer);
          existing.remove();
          reject(new Error('تعذر تحميل محرك التشغيل.'));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';

    const timer = setTimeout(() => {
      script.remove();
      reject(new Error('انتهت مهلة تحميل محرك التشغيل.'));
    }, timeoutMs);

    script.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error('تعذر تحميل محرك التشغيل.'));
    };

    document.head.appendChild(script);
  });
}

async function getPyodide(onStatus?: (message: string) => void): Promise<PyodideInstance> {
  if (typeof WebAssembly !== 'object' || typeof WebAssembly.instantiate !== 'function') {
    throw new Error('المتصفح الحالي لا يدعم تشغيل النظام، يرجى فتح الرابط عبر Chrome أو Safari.');
  }

  if (!pyodidePromise) {
    onStatus?.('جاري تجهيز النظام للمرة الأولى، قد يستغرق ذلك بضع ثوانٍ...');
    pyodidePromise = (async () => {
      let lastErr: unknown = null;
      for (const cdn of PYODIDE_CDNS) {
        try {
          await loadScriptWithTimeout(cdn.scriptURL, SCRIPT_TIMEOUT_MS);
          if (typeof window.loadPyodide !== 'function') {
            throw new Error('تعذر تهيئة محرك التشغيل.');
          }
          const instance = await withTimeout(
            window.loadPyodide({ indexURL: cdn.indexURL }),
            INIT_TIMEOUT_MS,
            'انتهت مهلة تهيئة محرك التشغيل، يرجى التحقق من اتصال الإنترنت والمحاولة مجددًا.',
          );
          return instance;
        } catch (err) {
          lastErr = err;
        }
      }
      throw lastErr instanceof Error
        ? lastErr
        : new Error('تعذر تحميل محرك التشغيل، يرجى التحقق من اتصال الإنترنت ثم إعادة المحاولة.');
    })().catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  return pyodidePromise;
}

function sanitizeLine(raw: string): string {
  return raw.replace(/[\r\n\0]/g, '').trim().slice(0, MAX_INPUT_LENGTH);
}

const PYTHON_HARNESS = `
import builtins
import io
import json
import sys

class _NeedInput(BaseException):
    pass

_inputs = list(_raw_inputs)
_idx = 0
_all_chunks = []
_pending_chunks = []
_last_step_chunks = []
_in_last_step = False
_transcript_items = []
_closed = False

_real_input = builtins.input
_real_stdout = sys.stdout

class _CaptureStdout(io.StringIO):
    def write(self, s):
        if s:
            _all_chunks.append(s)
            _pending_chunks.append(s)
            if _in_last_step:
                _last_step_chunks.append(s)
        return len(s)

    def flush(self):
        pass

def _flush_pending_to_transcript():
    text = "".join(_pending_chunks)
    _pending_chunks.clear()
    if not text:
        return
    _transcript_items.append(["out", text])

def _fake_input(prompt=""):
    global _idx, _in_last_step
    if prompt:
        sys.stdout.write(str(prompt))
    _flush_pending_to_transcript()
    if _idx >= len(_inputs):
        raise _NeedInput()
    val = _inputs[_idx]
    _in_last_step = (_idx == len(_inputs) - 1)
    if _in_last_step:
        _last_step_chunks.clear()
    _idx += 1
    _transcript_items.append(["in", val])
    return val

sys.stdout = _CaptureStdout()
builtins.input = _fake_input

try:
    _ns = {"__name__": "__main__"}
    exec(compile(_source_code, "student_grade_calculator.py", "exec"), _ns)
    _closed = True
except _NeedInput:
    _closed = False
finally:
    _flush_pending_to_transcript()
    builtins.input = _real_input
    sys.stdout = _real_stdout

_result_json = json.dumps({
    "rawOutput": "".join(_all_chunks),
    "lastStepOutput": "".join(_last_step_chunks),
    "transcriptItems": _transcript_items,
    "closed": _closed,
}, ensure_ascii=False)
_result_json
`;

interface HarnessResult {
  rawOutput: string;
  lastStepOutput: string;
  transcriptItems: Array<['out' | 'in', string]>;
  closed: boolean;
}

/**
 * Executes the exact unmodified student_grade_calculator.py inside real CPython (Pyodide WebAssembly).
 * Zero arithmetic, validation, or grading logic runs in JavaScript.
 */
export async function executePythonInBrowser(
  sourceCode: string,
  rawInputs: string[],
  sessionId = 'browser-python',
  onStatus?: (message: string) => void,
): Promise<PythonSessionState> {
  const safeInputs = rawInputs.slice(0, MAX_HISTORY_LENGTH).map(sanitizeLine);
  const normalizedSource = sourceCode.replace(/\r\n/g, '\n');
  const pyodide = await getPyodide(onStatus);

  const pyInputs = pyodide.toPy(safeInputs);
  pyodide.globals.set('_source_code', normalizedSource);
  pyodide.globals.set('_raw_inputs', pyInputs);

  let jsonStr: string;
  try {
    jsonStr = String(await pyodide.runPythonAsync(PYTHON_HARNESS));
  } finally {
    try {
      pyInputs.destroy?.();
    } catch {
      // Ignore proxy destroy errors.
    }
    try {
      pyodide.globals.delete('_source_code');
      pyodide.globals.delete('_raw_inputs');
    } catch {
      // Ignore cleanup errors.
    }
  }

  const result = JSON.parse(jsonStr) as HarnessResult;

  const transcript: TranscriptLine[] = [];
  for (const [kind, text] of result.transcriptItems) {
    if (kind === 'in') {
      transcript.push({ kind: 'input', text: text || '(إدخال فارغ)' });
    } else {
      appendChunkToTranscript(transcript, text);
    }
  }

  const lastStepLines = result.lastStepOutput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const lastError =
    safeInputs.length > 0
      ? (lastStepLines.find((line) => line.startsWith('خطأ في الإدخال:')) ?? null)
      : null;

  const lastResultStartIdx =
    safeInputs.length > 0 ? lastStepLines.findIndex((l) => l.startsWith('نتيجة الطالب رقم:')) : -1;

  const state = buildStateFromOutput(
    sessionId,
    result.rawOutput,
    transcript,
    result.closed,
    lastError,
    null,
    safeInputs.length > 0 && lastError === null,
    safeInputs,
  );

  if (lastResultStartIdx >= 0 && !lastError && state.students.length > 0) {
    state.lastResult = state.students[state.students.length - 1];
  }

  return state;
}
