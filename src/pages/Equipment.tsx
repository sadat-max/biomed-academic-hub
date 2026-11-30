import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Activity, Bed, Droplets, FlaskRound, HeartPulse, Hospital, Pencil, Plus, Printer, ScanLine, ShieldAlert, Smile, Stethoscope, Syringe, Trash2, Accessibility,
} from 'lucide-react';
import { useEquipment } from '../data/hooks';
import { create, recordRecent, remove, update } from '../data/repo';
import { EQUIPMENT_CATEGORIES, EQUIPMENT_SECTIONS, type Equipment } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownEditor, MarkdownView } from '../components/Markdown';
import { Badge, BookmarkButton, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, confirmDelete, cx, toast } from '../components/ui';
import { NotFound } from './NotFound';

const CAT_ICON: Record<string, React.ReactNode> = {
  'Diagnostic equipment': <Activity size={18} />, 'Therapeutic equipment': <HeartPulse size={18} />, 'Medical imaging equipment': <ScanLine size={18} />,
  'Laboratory equipment': <FlaskRound size={18} />, 'Intensive care equipment': <Bed size={18} />, 'Operating theatre equipment': <Syringe size={18} />,
  'Rehabilitation equipment': <Accessibility size={18} />, 'Sterilization equipment': <Droplets size={18} />, 'Dental equipment': <Smile size={18} />, 'Hospital infrastructure': <Hospital size={18} />,
};
const STATUS = [{ value: 'outline', label: 'Outline only' }, { value: 'developing', label: 'In development' }, { value: 'ready', label: 'Ready' }];

function NewEquipment({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('');
  const [cat, setCat] = useState<string>(EQUIPMENT_CATEGORIES[0]);
  const nav = useNavigate();
  const save = async () => {
    if (!name.trim()) { toast('Name is required', 'err'); return; }
    const id = await create('equipment', { name: name.trim(), category: cat, sections: {}, relatedCourseIds: [], status: 'outline', archived: false }, 'eq');
    toast('Equipment page created'); setName(''); onClose(); nav(`/equipment/${id}?edit=1`);
  };
  return (
    <Modal open={open} onClose={onClose} dirty={!!name} title="Add equipment" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Create page</Button></>}>
      <div className="space-y-4">
        <Field label="Equipment name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Pulse oximeter" /></Field>
        <Field label="Category"><Select value={cat} onChange={(e) => setCat(e.target.value)} options={EQUIPMENT_CATEGORIES.map((c) => ({ value: c, label: c }))} /></Field>
      </div>
    </Modal>
  );
}

export function EquipmentPage() {
  const list = (useEquipment() ?? []).filter((e) => !e.archived);
  const [sp, setSp] = useSearchParams();
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => { if (sp.get('new')) { setOpen(true); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  const shown = list.filter((e) => (!cat || e.category === cat) && (!q || e.name.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <PageHeader title="Medical Equipment Encyclopedia" icon={<Stethoscope />} accent="from-rose-500 to-pink-600"
        subtitle="Editable equipment pages linked to related courses. Pages start as structured outlines — no technical specifications are pre-filled."
        actions={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />Add equipment</Button>} />
      <div className="mb-5 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search equipment…" className="!w-56 !py-1.5" aria-label="Search equipment" />
        <button type="button" onClick={() => setCat('')} className={cx('rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset', !cat ? 'bg-blue-600 text-white ring-blue-600' : 'ring-slate-200 text-slate-600 hover:bg-white dark:ring-night-600 dark:text-slate-300')}>All ({list.length})</button>
        {EQUIPMENT_CATEGORIES.map((c) => {
          const n = list.filter((e) => e.category === c).length;
          return <button key={c} type="button" onClick={() => setCat(c)} className={cx('rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset', cat === c ? 'bg-blue-600 text-white ring-blue-600' : 'ring-slate-200 text-slate-600 hover:bg-white dark:ring-night-600 dark:text-slate-300')}>{c.replace(' equipment', '')} ({n})</button>;
        })}
      </div>
      {!shown.length ? <EmptyState icon={<Stethoscope />} title="No equipment in this category yet" action={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={15} />Add equipment</Button>} /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((e) => {
            const filled = EQUIPMENT_SECTIONS.filter((s) => e.sections[s.key]?.trim()).length;
            return (
              <Link key={e.id} to={`/equipment/${e.id}`} className="card-hover group rounded-2xl border border-slate-200 bg-white p-4 dark:border-night-700 dark:bg-night-850">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow">{CAT_ICON[e.category] ?? <Stethoscope size={18} />}</span>
                  <div className="min-w-0"><div className="truncate font-semibold group-hover:text-blue-600">{e.name}</div><div className="text-[11px] text-slate-500">{e.category}</div></div>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500"><span>{filled}/{EQUIPMENT_SECTIONS.length} sections</span><Badge tone={e.status === 'ready' ? 'emerald' : e.status === 'developing' ? 'blue' : 'slate'}>{STATUS.find((s) => s.value === e.status)?.label}</Badge></div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-night-700"><div className="h-full rounded-full bg-rose-500" style={{ width: `${(filled / EQUIPMENT_SECTIONS.length) * 100}%` }} /></div>
                <div className="mt-2 text-[11px] text-slate-500">{e.relatedCourseIds.length} related course{e.relatedCourseIds.length === 1 ? '' : 's'}</div>
              </Link>
            );
          })}
        </div>
      )}
      <NewEquipment open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export function EquipmentDetail() {
  const { id } = useParams();
  const list = useEquipment();
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const editing = sp.get('edit') === '1';
  const nav = useNavigate();
  const e = list?.find((x) => x.id === id);
  useEffect(() => { if (e) recordRecent('equipment', e.name, `/equipment/${e.id}`); }, [e?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list || A.loading) return null;
  if (!e) return <NotFound />;
  const setEdit = (v: boolean) => { if (v) sp.set('edit', '1'); else sp.delete('edit'); setSp(sp, { replace: true }); };
  const toggleCourse = (cid: string) => update('equipment', e.id, { relatedCourseIds: e.relatedCourseIds.includes(cid) ? e.relatedCourseIds.filter((x) => x !== cid) : [...e.relatedCourseIds, cid] });
  const rel = A.courses.filter((c) => e.relatedCourseIds.includes(c.id));
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <Card className="mb-4 flex flex-wrap items-center gap-4 p-5">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg">{CAT_ICON[e.category] ?? <Stethoscope />}</span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-500">{e.category}</div>
            {editing ? <Input defaultValue={e.name} onBlur={(ev) => ev.target.value.trim() && update('equipment', e.id, { name: ev.target.value.trim() })} className="mt-1 !text-lg !font-bold" aria-label="Equipment name" />
              : <h1 className="text-2xl font-bold">{e.name}</h1>}
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <Select aria-label="Status" value={e.status} onChange={(ev) => update('equipment', e.id, { status: ev.target.value })} className="!w-auto !py-1.5 !text-xs" options={STATUS} />
            {editing && <Select aria-label="Category" value={e.category} onChange={(ev) => update('equipment', e.id, { category: ev.target.value })} className="!w-auto !py-1.5 !text-xs" options={EQUIPMENT_CATEGORIES.map((c) => ({ value: c, label: c }))} />}
            <Button variant={editing ? 'primary' : 'secondary'} onClick={() => setEdit(!editing)}><Pencil size={15} />{editing ? 'Done' : 'Edit'}</Button>
            <BookmarkButton kind="equipment" entityId={e.id} title={e.name} path={`/equipment/${e.id}`} />
            <Button size="icon" aria-label="Print" title="Print" onClick={() => window.print()}><Printer size={16} /></Button>
            <Button size="icon" aria-label="Delete equipment" title="Delete" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`“${e.name}”`)) { await remove('equipment', e.id); toast('Deleted'); nav('/equipment'); } }}><Trash2 size={16} /></Button>
          </div>
        </Card>
        <div className="mb-4 flex gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
          <ShieldAlert size={16} className="shrink-0" />Use manufacturer documentation and recognised standards as sources. Technical specifications vary by make and model — record the source for every value.
        </div>
        <div className="space-y-3">
          {EQUIPMENT_SECTIONS.map((s) => (
            <Card key={s.key} id={`sec-${s.key}`} className="print-avoid p-5">
              <h2 className="mb-2 font-semibold">{s.label}</h2>
              {editing ? <MarkdownEditor value={e.sections[s.key] ?? ''} onSave={(v) => update('equipment', e.id, { sections: { ...e.sections, [s.key]: v } })} minHeight={110} defaultMode="write" />
                : e.sections[s.key]?.trim() ? <MarkdownView content={e.sections[s.key]} compact /> : <p className="text-sm italic text-slate-400">Not written yet.</p>}
            </Card>
          ))}
        </div>
      </div>
      <aside className="no-print space-y-4 xl:sticky xl:top-20 xl:self-start">
        <Card className="p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Sections</div>
          <ul className="space-y-0.5 text-sm">{EQUIPMENT_SECTIONS.map((s) => (
            <li key={s.key}><button type="button" onClick={() => document.getElementById(`sec-${s.key}`)?.scrollIntoView({ behavior: 'smooth' })} className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left hover:text-blue-600">
              <span className={cx('h-1.5 w-1.5 rounded-full', e.sections[s.key]?.trim() ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-night-600')} />{s.label}</button></li>
          ))}</ul>
        </Card>
        <Card className="p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Related courses</div>
          {rel.map((c) => <Link key={c.id} to={`/courses/${c.id}`} className="block rounded-lg px-2 py-1 text-sm hover:bg-slate-50 hover:text-blue-600 dark:hover:bg-night-800">{courseLabel(c)}</Link>)}
          {!rel.length && <p className="text-xs text-slate-500">None linked.</p>}
          {editing && (
            <details className="mt-2"><summary className="cursor-pointer text-xs font-semibold text-blue-600">Link courses…</summary>
              <div className="mt-2 max-h-60 space-y-0.5 overflow-y-auto">{A.courses.filter((c) => !c.archived).map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={e.relatedCourseIds.includes(c.id)} onChange={() => toggleCourse(c.id)} className="accent-blue-600" />{courseLabel(c)}</label>
              ))}</div>
            </details>
          )}
        </Card>
      </aside>
    </div>
  );
}

export type { Equipment };
