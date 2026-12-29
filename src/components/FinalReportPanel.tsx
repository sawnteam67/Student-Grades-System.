import { ArrowRight, CheckCircle2, FileBarChart2, Printer, RotateCcw, XCircle } from 'lucide-react';
import type { FinalReport, StudentEntry } from '../types';

interface FinalReportPanelProps {
  report: FinalReport | null;
  students: StudentEntry[];
  onReset: () => void;
  onBackToCalculator: () => void;
}

export function FinalReportPanel({
  report,
  students,
  onReset,
  onBackToCalculator,
}: FinalReportPanelProps) {
  const passedFlex = report ? Math.max(0, Number(report.passedCount)) : 0;
  const failedFlex = report ? Math.max(0, Number(report.failedCount)) : 0;

  return (
    <section aria-label="التقرير النهائي" className="space-y-6">
      <div className="print-only-report rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">التقرير النهائي</h2>
            <p className="mt-1 text-sm text-slate-600">
              ملخص النتائج والإحصائيات الكاملة للطلاب.
            </p>
          </div>
          {report && (
            <div className="no-print flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>طباعة التقرير</span>
              </button>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>حساب جديد</span>
              </button>
            </div>
          )}
        </div>

        {!report ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <FileBarChart2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-800">التقرير النهائي غير جاهز بعد</h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
              أكمل إدخال درجات جميع الطلاب في الحاسبة لعرض الإحصائيات والنتائج النهائية هنا.
            </p>
            <button
              type="button"
              onClick={onBackToCalculator}
              className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
            >
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الانتقال إلى الحاسبة</span>
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-6 sm:grid-cols-4">
              <div className="px-2 py-1 sm:px-4 sm:py-2">
                <p className="text-xs font-medium text-slate-500">عدد الطلاب</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {report.studentCount}
                </p>
              </div>
              <div className="px-2 py-1 sm:px-4 sm:py-2">
                <p className="text-xs font-medium text-slate-500">مجموع الدرجات</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {report.totalGrades}
                </p>
              </div>
              <div className="px-2 py-1 sm:px-4 sm:py-2">
                <p className="text-xs font-medium text-slate-500">المتوسط</p>
                <p className="mt-1.5 text-2xl font-bold text-blue-700 tabular-nums">
                  {report.averageGrade}
                </p>
              </div>
              <div className="px-2 py-1 sm:px-4 sm:py-2">
                <p className="text-xs font-medium text-slate-500">التقدير العام</p>
                <p className="mt-1.5 text-xl font-bold text-slate-900">{report.classRating}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6">
              <div className="rounded-lg bg-slate-50 px-4 py-4">
                <p className="text-xs font-medium text-slate-500">أعلى درجة</p>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {report.highestGrade}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 px-4 py-4">
                <p className="text-xs font-medium text-slate-500">أقل درجة</p>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {report.lowestGrade}
                </p>
              </div>
              <div className="rounded-lg bg-emerald-50 px-4 py-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>عدد الناجحين</span>
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-900 tabular-nums">
                  {report.passedCount}
                </p>
              </div>
              <div className="rounded-lg bg-red-50 px-4 py-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>عدد الراسبين</span>
                </p>
                <p className="mt-1 text-xl font-bold text-red-900 tabular-nums">
                  {report.failedCount}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
                <span className="text-emerald-800 tabular-nums">
                  الناجحون: {report.passedCount}
                </span>
                <span className="text-red-800 tabular-nums">
                  الراسبون: {report.failedCount}
                </span>
              </div>
              <div
                className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
                role="img"
                aria-label={`توزيع النتائج: ${report.passedCount} ناجح و ${report.failedCount} راسب`}
              >
                {passedFlex > 0 && (
                  <div className="bg-emerald-600" style={{ flexGrow: passedFlex }} />
                )}
                {failedFlex > 0 && (
                  <div className="bg-red-500" style={{ flexGrow: failedFlex }} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {report && students.length > 0 && (
        <div className="print-only-report overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-base font-semibold text-slate-900">كشف درجات الطلاب</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th scope="col" className="px-6 py-3.5">
                    رقم الطالب
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    الدرجة (من 100)
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    الحالة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const isPassed = student.status === 'ناجح';
                  return (
                    <tr key={student.studentNumber}>
                      <td className="px-6 py-3.5 font-medium text-slate-900 tabular-nums">
                        طالب {student.studentNumber}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-base font-medium text-slate-900 tabular-nums">
                        {student.grade}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            isPassed ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isPassed ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>{student.status}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
