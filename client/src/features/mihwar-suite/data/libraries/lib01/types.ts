export type DataStamp =
  | 'HYPOTHETICAL TRAINING DATA'
  | 'ILLUSTRATIVE ASSUMPTION'
  | 'PRELIMINARY CALCULATION'
  | 'FINAL VERIFIED OUTPUT'
  | 'VERIFIED PROJECT DATA';

export type DrawingStamp =
  | 'ILLUSTRATIVE – NOT FOR CONSTRUCTION'
  | 'METHOD DIAGRAM — CONCEPTUAL WORKFLOW';

export type DiagramKind =
  | 'ai-judgment-loop'
  | 'prompt-anatomy'
  | 'spec-hierarchy'
  | 'boq-reconcile'
  | 'shop-drawing-lifecycle'
  | 'utility-clearance'
  | 'submittal-gate'
  | 'rfi-mom-flow'
  | 'qa-verification-gate'
  | 'governance-workflow';

export interface LessonDiagram {
  figureNumber: string;
  title: string;
  kind: DiagramKind;
  dataStamp: DataStamp;
  drawingStamp: DrawingStamp;
  labels: string[];
  caption: string;
}

export interface LessonTable {
  tableNumber: string;
  title: string;
  stamp: DataStamp;
  headers: string[];
  rows: string[][];
  footnote?: string;
}

export interface LessonMistake {
  mistake: string;
  consequence: string;
  fix: string;
}

export interface LessonWorkedExample {
  title: string;
  stamp: DataStamp;
  context: string;
  inputs: { symbolOrField: string; value: string; source: string }[];
  steps: string[];
  outputSummary: string;
  verificationNote: string;
}

export interface LessonAIBlock {
  promptTitle: string;
  promptText: string;
  whatAiDoesWell: string[];
  whereAiFails: string[];
  mustVerify: string[];
}

export interface LessonExercise {
  title: string;
  stamp: DataStamp;
  scenario: string;
  task: string;
  modelAnswer: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonChapter {
  lessonNumber: number;
  moduleNumber: number;
  moduleTitle: string;
  disciplineFocus: 'MEP' | 'Landscape' | 'Irrigation' | 'Cross-Discipline';
  title: string;
  promise: string;
  targetWords: number;
  siteHookTitle: string;
  siteHook: string[];
  decisionPoint: {
    prompt: string;
    options: string[];
    guidance: string;
  };
  coreConcepts: {
    heading: string;
    paragraphs: string[];
    definitions: { term: string; definition: string }[];
    diagram: LessonDiagram;
    table: LessonTable;
  };
  stepByStepMethod: {
    heading: string;
    intro: string;
    steps: { title: string; detail: string }[];
  };
  workedExample: LessonWorkedExample;
  spotTheError: {
    title: string;
    stamp: DataStamp;
    snippet: string[];
    hiddenFlaw: string;
    correction: string;
  };
  commonMistakes: LessonMistake[];
  engineeringVerification: string[];
  aiAssistedVersion: LessonAIBlock;
  seniorEngineerNote: string;
  fieldChecklist: string[];
  practiceExercise: LessonExercise;
  keyTakeaways: string[];
  selfCheckQuiz: QuizQuestion[];
  nextLessonTeaser: string;
}

export interface LibraryCatalogItem {
  id: string;
  code: string;
  number: string;
  titleEn: string;
  titleAr: string;
  folderName: string;
  deliverablesSummary: string;
  status: 'published' | 'planned';
  docIdEn?: string;
  pdfUrlEn?: string;
  htmlUrlEn?: string;
}
