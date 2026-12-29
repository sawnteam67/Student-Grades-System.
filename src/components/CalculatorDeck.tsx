import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileBarChart2,
  Play,
  XCircle,
} from 'lucide-react';
import type { PythonSessionState } from '../types';

interface CalculatorDeckProps {
  session: PythonSessionState | null;
  isLoading: boolean;
  loadingMessage: string | null;
  networkError: string | null;
  onSubmitInput: (value: string) => Promise<void>;
  onRunDemo: () => Promise<void>;
  onReset: () => Promise<void>;
  onOpenReport: () => void;
}

export function CalculatorDeck({
  session,
  isLoading,
  loadingMessage,
  networkError,
  onSubmitInput,
  onRunDemo,
  onReset,
  onOpenReport,
}: CalculatorDeckProps) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (session && session.phase !== 'complete' && !isLoading) {
      inputRef.current?.focus();
    }
  }, [session?.phase, session?.nextStudentNumber, session?.lastError, isLoading]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || session.phase === 'complete' || isLoading) return;
    const submitted = inputValue;
    setInputValue('');
    await onSubmitInput(submitted);
  };

  const phaseTitle =
    session?.phase === 'count'
      ? 'الخطوة 1: عدد الطلاب'
      : session?.phase === 'grade'
        ? `الخطوة 2: درجة الطالب رقم ${session.nextStudentNumber ?? ''} من ${session.studentCount ?? ''}`
        : session?.phase === 'complete'
          ? 'اكتمل إدخال الدرجات'
          : 'الخطوة 1: عدد الطلاب';

  const placeholderText =
    session?.phase === 'grade' ? 'مثال: 85.5' : 'مثال: 5';

  const submitButtonLabel = !session
    ? isLoading
      ? 'جاري التجهيز...'
      : 'التالي'
    : isLoading
      ? 'جاري الحساب...'
      : session.phase === 'count'
        ? 'التالي'
        : 'إضافة الدرجة';

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">{phaseTitle}</h2>
          {session?.studentCount && (
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              الإجمالي: {session.studentCount} طالب
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {session?.phase === 'complete'
            ? 'تم احتساب جميع النتائج والإحصائيات وأصبح التقرير النهائي جاهزًا للعرض.'
            : session?.phase === 'grade'
              ? 'أدخل درجة الطالب من 0 إلى 100 لعرض حالته مباشرة.'
              : 'أدخل عدد الطلاب ثم انتقل لإدخال الدرجات.'}
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-between px-4 py-5 sm:px-6 sm:py-6">
        <div>
          {networkError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{networkError}</span>
              </div>
              <button
                type="button"
                onClick={onReset}
                disabled={isLoading}
                className="shrink-0 cursor-pointer font-semibold text-red-800 underline underline-offset-2 hover:text-red-950"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {session?.phase !== 'complete' ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="grade-input"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  {session?.currentPrompt || loadingMessage || 'جاري تجهيز النظام...'}
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    ref={inputRef}
                    id="grade-input"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    dir="ltr"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={!session || isLoading}
                    placeholder={placeholderText}
                    className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 tabular-nums transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
                  />
                  <button
                    type="submit"
                    disabled={!session || isLoading}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>{submitButtonLabel}</span>
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {session?.phase === 'grade'
                    ? 'تقبل الدرجات الصحيحة والعشرية من 0 إلى 100.'
                    : 'يرجى إدخال عدد صحيح أكبر من صفر.'}
                </p>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">تم حساب جميع النتائج بنجاح</p>
                  <p className="mt-1 text-emerald-800">
                    يمكنك الانتقال إلى التقرير النهائي للاطلاع على الإحصائيات الكاملة وطباعتها.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  <FileBarChart2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>عرض التقرير النهائي</span>
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  disabled={isLoading}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                  <span>حساب جديد</span>
                </button>
              </div>
            </div>
          )}

          {session?.lastError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <p className="font-medium">{session.lastError}</p>
            </div>
          )}

          {session?.lastResult && !session.lastError && (
            <div
              className={`mt-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
                session.lastResult.status === 'ناجح'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-red-200 bg-red-50 text-red-950'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {session.lastResult.status === 'ناجح' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                )}
                <span>
                  الطالب رقم{' '}
                  <strong className="tabular-nums">{session.lastResult.studentNumber}</strong>:{' '}
                  <strong className="tabular-nums">{session.lastResult.grade}</strong>
                </span>
              </div>
              <span className="font-bold">{session.lastResult.status}</span>
            </div>
          )}
        </div>

        <div className="mt-8 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-500">تعبئة مثال جاهز للتجربة</p>
            <button
              type="button"
              onClick={onRunDemo}
              disabled={isLoading}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>تجربة 5 طلاب</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
