import type {
  FinalReport,
  PythonSessionState,
  SessionPhase,
  StudentEntry,
  TranscriptLine,
} from '../types';

export function isPromptLine(line: string): boolean {
  const trimmed = line.trim();
  return (
    trimmed === 'أدخل عدد الطلاب (عدد صحيح أكبر من صفر):' ||
    /^أدخل درجة الطالب رقم \d+ \(من 0 إلى 100\):$/.test(trimmed)
  );
}

export function classifyOutputLine(line: string, inReport: boolean): TranscriptLine['kind'] {
  if (line.startsWith('خطأ في الإدخال:')) return 'error';
  if (isPromptLine(line)) return 'prompt';
  if (inReport) return 'report';
  if (
    line.startsWith('نتيجة الطالب رقم:') ||
    line.startsWith('الدرجة:') ||
    line.startsWith('الحالة:') ||
    line.startsWith('تم قبول عدد الطلاب:')
  ) {
    return 'result';
  }
  return 'system';
}

export function appendChunkToTranscript(transcript: TranscriptLine[], chunk: string): void {
  const lines = chunk.split(/\r?\n/);
  let inReport = transcript.some((item) => item.text === 'التقرير النهائي لدرجات الطلاب');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line === 'التقرير النهائي لدرجات الطلاب') {
      inReport = true;
    }
    transcript.push({
      kind: classifyOutputLine(line, inReport),
      text: line,
    });
  }
}

/**
 * Extracts structured display fields verbatim from Python's printed output.
 * Zero arithmetic, validation, or grading logic runs in JavaScript/TypeScript.
 */
export function buildStateFromOutput(
  sessionId: string,
  rawOutput: string,
  transcript: TranscriptLine[],
  closed: boolean,
  lastError: string | null,
  lastResult: StudentEntry | null,
  lastInputAccepted: boolean,
  inputs: string[],
): PythonSessionState {
  const lines = rawOutput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  let studentCount: string | null = null;
  let currentPrompt = '';
  let nextStudentNumber: number | null = null;
  const students: StudentEntry[] = [];
  let finalReport: FinalReport | null = null;

  let inReport = false;
  const reportDraft: Partial<FinalReport> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line === 'التقرير النهائي لدرجات الطلاب') {
      inReport = true;
      continue;
    }

    if (inReport) {
      if (line.startsWith('عدد الطلاب:')) {
        reportDraft.studentCount = line.replace('عدد الطلاب:', '').trim();
      } else if (line.startsWith('مجموع الدرجات:')) {
        reportDraft.totalGrades = line.replace('مجموع الدرجات:', '').trim();
      } else if (line.startsWith('المتوسط:')) {
        reportDraft.averageGrade = line.replace('المتوسط:', '').trim();
      } else if (line.startsWith('أعلى درجة:')) {
        reportDraft.highestGrade = line.replace('أعلى درجة:', '').trim();
      } else if (line.startsWith('أقل درجة:')) {
        reportDraft.lowestGrade = line.replace('أقل درجة:', '').trim();
      } else if (line.startsWith('عدد الناجحين:')) {
        reportDraft.passedCount = line.replace('عدد الناجحين:', '').trim();
      } else if (line.startsWith('عدد الراسبين:')) {
        reportDraft.failedCount = line.replace('عدد الراسبين:', '').trim();
      } else if (line.startsWith('التقدير العام للشعبة:')) {
        reportDraft.classRating = line.replace('التقدير العام للشعبة:', '').trim();
      }
      continue;
    }

    if (line.startsWith('تم قبول عدد الطلاب:')) {
      studentCount = line.replace('تم قبول عدد الطلاب:', '').trim();
    } else if (line.startsWith('نتيجة الطالب رقم:')) {
      const studentNumber = line.replace('نتيجة الطالب رقم:', '').trim();
      const gradeLine = lines[i + 1] ?? '';
      const statusLine = lines[i + 2] ?? '';
      if (gradeLine.startsWith('الدرجة:') && statusLine.startsWith('الحالة:')) {
        students.push({
          studentNumber,
          grade: gradeLine.replace('الدرجة:', '').trim(),
          status: statusLine.replace('الحالة:', '').trim(),
        });
        i += 2;
      }
    } else if (isPromptLine(line)) {
      currentPrompt = line;
    }
  }

  if (
    inReport &&
    reportDraft.studentCount !== undefined &&
    reportDraft.totalGrades !== undefined &&
    reportDraft.averageGrade !== undefined &&
    reportDraft.highestGrade !== undefined &&
    reportDraft.lowestGrade !== undefined &&
    reportDraft.passedCount !== undefined &&
    reportDraft.failedCount !== undefined &&
    reportDraft.classRating !== undefined
  ) {
    finalReport = reportDraft as FinalReport;
  }

  let phase: SessionPhase = 'count';
  if (finalReport || closed) {
    phase = 'complete';
    currentPrompt = '';
  } else {
    const gradePromptMatch = /^أدخل درجة الطالب رقم (\d+) \(من 0 إلى 100\):$/.exec(
      currentPrompt,
    );
    if (gradePromptMatch) {
      phase = 'grade';
      nextStudentNumber = Number(gradePromptMatch[1]);
    } else {
      phase = 'count';
    }
  }

  return {
    sessionId,
    phase,
    currentPrompt,
    studentCount,
    nextStudentNumber,
    students,
    lastError,
    lastResult,
    lastInputAccepted,
    finalReport,
    transcript,
    rawOutput,
    inputs,
  };
}
