import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Plus, SquareFunction, Trash2 } from 'lucide-react';
import { useFormulas } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import type { Formula } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { Tex } from '../components/Markdown';
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Modal, PageHeader, Select, Textarea, confirmDelete, toast } from '../components/ui';

function FormulaForm({ open, onClose, f0 }: { open: boolean; onClose: () => void; f0?: Formula }) {
  const A = useAcademic();
  const [f, setF] = useState<Partial<Formula>>({});
  useEffect(() => { if (open) setF(f0 ? { ...f0 } : { title: '', latex: '', description: '', variables: '', courseIds: [], origin: 'user' }); }, [open, f0]);
  const save = async () => {
    if (!f.title?.trim() || !f.latex?.trim()) { toast('Title and formula are required', 'err'); return; }
    if (f0) await update('formulas', f0.id, f); else await create('formulas', f, 'fx');
    toast('Formula saved'); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} dirty={!!f.latex && !f0} wide title={f0 ? 'Edit formula' : 'Add formula'} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name"><Input value={f.title ?? ''} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Course"><Select value={f.courseIds?.[0] ?? ''} onChange={(e) => setF({ ...f, courseIds: e.target.value ? [e.target.value] : [] })} options={[{ value: '', label: '— General —' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
        <Field label="Formula (LaTeX)" className="sm:col-span-2" hint="e.g. X_C = \dfrac{1}{2\pi f C}"><Textarea className="font-mono" value={f.latex ?? ''} onChange={(e) => setF({ ...f, latex: e.target.value })} /></Field>
        <div className="rounded-xl bg-slate-50 p-4 text-center sm:col-span-2 dark:bg-white/[.04]">{f.latex ? <Tex latex={f.latex} block /> : <span className="text-sm text-slate-400">Live preview</span>}</div>
        <Field label="Description"><Textarea value={f.description ?? ''} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <Field label="Variables and units"><Textarea value={f.variables ?? ''} onChange={(e) => setF({ ...f, variables: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}

export function FormulasPage() {
  const list = useFormulas() ?? [];
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState('');
  const [course, setCourse] = useState('');
  const [edit, setEdit] = useState<Formula | undefined>();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (sp.get('new')) { setOpen(true); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  const shown = list.filter((f) => (!course || f.courseIds.includes(course)) && (!q || (f.title + f.description + f.latex).toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <PageHeader title="Engineering Formula Library" icon={<SquareFunction />} accent="from-indigo-600 to-violet-500"
        subtitle="Formulas rendered with KaTeX. Starter entries are standard textbook relationships; edit or remove them freely."
        actions={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />Add formula</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search formulas…" className="!w-56 !py-1.5" aria-label="Search formulas" />
        <Select aria-label="Course" className="!w-auto !max-w-xs !py-1.5 !text-xs" value={course} onChange={(e) => setCourse(e.target.value)} options={[{ value: '', label: 'All courses' }, ...A.courses.filter((c) => list.some((f) => f.courseIds.includes(c.id))).map((c) => ({ value: c.id, label: courseLabel(c) }))]} />
      </div>
      {!shown.length ? <EmptyState icon={<SquareFunction />} title="No formulas found" /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((f) => (
            <Card key={f.id} id={f.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div><h3 className="font-semibold">{f.title}</h3>{f.origin === 'starter' && <Badge tone="cyan">Starter entry</Badge>}</div>
                <div className="flex"><IconButton label="Edit formula" onClick={() => setEdit(f)}><Pencil size={15} /></IconButton>
                  <IconButton label="Delete formula" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`formula “${f.title}”`)) { await remove('formulas', f.id); toast('Deleted'); } }}><Trash2 size={15} /></IconButton></div>
              </div>
              <div className="my-4 rounded-xl bg-gradient-to-br from-slate-50 to-blue-50 py-4 text-center text-lg dark:from-night-800 dark:to-night-700"><Tex latex={f.latex} block /></div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{f.description}</p>
              {f.variables && <p className="mt-2 text-xs text-slate-500">{f.variables}</p>}
            </Card>
          ))}
        </div>
      )}
      <FormulaForm open={open} onClose={() => setOpen(false)} />
      <FormulaForm open={!!edit} onClose={() => setEdit(undefined)} f0={edit} />
    </div>
  );
}
