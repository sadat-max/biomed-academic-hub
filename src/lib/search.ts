import type {
  Course, Equipment, Formula, InterviewItem, Lesson, Note, Practical, Question, Resource, TeachingPlan, Topic,
} from '../data/types';

export interface SearchData {
  courses: Course[]; topics: Topic[]; lessons: Lesson[]; practicals: Practical[]; equipment: Equipment[];
  formulas: Formula[]; questions: Question[]; resources: Resource[]; notes: Note[]; plans: TeachingPlan[]; interview: InterviewItem[];
}

export type SearchKind =
  | 'Course' | 'Topic' | 'Lesson' | 'Laboratory' | 'Equipment' | 'Formula' | 'Question' | 'Resource' | 'Reference' | 'Note' | 'Plan' | 'Interview';

export interface SearchHit { kind: SearchKind; title: string; subtitle: string; path: string; score: number; }

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

function scoreText(q: string[], title: string, body = ''): number {
  const t = norm(title);
  const b = norm(body);
  let score = 0;
  for (const term of q) {
    if (t === term) score += 12;
    else if (t.startsWith(term)) score += 8;
    else if (t.includes(term)) score += 5;
    else if (b.includes(term)) score += 1;
    else return 0; // every term must match somewhere
  }
  return score;
}

function snippet(body: string, q: string[]): string {
  const b = body.replace(/[#>*_`$\\]/g, ' ').replace(/\s+/g, ' ');
  const i = norm(b).indexOf(q[0]);
  if (i < 0) return b.slice(0, 90);
  return (i > 30 ? '…' : '') + b.slice(Math.max(0, i - 30), i + 70) + '…';
}

export function search(data: SearchData, query: string, limit = 40): SearchHit[] {
  const q = norm(query).split(/\s+/).filter(Boolean);
  if (!q.length) return [];
  const courseName = new Map(data.courses.map((c) => [c.id, c.code ? `${c.code} · ${c.name}` : c.name]));
  const hits: SearchHit[] = [];
  const push = (kind: SearchKind, title: string, body: string, subtitle: string, path: string, boost = 0) => {
    const s = scoreText(q, title, body);
    if (s > 0) hits.push({ kind, title, subtitle: subtitle || snippet(body, q), path, score: s + boost });
  };
  const compact = q.join('');
  for (const c of data.courses) {
    const codeHit = c.code && norm(c.code).replace(/\s/g, '').includes(compact) && compact.length >= 3;
    push('Course', c.name, [c.code, ...c.aliases, c.category, c.description, c.objectives, c.outcomes, c.sourceNotes].join(' '),
      [c.code, c.category].filter(Boolean).join(' · '), `/courses/${c.id}`, codeHit ? 25 : 3);
    if (c.textbooks) push('Reference', `References — ${c.name}`, c.textbooks, snippet(c.textbooks, q), `/courses/${c.id}?tab=references`);
  }
  for (const t of data.topics) push('Topic', t.title, t.summary, `${courseName.get(t.courseId) ?? ''}`, `/courses/${t.courseId}?tab=topics#${t.id}`, 1);
  for (const l of data.lessons) {
    push('Lesson', l.title, [l.content, l.objectives, l.quickNotes].join(' '), courseName.get(l.courseId) ?? '', `/courses/${l.courseId}/lessons/${l.id}`, 1);
    if (l.references) push('Reference', `References — ${l.title}`, l.references, snippet(l.references, q), `/courses/${l.courseId}/lessons/${l.id}`);
    if (l.formulas) push('Formula', `Formulas — ${l.title}`, l.formulas, snippet(l.formulas, q), `/courses/${l.courseId}/lessons/${l.id}`);
  }
  for (const p of data.practicals)
    push('Laboratory', p.title, [p.objectives, p.procedure, p.equipment, p.theory].join(' '), `${p.number} · ${courseName.get(p.courseId) ?? ''}`, `/labs/${p.id}`);
  for (const e of data.equipment) push('Equipment', e.name, [e.category, ...Object.values(e.sections)].join(' '), e.category, `/equipment/${e.id}`, 1);
  for (const f of data.formulas) push('Formula', f.title, [f.latex, f.description, f.variables].join(' '), f.description, `/formulas#${f.id}`);
  for (const qn of data.questions) push('Question', qn.text.slice(0, 120), [qn.answer, qn.explanation, qn.type].join(' '), `${qn.type} · ${courseName.get(qn.courseId ?? '') ?? 'Unassigned'}`, `/questions#${qn.id}`);
  for (const r of data.resources) {
    push('Resource', r.title, [r.description, r.fileName, r.type, r.url].join(' '), r.type, `/resources#${r.id}`);
    if (r.citation) push('Reference', r.citation.slice(0, 100), r.title, r.type, `/resources#${r.id}`);
  }
  for (const n of data.notes) push('Note', n.title || 'Untitled note', [n.content, ...n.tags].join(' '), 'Personal note', `/notes?open=${n.id}`);
  for (const p of data.plans) push('Plan', p.title, [p.objectives, p.notes, p.kind].join(' '), `${p.kind} · ${p.date || 'No date'}`, `/workspace?open=${p.id}`);
  for (const i of data.interview) push('Interview', i.question, [i.answer, i.notes, i.category].join(' '), i.category, `/interview#${i.id}`);
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
