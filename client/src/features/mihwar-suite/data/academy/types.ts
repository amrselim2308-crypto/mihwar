export type CourseLevel = 'تأسيسي' | 'متوسط' | 'متقدم';

export interface CourseTerm {
  term: string;
  explanation: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  durationMinutes: number;
  keyTerms: CourseTerm[];
  explanation: string;
  practicalExample: string;
  commonPitfall: string;
}

export interface CourseModule {
  moduleNumber: number;
  title: string;
  summary: string;
  lessons: CourseLesson[];
}

export interface CourseSpec {
  id: number;
  code: string;
  trackId: number;
  titleAr: string;
  titleEn: string;
  level: CourseLevel;
  hours: number;
  definition: string;
  problemAddressed: string;
  generalObjective: string;
  targetAudience: string;
  prerequisites: string;
  competencies: string[];
  modules: CourseModule[];
  exercises: string[];
  finalProject: {
    title: string;
    scope: string;
    deliverables: string[];
  };
  assessment: {
    methods: string[];
    passingCriteria: string;
  };
  measurableOutcomes: string[];
  standardsNote?: string;
}

export interface CourseTrack {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  summary: string;
  focusAreas: string[];
}

export interface B2BWeeklyModule {
  weekRange: string;
  focusTitle: string;
  workshopActivity: string;
}

export interface B2BProgram {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  targetTeam: string;
  cohortFormat: string;
  durationLabel: string;
  operationalGap: string;
  weeklyStructure: B2BWeeklyModule[];
  practicalOutputs: string[];
  targetKPIs: string[];
  relatedCourseIds: number[];
}

export interface EnterpriseCycleStage {
  stageNumber: number;
  titleAr: string;
  titleEn: string;
  objective: string;
  activities: string[];
  deliverableToCompany: string;
}

export interface CareerRoleMapping {
  id: string;
  roleTitleAr: string;
  roleTitleEn: string;
  primaryCourseIds: number[];
  supportingCourseIds: number[];
  finalCompetency: string;
  sampleDeliverablePortfolio: string;
}

export interface MethodologyLevel {
  step: number;
  title: string;
  subtitle: string;
  description: string;
  inPractice: string;
}
