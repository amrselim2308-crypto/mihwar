import {
  ACADEMY_TRACKS,
  B2B_ENTERPRISE_PROGRAMS,
  CAREER_ROLE_MAPPINGS,
  ENTERPRISE_DELIVERY_CYCLE,
  FIVE_LEVEL_METHODOLOGY,
  TRAINER_PROFILE,
} from './methodologyAndB2B';
import { TRACKS_1_TO_3_COURSES } from './tracks1to3';
import { TRACKS_4_TO_6_COURSES } from './tracks4to6';
import { TRACKS_7_TO_10_COURSES } from './tracks7to10';
import { CourseSpec } from './types';

export * from './types';
export {
  ACADEMY_TRACKS,
  B2B_ENTERPRISE_PROGRAMS,
  CAREER_ROLE_MAPPINGS,
  ENTERPRISE_DELIVERY_CYCLE,
  FIVE_LEVEL_METHODOLOGY,
  TRAINER_PROFILE,
};

export const ALL_ACADEMY_COURSES: CourseSpec[] = [
  ...TRACKS_1_TO_3_COURSES,
  ...TRACKS_4_TO_6_COURSES,
  ...TRACKS_7_TO_10_COURSES,
];

export const ACADEMY_STATS = {
  totalCourses: ALL_ACADEMY_COURSES.length,
  totalTracks: ACADEMY_TRACKS.length,
  totalB2BPrograms: B2B_ENTERPRISE_PROGRAMS.length,
  totalHours: ALL_ACADEMY_COURSES.reduce((acc, c) => acc + c.hours, 0),
  totalLessons: ALL_ACADEMY_COURSES.reduce(
    (acc, c) => acc + c.modules.reduce((mAcc, m) => mAcc + m.lessons.length, 0),
    0
  ),
  totalCareerRoles: CAREER_ROLE_MAPPINGS.length,
};

export function getCourseById(id: number): CourseSpec | undefined {
  return ALL_ACADEMY_COURSES.find((c) => c.id === id);
}

export function getCoursesByTrack(trackId: number): CourseSpec[] {
  return ALL_ACADEMY_COURSES.filter((c) => c.trackId === trackId);
}
