import type { Course, Lesson, Practical, Topic } from '../data/types';

/**
 * Preparation progress for a course = prepared topics + completed lessons, over all topics + lessons.
 * Importing a topic outline gives 0%: nothing counts until you mark it prepared.
 */
export interface CourseProgress {
  topics: number;
  topicsPrepared: number;
  topicsStudied: number;
  lessons: number;
  lessonsCompleted: number;
  practicals: number;
  practicalsReady: number;
  percent: number; // teaching preparation
  studyPercent: number; // personal study
}

export function courseProgress(courseId: string, topics: Topic[], lessons: Lesson[], practicals: Practical[]): CourseProgress {
  const tp = topics.filter((t) => t.courseId === courseId && !t.archived);
  const ls = lessons.filter((l) => l.courseId === courseId && !l.archived);
  const pr = practicals.filter((p) => p.courseId === courseId && !p.archived);
  const topicsPrepared = tp.filter((t) => t.prepared).length;
  const lessonsCompleted = ls.filter((l) => l.completed).length;
  const total = tp.length + ls.length;
  const studyTotal = tp.length + ls.length;
  const studied = tp.filter((t) => t.studied).length + ls.filter((l) => l.studied).length;
  return {
    topics: tp.length,
    topicsPrepared,
    topicsStudied: tp.filter((t) => t.studied).length,
    lessons: ls.length,
    lessonsCompleted,
    practicals: pr.length,
    practicalsReady: pr.filter((p) => p.status === 'ready').length,
    percent: total ? Math.round(((topicsPrepared + lessonsCompleted) / total) * 100) : 0,
    studyPercent: studyTotal ? Math.round((studied / studyTotal) * 100) : 0,
  };
}

export function aggregateProgress(courses: Course[], topics: Topic[], lessons: Lesson[], practicals: Practical[]) {
  const ids = new Set(courses.map((c) => c.id));
  const tp = topics.filter((t) => ids.has(t.courseId) && !t.archived);
  const ls = lessons.filter((l) => ids.has(l.courseId) && !l.archived);
  const pr = practicals.filter((p) => ids.has(p.courseId) && !p.archived);
  const done = tp.filter((t) => t.prepared).length + ls.filter((l) => l.completed).length;
  const total = tp.length + ls.length;
  return {
    courses: courses.length,
    completedCourses: courses.filter((c) => c.prepStatus === 'completed').length,
    readyCourses: courses.filter((c) => c.prepStatus === 'ready' || c.prepStatus === 'completed').length,
    topics: tp.length,
    topicsPrepared: tp.filter((t) => t.prepared).length,
    lessons: ls.length,
    lessonsCompleted: ls.filter((l) => l.completed).length,
    practicals: pr.length,
    practicalsReady: pr.filter((p) => p.status === 'ready').length,
    percent: total ? Math.round((done / total) * 100) : 0,
  };
}
