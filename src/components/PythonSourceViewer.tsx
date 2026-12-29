import type { ReactNode } from 'react';
import { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import type { PythonSourcePayload } from '../types';

interface PythonSourceViewerProps {
  source: PythonSourcePayload | null;
  error: string | null;
}

const KEYWORDS = new Set([
  'def',
  'return',
  'while',
  'for',
  'in',
  'if',
  'elif',
  'else',
  'try',
  'except',
  'True',
  'False',
  'and',
  'or',
  'not',
]);

const BUILTINS = new Set(['print', 'input', 'int', 'float', 'range', 'format']);

function highlightPythonLine(line: string, inDocstring: boolean): {
  node: ReactNode;
  nextInDocstring: boolean;
} {
  const trimmed = line.trim();

  if (trimmed.startsWith('"""') && trimmed.endsWith('"""') && trimmed.length >= 6) {
    return { node: <span className="text-sky-300">{line}</span>, nextInDocstring: inDocstring };
  }
  if (trimmed.startsWith('"""')) {
    return {
      node: <span className="text-sky-300">{line}</span>,
      nextInDocstring: !inDocstring,
    };
  }
  if (inDocstring) {
    return { node: <span className="text-sky-300">{line}</span>, nextInDocstring: true };
  }
  if (trimmed.startsWith('#')) {
    return { node: <span className="text-slate-400">{line}</span>, nextInDocstring: false };
  }

  const tokens = line.split(/("[^"]*"|\b[A-Za-z_][A-Za-z0-9_]*\b)/g);
  return {
    node: (
      <>
        {tokens.map((token, idx) => {
          if (!token) return null;
          if (token.startsWith('"') && token.endsWith('"')) {
            return (
              <span key={idx} className="text-emerald-300">
                {token}
              </span>
            );
          }
          if (KEYWORDS.has(token)) {
            return (
              <span key={idx} className="font-medium text-blue-300">
                {token}
              </span>
            );
          }
          if (BUILTINS.has(token)) {
            return (
              <span key={idx} className="text-amber-200">
                {token}
              </span>
            );
          }
          return <span key={idx}>{token}</span>;
        })}
      </>
    ),
    nextInDocstring: false,
  };
}

export function PythonSourceViewer({ source, error }: PythonSourceViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!source) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(source.code);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = source.code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = source.code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  };

  const handleDownload = () => {
    if (!source) return;
    const blob = new Blob([source.code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = source.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderedLines: ReactNode[] = [];
  if (source) {
    let inDocstring = false;
    const lines = source.code.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const { node, nextInDocstring } = highlightPythonLine(lines[i], inDocstring);
      inDocstring = nextInDocstring;
      renderedLines.push(
        <div key={i} className="flex">
          <span className="w-10 shrink-0 select-none pl-2 pr-3 text-right text-slate-500 tabular-nums">
            {i + 1}
          </span>
          <span className="whitespace-pre text-slate-100">{node}</span>
        </div>,
      );
    }
  }

  return (
    <section id="python-code" className="scroll-mt-24">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <FileCode2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">كود Python</h2>
              <p className="mt-1 truncate text-sm text-slate-600">
                <span className="font-mono text-xs text-slate-800" dir="ltr">
                  {source?.filename ?? 'student_grade_calculator.py'}
                </span>
                {source && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-slate-300">
                      ·
                    </span>
                    <span className="tabular-nums">{source.lineCount} سطرًا</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!source}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-700">تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>نسخ الكود</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!source}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>تحميل ملف .py</span>
            </button>
          </div>
        </div>

        {error ? (
          <div className="p-6 text-sm text-red-700">{error}</div>
        ) : !source ? (
          <div className="p-6 text-sm text-slate-500">جاري تحميل ملف Python البرمجي...</div>
        ) : (
          <div
            className="max-h-[540px] overflow-auto bg-slate-950 p-5 font-mono text-[13px] leading-6"
            dir="ltr"
          >
            {renderedLines}
          </div>
        )}
      </div>
    </section>
  );
}
