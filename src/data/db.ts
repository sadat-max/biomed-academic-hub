import Dexie, { type Table } from 'dexie';
import type {
  Assessment, Bookmark, Course, CurriculumSource, Equipment, Formula, Goal, InterviewItem, Lesson, Level,
  MockSession, Note, Practical, Pref, Question, RecentItem, Resource, Semester, StoredFile, TeachingPlan, Topic,
} from './types';

/**
 * Local IndexedDB database (Dexie). This is the only file that knows about Dexie;
 * the rest of the app goes through `repo.ts`, so a Firestore implementation can replace it later.
 */
export class HubDB extends Dexie {
  levels!: Table<Level, string>;
  semesters!: Table<Semester, string>;
  courses!: Table<Course, string>;
  topics!: Table<Topic, string>;
  lessons!: Table<Lesson, string>;
  practicals!: Table<Practical, string>;
  equipment!: Table<Equipment, string>;
  resources!: Table<Resource, string>;
  files!: Table<StoredFile, string>;
  questions!: Table<Question, string>;
  assessments!: Table<Assessment, string>;
  plans!: Table<TeachingPlan, string>;
  interview!: Table<InterviewItem, string>;
  mocks!: Table<MockSession, string>;
  formulas!: Table<Formula, string>;
  notes!: Table<Note, string>;
  goals!: Table<Goal, string>;
  bookmarks!: Table<Bookmark, string>;
  recents!: Table<RecentItem, string>;
  sources!: Table<CurriculumSource, string>;
  prefs!: Table<Pref, string>;

  constructor(name = 'biomed-academic-hub') {
    super(name);
    this.version(1).stores({
      levels: 'id, order',
      semesters: 'id, levelId, order',
      courses: 'id, levelId, semesterId, code, collection, verification, order, updatedAt',
      topics: 'id, courseId, parentId, order',
      lessons: 'id, courseId, topicId, order, updatedAt',
      practicals: 'id, courseId, updatedAt',
      equipment: 'id, category, name',
      resources: 'id, type, createdAt, *courseIds',
      files: 'id',
      questions: 'id, courseId, levelId, type',
      assessments: 'id, courseId',
      plans: 'id, date, courseId, status, kind',
      interview: 'id, category',
      mocks: 'id',
      formulas: 'id',
      notes: 'id, updatedAt',
      goals: 'id',
      bookmarks: 'id, kind, createdAt',
      recents: 'id, viewedAt',
      sources: 'id',
      prefs: 'key',
    });
  }
}

export const db = new HubDB();
