// Core data model for BioMed Academic Hub.
// Every entity has a string `id` and timestamps so it can later be synced to Firestore unchanged.

export type ID = string;

export interface Base {
  id: ID;
  createdAt: number;
  updatedAt: number;
}

export type Verification = 'verified' | 'pending' | 'supplementary';
export const VERIFICATION_LABEL: Record<Verification, string> = {
  verified: 'Verified',
  pending: 'Pending Verification',
  supplementary: 'Supplementary',
};

export type PrepStatus = 'not-started' | 'outline' | 'developing' | 'review' | 'ready' | 'completed';
export const PREP_STATUS: { value: PrepStatus; label: string }[] = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'outline', label: 'Outline Available' },
  { value: 'developing', label: 'Content in Development' },
  { value: 'review', label: 'Under Review' },
  { value: 'ready', label: 'Ready to Teach' },
  { value: 'completed', label: 'Completed' },
];

export type Collection = 'core' | 'supplementary';

export interface Level extends Base {
  code: string; // e.g. "4"
  name: string; // "NTA Level 4"
  tagline: string;
  description: string;
  color: 'blue' | 'emerald' | 'purple' | 'amber' | 'cyan' | 'rose';
  order: number;
}

export interface Semester extends Base {
  levelId: ID;
  name: string; // "Semester I"
  order: number;
}

export interface Course extends Base {
  levelId: ID;
  semesterId: ID | null;
  code: string | null; // module code exactly as in the source, null if none was given
  name: string;
  aliases: string[];
  credits: number | null;
  category: string;
  collection: Collection;
  verification: Verification;
  prepStatus: PrepStatus;
  hasPractical: boolean | null; // null = unknown
  practicalSummary: string; // as stated in the source
  topicsPending: boolean; // true when the source gave no topic outline
  description: string;
  objectives: string;
  outcomes: string;
  prerequisites: string;
  textbooks: string;
  labEquipment: string;
  teachingMethods: string;
  assessmentMethods: string;
  teachingNotes: string;
  sourceNotes: string; // provenance + conflicts found in source material
  extra?: Record<string, string>; // free-form course sections (e.g. simulations)
  sourceId: ID | null;
  order: number;
  archived: boolean;
}

export interface Topic extends Base {
  courseId: ID;
  parentId: ID | null; // null = top-level topic, otherwise a subtopic
  title: string;
  summary: string;
  order: number;
  prepared: boolean; // teaching material prepared
  studied: boolean; // personal study progress
  verification: Verification;
  archived: boolean;
}

export type LessonStatus = 'draft' | 'review' | 'published';

export interface Lesson extends Base {
  courseId: ID;
  topicId: ID;
  title: string;
  content: string; // Markdown + LaTeX
  objectives: string;
  quickNotes: string;
  formulas: string;
  references: string;
  status: LessonStatus;
  completed: boolean; // teaching prep complete
  studied: boolean;
  order: number;
  archived: boolean;
}

export type PracticalOrigin = 'transcript' | 'suggested' | 'user' | 'official';
export type PracticalStatus = 'placeholder' | 'drafting' | 'review' | 'ready';

export const PRACTICAL_FIELDS: { key: keyof PracticalSections; label: string }[] = [
  { key: 'objectives', label: 'Objectives' },
  { key: 'theory', label: 'Background theory' },
  { key: 'equipment', label: 'Required equipment and materials' },
  { key: 'safety', label: 'Safety precautions' },
  { key: 'setup', label: 'Experimental setup' },
  { key: 'diagram', label: 'Circuit or equipment diagram' },
  { key: 'procedure', label: 'Procedure' },
  { key: 'dataTables', label: 'Data collection tables' },
  { key: 'calculations', label: 'Calculations' },
  { key: 'observations', label: 'Expected observations' },
  { key: 'results', label: 'Results' },
  { key: 'discussion', label: 'Discussion' },
  { key: 'troubleshooting', label: 'Troubleshooting' },
  { key: 'conclusion', label: 'Conclusion' },
  { key: 'reportQuestions', label: 'Laboratory report questions' },
  { key: 'rubric', label: 'Assessment rubric' },
];

export interface PracticalSections {
  objectives: string;
  theory: string;
  equipment: string;
  safety: string;
  setup: string;
  diagram: string;
  procedure: string;
  dataTables: string;
  calculations: string;
  observations: string;
  results: string;
  discussion: string;
  troubleshooting: string;
  conclusion: string;
  reportQuestions: string;
  rubric: string;
}

export interface Practical extends Base, PracticalSections {
  courseId: ID;
  number: string;
  title: string;
  origin: PracticalOrigin;
  verification: Verification;
  status: PracticalStatus;
  archived: boolean;
}

export const EQUIPMENT_CATEGORIES = [
  'Diagnostic equipment',
  'Therapeutic equipment',
  'Medical imaging equipment',
  'Laboratory equipment',
  'Intensive care equipment',
  'Operating theatre equipment',
  'Rehabilitation equipment',
  'Sterilization equipment',
  'Dental equipment',
  'Hospital infrastructure',
] as const;

export const EQUIPMENT_SECTIONS: { key: string; label: string }[] = [
  { key: 'overview', label: 'Equipment overview' },
  { key: 'clinical', label: 'Clinical applications' },
  { key: 'principles', label: 'Operating principles' },
  { key: 'blockDiagram', label: 'Block diagram' },
  { key: 'components', label: 'Main components' },
  { key: 'electrical', label: 'Electrical and electronic systems' },
  { key: 'sensors', label: 'Sensors and transducers' },
  { key: 'specs', label: 'Technical specifications' },
  { key: 'ppm', label: 'Preventive maintenance' },
  { key: 'calibration', label: 'Calibration and performance verification' },
  { key: 'faults', label: 'Common faults' },
  { key: 'troubleshooting', label: 'Troubleshooting concepts' },
  { key: 'safety', label: 'Safety considerations' },
  { key: 'standards', label: 'Relevant standards' },
  { key: 'manuals', label: 'Manufacturer manuals' },
];

export interface Equipment extends Base {
  name: string;
  category: string;
  sections: Record<string, string>;
  relatedCourseIds: ID[];
  status: 'outline' | 'developing' | 'ready';
  archived: boolean;
}

export const RESOURCE_TYPES = [
  'PDF document',
  'Presentation',
  'Word document',
  'Image',
  'Video',
  'External link',
  'Service manual',
  'Datasheet',
  'Research article',
  'Textbook reference',
  'Past paper',
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export interface Resource extends Base {
  title: string;
  type: ResourceType;
  url: string;
  fileId: ID | null;
  fileName: string;
  mime: string;
  size: number;
  description: string;
  citation: string;
  levelIds: ID[];
  courseIds: ID[];
  topicIds: ID[];
  archived: boolean;
}

export interface StoredFile {
  id: ID;
  blob: Blob;
  name: string;
  mime: string;
  size: number;
  createdAt: number;
}

export const QUESTION_TYPES = [
  'Multiple choice',
  'True / False',
  'Short answer',
  'Essay',
  'Numerical problem',
  'Circuit analysis',
  'Equipment troubleshooting',
  'Practical examination',
  'Case study',
  'Oral examination',
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Question extends Base {
  levelId: ID | null;
  courseId: ID | null;
  topicId: ID | null;
  type: QuestionType;
  difficulty: Difficulty;
  marks: number;
  text: string;
  options: string[];
  answer: string;
  explanation: string;
  markingScheme: string;
  reference: string;
  archived: boolean;
}

export interface Assessment extends Base {
  title: string;
  kind: 'Quiz' | 'Test' | 'Examination' | 'Assignment';
  courseId: ID | null;
  instructions: string;
  durationMin: number | null;
  questionIds: ID[];
  archived: boolean;
}

export const PLAN_KINDS = [
  'Weekly plan',
  'Lecture',
  'Tutorial',
  'Laboratory session',
  'Course notes',
  'Presentation',
  'Assignment',
  'Revision questions',
  'Examination questions',
  'Marking scheme',
  'Reminder',
] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

export type PlanStatus = 'not-started' | 'in-progress' | 'review' | 'ready';
export const PLAN_STATUS: { value: PlanStatus; label: string; color: string }[] = [
  { value: 'not-started', label: 'Not Started', color: 'slate' },
  { value: 'in-progress', label: 'In Progress', color: 'blue' },
  { value: 'review', label: 'Needs Review', color: 'amber' },
  { value: 'ready', label: 'Ready to Teach', color: 'emerald' },
];

export interface TeachingPlan extends Base {
  kind: PlanKind;
  title: string;
  courseId: ID | null;
  topicId: ID | null;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMin: number | null;
  objectives: string;
  resources: string;
  teachingActivities: string;
  studentActivities: string;
  assessmentMethod: string;
  status: PlanStatus;
  notes: string;
  archived: boolean;
}

export const INTERVIEW_CATEGORIES = [
  'Biomedical Engineering technical',
  'Medical equipment operating principles',
  'Electronics and instrumentation',
  'Equipment maintenance',
  'Calibration and electrical safety',
  'Teaching methodology',
  'Laboratory supervision',
  'Research methodology',
  'Professional ethics',
  'General academic interview',
  'Teaching demonstrations',
  'Personal and HR questions',
  'Tanzania public service and general knowledge',
  'Tanzania health sector and regulation',
] as const;

export interface InterviewItem extends Base {
  category: string;
  question: string;
  answer: string;
  notes: string;
  confidence: 0 | 1 | 2 | 3; // 0 not prepared .. 3 confident
}

export interface MockSession extends Base {
  title: string;
  courseId: ID | null;
  topicId: ID | null;
  durationMin: number;
  audience: string;
  outline: string; // markdown
  notes: string;
  status: PlanStatus;
}

export interface Formula extends Base {
  title: string;
  latex: string;
  description: string;
  variables: string;
  courseIds: ID[];
  origin: 'starter' | 'user';
}

export interface Note extends Base {
  title: string;
  content: string;
  courseId: ID | null;
  tags: string[];
  pinned: boolean;
}

export interface Goal extends Base {
  title: string;
  due: string;
  done: boolean;
}

export interface Bookmark {
  id: ID; // `${kind}:${entityId}`
  kind: string;
  entityId: ID;
  title: string;
  path: string;
  createdAt: number;
}

export interface RecentItem {
  id: ID; // path
  kind: string;
  title: string;
  path: string;
  viewedAt: number;
}

export interface CurriculumSource extends Base {
  title: string;
  kind: 'transcript' | 'official' | 'other';
  description: string;
  date: string;
}

export interface Pref {
  key: string;
  value: unknown;
}

export const TABLES = [
  'levels',
  'semesters',
  'courses',
  'topics',
  'lessons',
  'practicals',
  'equipment',
  'resources',
  'questions',
  'assessments',
  'plans',
  'interview',
  'mocks',
  'formulas',
  'notes',
  'goals',
  'bookmarks',
  'recents',
  'sources',
  'prefs',
] as const;
export type TableName = (typeof TABLES)[number];
