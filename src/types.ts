export type SessionPhase = 'count' | 'grade' | 'complete';

export interface StudentEntry {
  studentNumber: string;
  grade: string;
  status: string;
}

export interface FinalReport {
  studentCount: string;
  totalGrades: string;
  averageGrade: string;
  highestGrade: string;
  lowestGrade: string;
  passedCount: string;
  failedCount: string;
  classRating: string;
}

export interface TranscriptLine {
  kind: 'system' | 'prompt' | 'input' | 'error' | 'result' | 'report';
  text: string;
}

export interface PythonSessionState {
  sessionId: string;
  phase: SessionPhase;
  currentPrompt: string;
  studentCount: string | null;
  nextStudentNumber: number | null;
  students: StudentEntry[];
  lastError: string | null;
  lastResult: StudentEntry | null;
  lastInputAccepted: boolean;
  finalReport: FinalReport | null;
  transcript: TranscriptLine[];
  rawOutput: string;
  inputs: string[];
}

export interface PythonSourcePayload {
  filename: string;
  path: string;
  code: string;
  lineCount: number;
}
