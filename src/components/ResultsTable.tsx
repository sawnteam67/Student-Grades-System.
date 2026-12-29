import { CheckCircle2, ClipboardList, XCircle } from 'lucide-react';
import type { StudentEntry } from '../types';

interface ResultsTableProps {
  students: StudentEntry[];
  expectedCount: string | null;
}

export function ResultsTable({ students, expectedCount }: ResultsTableProps) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">جدول نتائج الطلاب</h2>
          <p className="mt-1 text-sm text-slate-600">
            عرض درجة كل طالب وحالة النجاح أو الرسوب فور إدخالها.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {expectedCount
            ? `تم إدخال ${students.length} من ${expectedCount}`
            : `العدد الحالي: ${students.length}`}
        </span>
      </div>

      {students.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">لا توجد نتائج مسجلة بعد</h3>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
            ابدأ بإدخال عدد الطلاب ثم درجاتهم في النموذج المقابل لعرض النتائج هنا مباشرة.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto">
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
                  <tr
                    key={student.studentNumber}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900 tabular-nums">
                      طالب {student.studentNumber}
                    </td>
                    <td className="px-6 py-4 font-mono text-base font-medium text-slate-900 tabular-nums">
                      {student.grade}
                    </td>
                    <td className="px-6 py-4">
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
      )}

      <div className="border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500">
        ناجح: 60 فأكثر · راسب: أقل من 60
      </div>
    </div>
  );
}
