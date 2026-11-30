import { describe, expect, it } from 'vitest';
import { buildSeedCourses, buildSeedPracticals, buildSeedEquipment } from '../src/data/seed';
import { courseProgress } from '../src/lib/progress';
import { search } from '../src/lib/search';

const { courses, topics } = buildSeedCourses();
const byCode = (code: string) => courses.find((c) => c.code === code)!;

describe('seed curriculum (from transcript)', () => {
  it('contains every module code from the transcript exactly once', () => {
    const codes = [
      'GST 04111', 'GST 04112', 'GST 04113', 'BET 04111', 'BET 04112', 'COT 04111', 'BET 04113',
      'GST 05111', 'GST 05112', 'GST 05113', 'BET 05111', 'BET 05112', 'BET 05113', 'BET 05114',
      'GST 06111', 'GST 06112', 'EET 06113', 'MET 06111', 'BET 06111', 'BET 06112', 'BET 06113', 'BET 06114',
      'GST 06213', 'GST 06214', 'COT 06211', 'EET 06211', 'EET 06212', 'EET 06213', 'EET 06214', 'EET 06215',
    ];
    for (const c of codes) expect(courses.filter((x) => x.code === c)).toHaveLength(1);
    expect(courses.filter((c) => c.code).length).toBe(codes.length);
  });
  it('keeps supplementary subject areas without inventing codes or credits', () => {
    const sup = courses.filter((c) => c.collection === 'supplementary');
    expect(sup.map((c) => c.name).sort()).toEqual([
      'Advanced Mathematics for Engineering', 'Biomedical Engineering', 'Biomedical Equipment Technology', 'Computer Programming',
      'Electrical Engineering', 'Electrical Engineering Technology', 'Engineering Drawing', 'Engineering Management',
      'Materials Science', 'Mechanical Engineering', 'Mechanical Engineering', 'Project Management',
    ].sort());
    for (const c of sup) { expect(c.code).toBeNull(); expect(c.credits).toBeNull(); expect(c.verification).toBe('supplementary'); }
  });
  it('only Level 6 courses carry credits and semesters, matching the transcript totals', () => {
    const s1 = courses.filter((c) => c.semesterId === 'l6-sem-1');
    const s2 = courses.filter((c) => c.semesterId === 'l6-sem-2');
    expect(s1.reduce((t, c) => t + (c.credits ?? 0), 0)).toBe(65);
    expect(s2.reduce((t, c) => t + (c.credits ?? 0), 0)).toBe(58);
    expect(courses.filter((c) => c.levelId !== 'level-6' && (c.credits != null || c.semesterId))).toHaveLength(0);
  });
  it('imports all transcript topic lists', () => {
    const count = (code: string) => topics.filter((t) => t.courseId === byCode(code).id).length;
    expect(count('GST 04111')).toBe(10);
    expect(count('GST 04112')).toBe(9);
    expect(count('GST 04113')).toBe(8);
    expect(count('BET 04111')).toBe(8);
    expect(count('BET 04112')).toBe(9);
    expect(count('GST 05112')).toBe(8);
    expect(count('GST 05113')).toBe(8);
    const supTopics = topics.filter((t) => courses.find((c) => c.id === t.courseId)?.collection === 'supplementary').length;
    expect(supTopics).toBe(12 * 8);
    expect(topics.length).toBe(10 + 9 + 8 + 8 + 9 + 8 + 8 + 96);
  });
  it('treats the Level 5 "Mathematics for Engineering" heading as an alias, not a duplicate', () => {
    expect(courses.filter((c) => c.name === 'Mathematics for Engineering')).toHaveLength(1);
    expect(byCode('GST 05112').aliases.join(' ')).toMatch(/Mathematics for Engineering/);
  });
  it('marks courses without outlines as Topics Pending and nothing as completed', () => {
    expect(byCode('BET 05111').topicsPending).toBe(true);
    expect(byCode('GST 04111').topicsPending).toBe(false);
    expect(courses.some((c) => c.prepStatus === 'completed' || c.verification === 'verified')).toBe(false);
    expect(topics.some((t) => t.prepared || t.studied)).toBe(false);
  });
  it('labels suggested practicals separately and adds radiation safety to imaging practicals', () => {
    const pr = buildSeedPracticals();
    expect(pr.filter((p) => p.origin === 'suggested')).toHaveLength(12);
    const imaging = pr.find((p) => p.title === 'Medical imaging system familiarization')!;
    expect(imaging.safety).toMatch(/No servicing/);
    expect(new Set(pr.map((p) => p.id)).size).toBe(pr.length);
    expect(buildSeedEquipment()).toHaveLength(16);
  });
});

describe('progress', () => {
  it('is 0% for an imported outline and rises only when items are marked', () => {
    const id = byCode('GST 04111').id;
    expect(courseProgress(id, topics, [], []).percent).toBe(0);
    const marked = topics.map((t) => (t.courseId === id && t.order <= 5 ? { ...t, prepared: true } : t));
    expect(courseProgress(id, marked, [], []).percent).toBe(50);
    expect(courseProgress(id, marked, [], []).studyPercent).toBe(0);
  });
});

describe('search', () => {
  const data = { courses, topics, lessons: [], practicals: buildSeedPracticals(), equipment: buildSeedEquipment(), formulas: [], questions: [], resources: [], notes: [], plans: [], interview: [] };
  it('finds courses by module code', () => {
    const hits = search(data, 'BET 06112');
    expect(hits[0].kind).toBe('Course');
    expect(hits[0].title).toBe('Medical Imaging Equipment');
  });
  it('finds topics, equipment and practicals', () => {
    expect(search(data, 'thevenin').some((h) => h.kind === 'Topic')).toBe(true);
    expect(search(data, 'ventilator').some((h) => h.kind === 'Equipment')).toBe(true);
    expect(search(data, 'ohm').some((h) => h.kind === 'Laboratory')).toBe(true);
  });
});
