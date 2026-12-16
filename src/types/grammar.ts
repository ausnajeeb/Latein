export type NavSection = 'dashboard' | 'units' | 'cheatsheet' | 'vocab' | 'maus' | 'arena';

export type UnitTab = 'explain' | 'lab' | 'tips' | 'practice';

export type ExerciseType = 'choice' | 'input';

export interface VocabEntry {
  id: string;
  lesson: number;
  german: string;
  latin: string;
  sourceNote?: string;
}

export interface Exercise {
  id: string;
  unitId: string;
  type: ExerciseType;
  category: string;
  prompt: string;
  latinContext?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  germanMeaningSource?: string;
  inputPlaceholder?: string;
  hint: string;
  explanation: string;
}

export interface GrammarRuleBlock {
  id: string;
  title: string;
  noteText: string;
  simpleSummary: string;
  examples: {
    latin: string;
    german: string;
    highlight?: string;
    note?: string;
  }[];
  table?: {
    caption?: string;
    headers: string[];
    rows: string[][];
  };
}

export interface TipItem {
  id: string;
  kind: 'trick' | 'trap' | 'rule';
  title: string;
  body: string;
  formula?: string;
}

export interface LearningUnit {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  sourceTopics: string[];
  keyTakeaway: string;
  labTitle: string;
  labDescription: string;
  rules: GrammarRuleBlock[];
  tips: TipItem[];
  exercises: Exercise[];
}

export interface FachwortEntry {
  latin: string;
  german: string;
  example: string;
  exampleFocus: string;
  category: 'Wortart' | 'Satzglied' | 'Verbform' | 'Beugung';
}

export interface UserProgress {
  completedExercises: string[];
  attemptedWrong: string[];
  visitedUnits: string[];
  streak: number;
  lastUnitId: string;
}
