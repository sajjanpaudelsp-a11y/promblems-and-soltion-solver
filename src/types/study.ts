export type SubjectId = "maths" | "science" | "escience" | "optmath";

export type AppView = "labs" | "formulas" | "quiz" | "progress" | "tutor";

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accentHex: string;
  softBg: string;
  imageUrl: string;
  chapters: string[];
  labTitle: string;
  labSummary: string;
}

export interface FormulaItem {
  id: string;
  subject: SubjectId;
  topic: string;
  name: string;
  expression: string;
  variables: string;
  example: string;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  topic: string;
  difficulty: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  formula?: string;
}

export interface QuizAttempt {
  id: string;
  date: string;
  subject: SubjectId;
  topic: string;
  difficulty: string;
  score: number;
  total: number;
  source: "Practice Bank" | "Fresh Quiz";
}

export interface StudyNote {
  id: string;
  subject: SubjectId;
  title: string;
  content: string;
  updatedAt: string;
}

export interface TutorStep {
  label: string;
  math: string;
  explanation: string;
}

export interface TutorSolution {
  title: string;
  subject: string;
  concept: string;
  formulaUsed: string;
  steps: TutorStep[];
  finalAnswer: string;
  tip: string;
  followUpSuggestions: string[];
}

export interface SavedTutorHistory {
  id: string;
  subject: SubjectId;
  question: string;
  solution: TutorSolution;
  createdAt: string;
}
