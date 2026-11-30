import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookMarked, Download, ExternalLink, Eye, File, FileImage, FileVideo, Library, Link2, Pencil, Plus, Trash2, UploadCloud } from 'lucide-react';
import { useResources } from '../data/hooks';
import { create, deleteFile, getFile, remove, saveFile, update } from '../data/repo';
import { RESOURCE_TYPES, type Resource, type ResourceType } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownView } from '../components/Markdown';
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Modal, PageHeader, Select, Textarea, confirmDelete, cx, toast } from '../components/ui';

const guessType = (f: File): ResourceType =>
  f.type === 'application/pdf' ? 'PDF document' : f.type.startsWith('image/') ? 'Image' : f.type.startsWith('video/') ? 'Video'
    : /presentation|powerpoint|\.pptx?$/i.test(f.type + f.name) ? 'Presentation' : /word|\.docx?$/i.test(f.type + f.name) ? 'Word document' : 'PDF document';

const blank = (): Partial<Resource> => ({ title: '', type: 'PDF document', url: '', fileId: null, fileName: '', mime: '', size: 0, description: '', citation: '', levelIds: [], courseIds: [], topicIds: [], archived: false });

export function ResourceForm({ open, onClose, resource, defaults }: { open: boolean; onClose: () => void; resource?: Resource; defaults?: Partial<Resource> }) {
  const A = useAcademic();
  const [f, setF] = useState<Partial<Resource>>(blank());
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [courseQ, setCourseQ] = useState('');
  useEffect(() => { if (open) { setF(resource ? { ...resource } : { ...blank(), ...defaults }); setFile(null); setCourseQ(''); } }, [open, resource]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = <K extends keyof Resource>(k: K, v: Resource[K]) => setF((x) => ({ ...x, [k]: v }));
  const pick = (fl?: File) => {
    if (!fl) return;
    if (fl.size > 50 * 1024 * 1024) { toast('Files over 50 MB are not stored locally. Add a link instead.', 'err'); return; }
    setFile(fl); setF((x) => ({ ...x, title: x.title || fl.name.replace(/\.[^.]+$/, ''), type: guessType(fl) }));
  };
  const toggleCourse = (id: string) => {
    const cur = f.courseIds ?? [];
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    const levels = [...new Set(next.map((cid) => A.courses.find((c) => c.id === cid)?.levelId).filter(Boolean) as string[])];
    setF((x) => ({ ...x, courseIds: next, levelIds: levels }));
  };
  const save = async () => {
    if (!f.title?.trim()) { toast('Title is required', 'err'); return; }
    const data = { ...f };
    if (file) {
      if (resource?.fileId) await deleteFile(resource.fileId);
      const rec = await saveFile(file);
      Object.assign(data, { fileId: rec.id, fileName: rec.name, mime: rec.mime, size: rec.size });
    }
    if (resource) await update('resources', resource.id, data); else await create('resources', data, 'res');
    toast('Resource saved'); onClose();
  };
  const courses = A.courses.filter((c) => !c.archived && (!courseQ || courseLabel(c).toLowerCase().includes(courseQ.toLowerCase())));
  return (
    <Modal open={open} onClose={onClose} dirty={!!file || (!!f.title && !resource)} wide title={resource ? 'Edit resource' : 'Add resource'}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save resource</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          className={cx('flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition sm:col-span-2', drag ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10' : 'border-slate-300 hover:border-blue-400 dark:border-white/[.12]')}>
          <UploadCloud size={28} className="text-blue-500" />
          <span className="mt-2 text-sm font-semibold">{file ? file.name : f.fileName ? `Current file: ${f.fileName} (drop to replace)` : 'Drag and drop a file here, or click to browse'}</span>
          <span className="text-xs text-slate-500">PDF, PowerPoint, Word, images, video — stored in this browser (IndexedDB). Max 50 MB.</span>
          <input type="file" hidden onChange={(e) => pick(e.target.files?.[0])} />
        </label>
        <Field label="Title"><Input value={f.title ?? ''} onChange={(e) => s('title', e.target.value)} /></Field>
        <Field label="Resource type"><Select value={f.type} onChange={(e) => s('type', e.target.value as ResourceType)} options={RESOURCE_TYPES.map((t) => ({ value: t, label: t }))} /></Field>
        <Field label="External link (optional)" className="sm:col-span-2"><Input value={f.url ?? ''} onChange={(e) => s('url', e.target.value)} placeholder="https://…" /></Field>
        <Field label="Description"><Textarea value={f.description ?? ''} onChange={(e) => s('description', e.target.value)} /></Field>
        <Field label="Citation / reference" hint="Author, year, title, publisher. Only use material you are authorised to use."><Textarea value={f.citation ?? ''} onChange={(e) => s('citation', e.target.value)} /></Field>
        <div className="sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Attach to courses (one resource, many courses — no duplication)</span>
          <Input value={courseQ} onChange={(e) => setCourseQ(e.target.value)} placeholder="Filter courses…" className="mb-2 !py-1.5" />
          <div className="grid max-h-48 gap-1 overflow-y-auto rounded-xl border border-slate-200 p-2 sm:grid-cols-2 dark:border-white/[.08]">
            {courses.map((c) => (
              <label key={c.id} className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-slate-50 dark:hover:bg-white/[.05]">
                <input type="checkbox" checked={(f.courseIds ?? []).includes(c.id)} onChange={() => toggleCourse(c.id)} className="accent-blue-600" />
                <span className="truncate">{courseLabel(c)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

async function openFile(r: Resource, dl = false) {
  if (!r.fileId) { if (r.url) window.open(r.url, '_blank', 'noopener'); return; }
  const f = await getFile(r.fileId);
  if (!f) { toast('File not found in local storage', 'err'); return; }
  const url = URL.createObjectURL(f.blob);
  if (dl) { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); }
  else window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function Thumb({ r }: { r: Resource }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let u = '';
    if (r.fileId && r.mime.startsWith('image/')) getFile(r.fileId).then((f) => { if (f) { u = URL.createObjectURL(f.blob); setSrc(u); } });
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [r.fileId, r.mime]);
  if (src) return <img src={src} alt="" className="h-full w-full object-cover" />;
  const Icon = r.mime.startsWith('video/') ? FileVideo : r.type === 'Image' ? FileImage : r.fileId ? File : Link2;
  return <Icon size={22} />;
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  const A = useAcademic();
  const [editing, setEditing] = useState<Resource | undefined>();
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {resources.map((r) => (
          <Card key={r.id} id={r.id} className="flex gap-3 p-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-500 dark:bg-white/[.04]"><Thumb r={r} /></div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{r.title}</div>
              <div className="mt-0.5 flex flex-wrap gap-1"><Badge>{r.type}</Badge>{r.fileId && <Badge tone="cyan">{(r.size / 1024 / 1024).toFixed(2)} MB</Badge>}</div>
              {r.courseIds.length > 0 && <div className="mt-1 truncate text-[11px] text-slate-500">{r.courseIds.map((id) => A.courses.find((c) => c.id === id)?.code ?? A.courses.find((c) => c.id === id)?.name).filter(Boolean).join(', ')}</div>}
              {r.description && <div className="mt-1 line-clamp-2 text-xs text-slate-500">{r.description}</div>}
              <div className="mt-1.5 flex gap-0.5">
                {(r.fileId || r.url) && <IconButton label={r.fileId ? 'Preview' : 'Open link'} className="!h-7 !w-7" onClick={() => openFile(r)}>{r.fileId ? <Eye size={14} /> : <ExternalLink size={14} />}</IconButton>}
                {r.fileId && <IconButton label="Download" className="!h-7 !w-7" onClick={() => openFile(r, true)}><Download size={14} /></IconButton>}
                <IconButton label="Edit" className="!h-7 !w-7" onClick={() => setEditing(r)}><Pencil size={14} /></IconButton>
                <IconButton label="Delete" className="!h-7 !w-7 hover:!text-rose-600" onClick={async () => { if (confirmDelete(`resource “${r.title}”`)) { if (r.fileId) await deleteFile(r.fileId); await remove('resources', r.id); toast('Resource deleted'); } }}><Trash2 size={14} /></IconButton>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <ResourceForm open={!!editing} onClose={() => setEditing(undefined)} resource={editing} />
    </>
  );
}

export function ResourcesPage() {
  const A = useAcademic();
  const all = useResources() ?? [];
  const [sp, setSp] = useSearchParams();
  const type = sp.get('type') ?? '';
  const [level, setLevel] = useState('');
  const [course, setCourse] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => { if (sp.get('new')) { setOpen(true); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  const setType = (v: string) => { if (v) sp.set('type', v); else sp.delete('type'); setSp(sp, { replace: true }); };
  const list = all.filter((r) => !r.archived && (!type || r.type === type) && (!level || r.levelIds.includes(level)) && (!course || r.courseIds.includes(course))
    && (!q || (r.title + r.description + r.fileName + r.citation).toLowerCase().includes(q.toLowerCase())));
  const title = type === 'Past paper' ? 'Past Papers' : type === 'Presentation' ? 'Presentation Materials' : 'Biomedical Engineering Library';
  return (
    <div>
      <PageHeader title={title} icon={<Library />} accent="from-cyan-600 to-blue-600"
        subtitle="Centralised library of documents, presentations, images, videos, manuals, datasheets, articles and links — organised by level, course and type."
        actions={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />Add resource</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search library…" className="!w-56 !py-1.5" aria-label="Search library" />
        <Select aria-label="Type" className="!w-auto !py-1.5 !text-xs" value={type} onChange={(e) => setType(e.target.value)} options={[{ value: '', label: 'All types' }, ...RESOURCE_TYPES.map((t) => ({ value: t, label: t }))]} />
        <Select aria-label="Level" className="!w-auto !py-1.5 !text-xs" value={level} onChange={(e) => setLevel(e.target.value)} options={[{ value: '', label: 'All levels' }, ...A.levels.map((l) => ({ value: l.id, label: l.name }))]} />
        <Select aria-label="Course" className="!w-auto !max-w-xs !py-1.5 !text-xs" value={course} onChange={(e) => setCourse(e.target.value)} options={[{ value: '', label: 'All courses' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} />
      </div>
      {list.length ? <ResourceList resources={list} /> : (
        <EmptyState icon={<Library />} title={all.length ? 'No resources match these filters' : 'Your library is empty'} action={<Button variant="primary" onClick={() => setOpen(true)}><UploadCloud size={15} />Upload or link a resource</Button>}>
          Files are stored privately in this browser. Do not upload copyrighted textbooks without authorisation.
        </EmptyState>
      )}
      <ResourceForm open={open} onClose={() => setOpen(false)} defaults={type ? { type: type as ResourceType } : {}} />
    </div>
  );
}

export function ReferencesPage() {
  const A = useAcademic();
  const res = (useResources() ?? []).filter((r) => !r.archived && (r.citation || ['Textbook reference', 'Research article', 'Service manual', 'Datasheet'].includes(r.type)));
  const withBooks = A.courses.filter((c) => c.textbooks.trim());
  const lessonRefs = A.lessons.filter((l) => l.references.trim() && !l.archived);
  return (
    <div>
      <PageHeader title="Reference Materials" icon={<BookMarked />} subtitle="Every reference recorded across courses, lessons and the library, in one place." />
      <div className="space-y-6">
        <section>
          <h2 className="mb-2 font-semibold">Library references ({res.length})</h2>
          {res.length ? <ResourceList resources={res} /> : <p className="text-sm text-slate-500">No reference-type resources yet. <Link className="text-blue-600" to="/resources?new=1&type=Textbook%20reference">Add one</Link>.</p>}
        </section>
        <section>
          <h2 className="mb-2 font-semibold">Course textbooks ({withBooks.length})</h2>
          {withBooks.length ? <div className="grid gap-3 md:grid-cols-2">{withBooks.map((c) => <Card key={c.id} className="p-4"><Link to={`/courses/${c.id}?tab=references`} className="font-semibold hover:text-blue-600">{courseLabel(c)}</Link><MarkdownView content={c.textbooks} compact /></Card>)}</div>
            : <p className="text-sm text-slate-500">Add recommended textbooks on any course's Overview or References tab.</p>}
        </section>
        <section>
          <h2 className="mb-2 font-semibold">Lesson references ({lessonRefs.length})</h2>
          {lessonRefs.length ? <div className="grid gap-3 md:grid-cols-2">{lessonRefs.map((l) => <Card key={l.id} className="p-4"><Link to={`/courses/${l.courseId}/lessons/${l.id}`} className="font-semibold hover:text-blue-600">{l.title}</Link><MarkdownView content={l.references} compact /></Card>)}</div>
            : <p className="text-sm text-slate-500">References added in a lesson's side panel appear here.</p>}
        </section>
      </div>
    </div>
  );
}
