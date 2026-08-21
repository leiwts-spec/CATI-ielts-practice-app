export type ModuleType = 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING' | 'FULL_TEST';

export type QuestionType = 
  | 'multiple-choice'
  | 'true-false-not-given'
  | 'yes-no-not-given'
  | 'fill-blank'
  | 'matching'
  | 'short-answer';

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface Section {
  id: string;
  sectionNumber: number;
  title: string;
  passage?: string;
  audioScript?: string;
  instructions: string;
  questions: Question[];
}

export interface WritingTask {
  taskNumber: number;
  title?: string;
  prompt: string;
  minWords: number;
  sampleBand9?: string;
}

export interface SpeakingPart {
  partNumber: number;
  topic: string;
  questions: string[];
}

export interface ExtractedTest {
  id: string;
  title: string;
  moduleType: ModuleType;
  description?: string;
  summary?: string;
  sourceFileName?: string;
  createdAt: string;
  totalQuestions: number;
  durationMinutes: number;
  sections: Section[];
  writingTasks?: WritingTask[];
  speakingParts?: SpeakingPart[];
  status: 'Đã trích xuất' | 'Bản nháp' | 'Đã xuất bản';
}

export interface UserAnswer {
  questionNumber: number;
  answer: string;
  isCorrect?: boolean;
}

export interface TestResult {
  testId: string;
  testTitle: string;
  moduleType: ModuleType;
  submittedAt: string;
  totalQuestions: number;
  correctCount: number;
  bandScore: number;
  answers: Record<number, string>;
  writingSubmissions?: Record<number, { text: string; wordCount: number; feedback?: string; band?: number }>;
}
