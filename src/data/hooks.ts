import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import type {
  Assessment, Bookmark, Course, CurriculumSource, Equipment, Formula, Goal, InterviewItem, Lesson, Level, MockSession,
  Note, Practical, Question, RecentItem, Resource, Semester, TeachingPlan, Topic,
} from './types';

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export const useLevels = () => useLiveQuery(() => db.levels.toArray().then((r) => r.sort(byOrder)), []) as Level[] | undefined;
export const useSemesters = () => useLiveQuery(() => db.semesters.toArray().then((r) => r.sort(byOrder)), []) as Semester[] | undefined;
export const useCourses = () => useLiveQuery(() => db.courses.toArray().then((r) => r.sort(byOrder)), []) as Course[] | undefined;
/** undefined while loading, null when not found */
export const useCourse = (id?: string) => useLiveQuery(() => (id ? db.courses.get(id).then((x) => x ?? null) : null), [id]) as Course | null | undefined;
export const useTopics = () => useLiveQuery(() => db.topics.toArray().then((r) => r.sort(byOrder)), []) as Topic[] | undefined;
export const useCourseTopics = (courseId?: string) =>
  useLiveQuery(() => (courseId ? db.topics.where('courseId').equals(courseId).toArray().then((r) => r.sort(byOrder)) : []), [courseId]) as Topic[] | undefined;
export const useLessons = () => useLiveQuery(() => db.lessons.toArray().then((r) => r.sort(byOrder)), []) as Lesson[] | undefined;
export const useCourseLessons = (courseId?: string) =>
  useLiveQuery(() => (courseId ? db.lessons.where('courseId').equals(courseId).toArray().then((r) => r.sort(byOrder)) : []), [courseId]) as Lesson[] | undefined;
export const useLesson = (id?: string) => useLiveQuery(() => (id ? db.lessons.get(id).then((x) => x ?? null) : null), [id]) as Lesson | null | undefined;
export const usePracticals = () => useLiveQuery(() => db.practicals.toArray(), []) as Practical[] | undefined;
export const usePractical = (id?: string) => useLiveQuery(() => (id ? db.practicals.get(id).then((x) => x ?? null) : null), [id]) as Practical | null | undefined;
export const useEquipment = () => useLiveQuery(() => db.equipment.orderBy('name').toArray(), []) as Equipment[] | undefined;
export const useResources = () => useLiveQuery(() => db.resources.orderBy('createdAt').reverse().toArray(), []) as Resource[] | undefined;
export const useQuestions = () => useLiveQuery(() => db.questions.toArray(), []) as Question[] | undefined;
export const useAssessments = () => useLiveQuery(() => db.assessments.toArray(), []) as Assessment[] | undefined;
export const usePlans = () => useLiveQuery(() => db.plans.orderBy('date').toArray(), []) as TeachingPlan[] | undefined;
export const useInterview = () => useLiveQuery(() => db.interview.toArray(), []) as InterviewItem[] | undefined;
export const useMocks = () => useLiveQuery(() => db.mocks.toArray(), []) as MockSession[] | undefined;
export const useFormulas = () => useLiveQuery(() => db.formulas.toArray(), []) as Formula[] | undefined;
export const useNotes = () => useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray(), []) as Note[] | undefined;
export const useGoals = () => useLiveQuery(() => db.goals.toArray(), []) as Goal[] | undefined;
export const useBookmarks = () => useLiveQuery(() => db.bookmarks.orderBy('createdAt').reverse().toArray(), []) as Bookmark[] | undefined;
export const useRecents = () => useLiveQuery(() => db.recents.orderBy('viewedAt').reverse().toArray(), []) as RecentItem[] | undefined;
export const useSources = () => useLiveQuery(() => db.sources.toArray(), []) as CurriculumSource[] | undefined;
export const usePrefValue = <T,>(key: string, fallback: T) =>
  (useLiveQuery(() => db.prefs.get(key).then((p) => (p?.value as T) ?? fallback), [key]) ?? fallback) as T;
export const useIsBookmarked = (kind: string, entityId?: string) =>
  !!useLiveQuery(() => (entityId ? db.bookmarks.get(`${kind}:${entityId}`) : undefined), [kind, entityId]);
