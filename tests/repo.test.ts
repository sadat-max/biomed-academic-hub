import { beforeEach, describe, expect, it } from 'vitest';
import { db, HubDB } from '../src/data/db';
import { create, createLesson, deleteCourse, deleteTopic, exportData, importData, insertSeed, reorder, seedIfEmpty, toggleBookmark, update } from '../src/data/repo';

beforeEach(async () => { await db.delete(); await db.open(); });

describe('local persistence and content management', () => {
  it('upgrades a v1 database with the interview bank without overwriting user answers or restoring deleted content', async () => {
    await seedIfEmpty();
    // Simulate a v1 install: starter questions only, empty answers, one user answer, one deleted course.
    await db.interview.filter((i) => i.id.startsWith('iv-bank-')).delete();
    await db.interview.toCollection().modify({ answer: '' });
    await db.interview.update('iv-starter-1', { answer: 'My own answer' });
    await db.courses.delete('gst-04111');
    await db.prefs.put({ key: 'seedVersion', value: 1 });

    expect(await seedIfEmpty()).toBe(false);
    expect((await db.interview.get('iv-starter-1'))!.answer).toBe('My own answer');
    expect((await db.interview.get('iv-starter-2'))!.answer.length).toBeGreaterThan(100);
    expect(await db.interview.count()).toBeGreaterThan(50);
    expect(await db.interview.filter((i) => !i.answer.trim()).count()).toBe(0);
    expect(await db.courses.get('gst-04111')).toBeUndefined();
    expect((await db.prefs.get('seedVersion'))!.value).toBe(2);
  });

  it('seeds once and persists across database re-open', async () => {
    expect(await seedIfEmpty()).toBe(true);
    expect(await seedIfEmpty()).toBe(false);
    const n = await db.courses.count();
    expect(n).toBe(42);
    const other = new HubDB();
    await other.open();
    expect(await other.courses.count()).toBe(n);
    other.close();
  });

  it('adds, edits, reorders and deletes courses and topics with cascade', async () => {
    await seedIfEmpty();
    const cid = await create('courses', { levelId: 'level-5', name: 'Test Course', code: 'TST 00001', order: 99, archived: false });
    const tid = await create('topics', { courseId: cid, parentId: null, title: 'T1', order: 1, archived: false });
    const sub = await create('topics', { courseId: cid, parentId: tid, title: 'T1.1', order: 1, archived: false });
    const topic = (await db.topics.get(sub))!;
    const lid = await createLesson(topic, 'Lesson A');
    expect((await db.lessons.get(lid))!.content).toMatch(/## Worked examples/);
    await update('courses', cid, { name: 'Renamed' });
    expect((await db.courses.get(cid))!.name).toBe('Renamed');
    await reorder('topics', ['gst-04111--t02', 'gst-04111--t01']);
    expect((await db.topics.get('gst-04111--t02'))!.order).toBe(1);
    await deleteTopic(tid);
    expect(await db.topics.get(sub)).toBeUndefined();
    expect(await db.lessons.get(lid)).toBeUndefined();
    await toggleBookmark({ kind: 'course', entityId: cid, title: 'x', path: '/x' });
    await deleteCourse(cid);
    expect(await db.courses.get(cid)).toBeUndefined();
    expect(await db.bookmarks.count()).toBe(0);
  });

  it('backup round-trips including files, and merge never deletes', async () => {
    await seedIfEmpty();
    await db.files.put({ id: 'f1', blob: new Blob(['hello'], { type: 'text/plain' }), name: 'a.txt', mime: 'text/plain', size: 5, createdAt: 1 });
    await create('notes', { title: 'n', content: 'c', tags: [], pinned: false, courseId: null });
    const backup = JSON.parse(JSON.stringify(await exportData('full-backup')));
    await db.delete(); await db.open();
    const r = await importData(backup, 'replace');
    expect(r.courses).toBe(42);
    expect(await db.notes.count()).toBe(1);
    const f = await db.files.get('f1');
    expect(await f!.blob.text()).toBe('hello');
    await create('courses', { levelId: 'level-4', name: 'Kept', order: 1 });
    const cur = JSON.parse(JSON.stringify(await exportData('curriculum')));
    cur.tables.courses = cur.tables.courses.slice(0, 1);
    await importData(cur, 'merge');
    expect(await db.courses.count()).toBe(43);
    await expect(importData({ foo: 1 } as never)).rejects.toThrow();
  });

  it('restores only missing starter records without overwriting edits', async () => {
    await seedIfEmpty();
    await update('courses', 'gst-04111', { name: 'Edited' });
    await db.courses.delete('bet-05111');
    expect(await insertSeed(true)).toBe(1);
    expect((await db.courses.get('gst-04111'))!.name).toBe('Edited');
  });
});
