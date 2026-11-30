/**
 * Data access layer. UI code calls these functions instead of touching IndexedDB directly.
 * To add cloud sync later (e.g. Firestore), re-implement this module with the same signatures.
 */
import { db } from './db';
import {
  SEED_VERSION, buildSeedCourses, buildSeedEquipment, buildSeedFormulas, buildSeedInterview, buildSeedPracticals,
  seedLevels, seedSemesters, seedSources,
} from './seed';
import { TABLES, type Bookmark, type Lesson, type StoredFile, type TableName, type Topic } from './types';

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const t = (name: TableName | 'files') => (db as any)[name] as import('dexie').Table<any, string>;

export async function seedIfEmpty(): Promise<boolean> {
  const seeded = await db.prefs.get('seedVersion');
  if (seeded) {
    if (Number(seeded.value) < 2) await upgradeInterviewBank();
    return false;
  }
  await insertSeed(false);
  return true;
}

/**
 * Seed v2: adds the interview question bank and fills model answers into starter questions
 * whose answer is still empty. Never overwrites anything the user has written, never re-adds other content.
 */
export async function upgradeInterviewBank(): Promise<number> {
  const seedItems = buildSeedInterview();
  let changed = 0;
  await db.transaction('rw', [db.interview, db.prefs], async () => {
    for (const item of seedItems) {
      const existing = await db.interview.get(item.id);
      if (!existing) {
        if (item.id.startsWith('iv-bank-')) { await db.interview.add(item); changed++; }
      } else if (!existing.answer?.trim() && item.answer) {
        await db.interview.update(item.id, { answer: item.answer, updatedAt: Date.now() }); changed++;
      }
    }
    await db.prefs.put({ key: 'seedVersion', value: SEED_VERSION });
  });
  return changed;
}

/** Adds seed records that are missing. Never overwrites or deletes existing records. */
export async function insertSeed(onlyMissing = true): Promise<number> {
  const { courses, topics } = buildSeedCourses();
  const groups: [TableName, { id: string }[]][] = [
    ['sources', seedSources],
    ['levels', seedLevels],
    ['semesters', seedSemesters],
    ['courses', courses],
    ['topics', topics],
    ['practicals', buildSeedPracticals()],
    ['equipment', buildSeedEquipment()],
    ['formulas', buildSeedFormulas()],
    ['interview', buildSeedInterview()],
  ];
  let added = 0;
  await db.transaction('rw', [...groups.map(([n]) => t(n)), db.prefs], async () => {
    for (const [name, rows] of groups) {
      if (onlyMissing) {
        const existing = new Set((await t(name).toCollection().primaryKeys()) as string[]);
        const missing = rows.filter((r) => !existing.has(r.id));
        await t(name).bulkAdd(missing);
        added += missing.length;
      } else {
        await t(name).bulkPut(rows);
        added += rows.length;
      }
    }
    await db.prefs.put({ key: 'seedVersion', value: SEED_VERSION });
  });
  return added;
}

export async function create<T extends object = Record<string, unknown>>(table: TableName, data: T & { id?: string }, prefix?: string): Promise<string> {
  const now = Date.now();
  const id = data.id ?? uid(prefix ?? table.slice(0, 3));
  await t(table).add({ createdAt: now, ...data, id, updatedAt: now });
  return id;
}

export async function update(table: TableName, id: string, patch: Record<string, unknown>): Promise<void> {
  await t(table).update(id, { ...patch, updatedAt: Date.now() });
}

export async function get<T>(table: TableName, id: string): Promise<T | undefined> {
  return t(table).get(id);
}

export async function all<T>(table: TableName): Promise<T[]> {
  return t(table).toArray();
}

export async function remove(table: TableName, id: string): Promise<void> {
  await t(table).delete(id);
  await db.bookmarks.filter((b) => b.entityId === id).delete();
}

/** Persists a new order for a list of ids (drag/drop or up/down buttons). */
export async function reorder(table: TableName, ids: string[]): Promise<void> {
  await db.transaction('rw', t(table), async () => {
    for (let i = 0; i < ids.length; i++) await t(table).update(ids[i], { order: i + 1 });
  });
}

export async function deleteCourse(courseId: string): Promise<void> {
  await db.transaction('rw', [db.courses, db.topics, db.lessons, db.practicals, db.questions, db.bookmarks], async () => {
    await db.topics.where('courseId').equals(courseId).delete();
    await db.lessons.where('courseId').equals(courseId).delete();
    await db.practicals.where('courseId').equals(courseId).delete();
    await db.questions.where('courseId').equals(courseId).modify({ courseId: null, topicId: null });
    await db.courses.delete(courseId);
    await db.bookmarks.filter((b) => b.entityId === courseId).delete();
  });
}

export async function deleteTopic(topicId: string): Promise<void> {
  const allTopics = await db.topics.toArray();
  const ids = new Set<string>([topicId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const tp of allTopics) if (tp.parentId && ids.has(tp.parentId) && !ids.has(tp.id)) { ids.add(tp.id); grew = true; }
  }
  await db.transaction('rw', [db.topics, db.lessons], async () => {
    await db.lessons.where('topicId').anyOf([...ids]).delete();
    await db.topics.bulkDelete([...ids]);
  });
}

export const LESSON_TEMPLATE = `## Introduction

## Learning objectives

## Key terminology

## Fundamental principles

## Detailed theoretical explanation

## Mathematical derivations

## Worked examples

## Practical applications

## Biomedical engineering applications

## Common mistakes

## Troubleshooting examples

## Safety considerations

## Summary

## Review questions

## References
`;

export async function createLesson(topic: Topic, title: string, content = LESSON_TEMPLATE): Promise<string> {
  const count = await db.lessons.where('topicId').equals(topic.id).count();
  return create<Partial<Lesson>>('lessons', {
    courseId: topic.courseId, topicId: topic.id, title, content, objectives: '', quickNotes: '', formulas: '', references: '',
    status: 'draft', completed: false, studied: false, order: count + 1, archived: false,
  }, 'les');
}

export async function duplicateLesson(lessonId: string): Promise<string | undefined> {
  const l = await db.lessons.get(lessonId);
  if (!l) return;
  const { id: _id, ...rest } = l;
  return create<Partial<Lesson>>('lessons', { ...rest, title: `${l.title} (copy)`, status: 'draft', completed: false, studied: false, order: l.order + 0.5 }, 'les');
}

// ─── Bookmarks & recents ───
export async function toggleBookmark(b: Omit<Bookmark, 'id' | 'createdAt'>): Promise<boolean> {
  const id = `${b.kind}:${b.entityId}`;
  if (await db.bookmarks.get(id)) { await db.bookmarks.delete(id); return false; }
  await db.bookmarks.put({ ...b, id, createdAt: Date.now() });
  return true;
}

export async function recordRecent(kind: string, title: string, path: string): Promise<void> {
  await db.recents.put({ id: path, kind, title, path, viewedAt: Date.now() });
  const count = await db.recents.count();
  if (count > 60) {
    const old = await db.recents.orderBy('viewedAt').limit(count - 60).primaryKeys();
    await db.recents.bulkDelete(old);
  }
}

// ─── Preferences ───
export async function getPref<T>(key: string, fallback: T): Promise<T> {
  const p = await db.prefs.get(key);
  return (p?.value as T) ?? fallback;
}
export async function setPref(key: string, value: unknown): Promise<void> {
  await db.prefs.put({ key, value });
}

// ─── Files ───
export async function saveFile(file: File | Blob, name?: string): Promise<StoredFile> {
  const rec: StoredFile = {
    id: uid('file'), blob: file, name: name ?? (file as File).name ?? 'file', mime: file.type || 'application/octet-stream',
    size: file.size, createdAt: Date.now(),
  };
  await db.files.put(rec);
  return rec;
}
export const getFile = (id: string) => db.files.get(id);
export const deleteFile = (id: string) => db.files.delete(id);

// ─── Backup / restore ───
const CURRICULUM_TABLES: TableName[] = ['sources', 'levels', 'semesters', 'courses', 'topics', 'lessons', 'practicals'];

async function blobToDataUrl(blob: Blob): Promise<string> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(bin)}`;
}
function dataUrlToBlob(url: string): Blob {
  const [head, b64] = url.split(',');
  const mime = /data:(.*?);base64/.exec(head)?.[1] ?? 'application/octet-stream';
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

export interface BackupFile {
  app: 'biomed-academic-hub';
  kind: 'full-backup' | 'curriculum' | 'notes';
  version: number;
  exportedAt: string;
  tables: Record<string, unknown[]>;
}

export async function exportData(kind: BackupFile['kind'] = 'full-backup'): Promise<BackupFile> {
  const names: (TableName | 'files')[] =
    kind === 'curriculum' ? CURRICULUM_TABLES : kind === 'notes' ? ['notes', 'goals'] : [...TABLES, 'files'];
  const tables: Record<string, unknown[]> = {};
  for (const n of names) {
    const rows = await t(n).toArray();
    tables[n] = n === 'files'
      ? await Promise.all((rows as StoredFile[]).map(async (f) => ({ ...f, blob: await blobToDataUrl(f.blob) })))
      : rows;
  }
  if (kind === 'full-backup') await setPref('lastBackupAt', Date.now());
  return { app: 'biomed-academic-hub', kind, version: SEED_VERSION, exportedAt: new Date().toISOString(), tables };
}

/**
 * Imports a backup/curriculum file.
 * mode 'merge' upserts by id and never deletes. mode 'replace' clears the included tables first (full restore).
 */
export async function importData(data: BackupFile, mode: 'merge' | 'replace' = 'merge'): Promise<Record<string, number>> {
  if (!data || data.app !== 'biomed-academic-hub' || typeof data.tables !== 'object') throw new Error('This file is not a BioMed Academic Hub export.');
  const counts: Record<string, number> = {};
  const names = Object.keys(data.tables).filter((n) => (TABLES as readonly string[]).includes(n) || n === 'files') as (TableName | 'files')[];
  await db.transaction('rw', names.map((n) => t(n)), async () => {
    for (const n of names) {
      let rows = data.tables[n] as Record<string, unknown>[];
      if (!Array.isArray(rows)) continue;
      if (n === 'files') rows = rows.map((f) => ({ ...f, blob: dataUrlToBlob(String(f.blob)) }));
      if (mode === 'replace') await t(n).clear();
      await t(n).bulkPut(rows);
      counts[n] = rows.length;
    }
  });
  return counts;
}

export async function tableCounts(): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const n of [...TABLES, 'files'] as const) out[n] = await t(n).count();
  return out;
}
