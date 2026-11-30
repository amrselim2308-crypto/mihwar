import { MODULES_01_03_LESSONS } from './modules01_03';
import { MODULES_04_06_LESSONS } from './modules04_06';
import { MODULES_07_08_LESSONS } from './modules07_08';
import { MODULES_09_10_LESSONS } from './modules09_10';
import { LessonChapter } from './types';

export * from './types';
export * from './frontBackMatter';

export const LIB01_LESSONS: LessonChapter[] = [
  ...MODULES_01_03_LESSONS,
  ...MODULES_04_06_LESSONS,
  ...MODULES_07_08_LESSONS,
  ...MODULES_09_10_LESSONS,
].sort((a, b) => a.lessonNumber - b.lessonNumber);

export interface ModuleSummary {
  moduleNumber: number;
  moduleTitle: string;
  lessons: LessonChapter[];
}

export const LIB01_MODULES: ModuleSummary[] = Array.from(
  LIB01_LESSONS.reduce((map, lesson) => {
    const existing = map.get(lesson.moduleNumber);
    if (existing) {
      existing.lessons.push(lesson);
    } else {
      map.set(lesson.moduleNumber, {
        moduleNumber: lesson.moduleNumber,
        moduleTitle: lesson.moduleTitle,
        lessons: [lesson],
      });
    }
    return map;
  }, new Map<number, ModuleSummary>()).values()
).sort((a, b) => a.moduleNumber - b.moduleNumber);

function countWordsInText(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function getLessonWordCount(lesson: LessonChapter): number {
  const chunks: string[] = [
    lesson.moduleTitle,
    lesson.title,
    lesson.promise,
    lesson.siteHookTitle,
    ...lesson.siteHook,
    lesson.decisionPoint.prompt,
    ...lesson.decisionPoint.options,
    lesson.decisionPoint.guidance,
    lesson.coreConcepts.heading,
    ...lesson.coreConcepts.paragraphs,
    ...lesson.coreConcepts.definitions.flatMap((d) => [d.term, d.definition]),
    lesson.coreConcepts.diagram.title,
    lesson.coreConcepts.diagram.caption,
    ...lesson.coreConcepts.diagram.labels,
    lesson.coreConcepts.table.title,
    ...lesson.coreConcepts.table.headers,
    ...lesson.coreConcepts.table.rows.flat(),
    lesson.coreConcepts.table.footnote ?? '',
    lesson.stepByStepMethod.heading,
    lesson.stepByStepMethod.intro,
    ...lesson.stepByStepMethod.steps.flatMap((s) => [s.title, s.detail]),
    lesson.workedExample.title,
    lesson.workedExample.context,
    ...lesson.workedExample.inputs.flatMap((i) => [i.symbolOrField, i.value, i.source]),
    ...lesson.workedExample.steps,
    lesson.workedExample.outputSummary,
    lesson.workedExample.verificationNote,
    lesson.spotTheError.title,
    ...lesson.spotTheError.snippet,
    lesson.spotTheError.hiddenFlaw,
    lesson.spotTheError.correction,
    ...lesson.commonMistakes.flatMap((m) => [m.mistake, m.consequence, m.fix]),
    ...lesson.engineeringVerification,
    lesson.aiAssistedVersion.promptTitle,
    lesson.aiAssistedVersion.promptText,
    ...lesson.aiAssistedVersion.whatAiDoesWell,
    ...lesson.aiAssistedVersion.whereAiFails,
    ...lesson.aiAssistedVersion.mustVerify,
    lesson.seniorEngineerNote,
    ...lesson.fieldChecklist,
    lesson.practiceExercise.title,
    lesson.practiceExercise.scenario,
    lesson.practiceExercise.task,
    ...lesson.practiceExercise.modelAnswer,
    ...lesson.keyTakeaways,
    ...lesson.selfCheckQuiz.flatMap((q) => [q.question, ...q.options, q.explanation]),
    lesson.nextLessonTeaser,
  ];
  return countWordsInText(chunks.join(' '));
}

export const LIB01_QC_METRICS = {
  totalModules: LIB01_MODULES.length,
  totalLessons: LIB01_LESSONS.length,
  totalDiagrams: LIB01_LESSONS.length,
  totalTables: LIB01_LESSONS.length,
  totalWorkedExamples: LIB01_LESSONS.length,
  totalSpotErrors: LIB01_LESSONS.length,
  totalExercises: LIB01_LESSONS.length,
  totalQuizQuestions: LIB01_LESSONS.reduce((acc, l) => acc + l.selfCheckQuiz.length, 0),
  totalChecklistItems: LIB01_LESSONS.reduce((acc, l) => acc + l.fieldChecklist.length, 0),
  perLessonWords: LIB01_LESSONS.map((lesson) => ({
    lessonNumber: lesson.lessonNumber,
    moduleNumber: lesson.moduleNumber,
    title: lesson.title,
    disciplineFocus: lesson.disciplineFocus,
    actualWords: getLessonWordCount(lesson),
    targetWords: lesson.targetWords,
  })),
  totalLessonWords: LIB01_LESSONS.reduce((acc, l) => acc + getLessonWordCount(l), 0),
};
