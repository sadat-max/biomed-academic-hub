import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, NotebookPen, Pin, PinOff, Plus, Trash2 } from 'lucide-react';
import { useNotes } from '../data/hooks';
import { create, exportData, remove, update } from '../data/repo';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownEditor } from '../components/Markdown';
import { Button, Card, EmptyState, IconButton, Input, PageHeader, Select, confirmDelete, cx, download, timeAgo, toast } from '../components/ui';

export function NotesPage() {
  const notes = useNotes() ?? [];
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const [sel, setSel] = useState<string | null>(sp.get('open'));
  const [q, setQ] = useState('');
  const add = async () => { const id = await create('notes', { title: 'Untitled note', content: '', courseId: null, tags: [], pinned: false }, 'note'); setSel(id); };
  useEffect(() => { if (sp.get('new')) { add(); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = notes.filter((n) => !q || (n.title + n.content + n.tags.join(' ')).toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const cur = notes.find((n) => n.id === sel) ?? shown[0];
  return (
    <div>
      <PageHeader title="Personal Notes" icon={<NotebookPen />} accent="from-emerald-600 to-teal-500" subtitle="Private notes with Markdown, equations and images. Autosaved locally."
        actions={<>
          <Button onClick={async () => { download(`biomed-hub-notes-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(await exportData('notes'), null, 2)); toast('Notes exported'); }}><Download size={15} />Export notes</Button>
          <Button onClick={() => download('biomed-hub-notes.md', notes.map((n) => `# ${n.title}\n\n${n.content}\n`).join('\n---\n\n'), 'text/markdown')}><Download size={15} />Markdown</Button>
          <Button variant="primary" onClick={add}><Plus size={16} />New note</Button>
        </>} />
      {!notes.length ? <EmptyState icon={<NotebookPen />} title="No notes yet" action={<Button variant="primary" onClick={add}><Plus size={15} />Write a note</Button>} /> : (
        <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
          <Card className="p-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes…" className="mb-2 !py-1.5" aria-label="Search notes" />
            <div className="max-h-[70vh] space-y-1 overflow-y-auto">
              {shown.map((n) => (
                <button key={n.id} type="button" onClick={() => setSel(n.id)} className={cx('w-full rounded-xl px-3 py-2 text-left', cur?.id === n.id ? 'bg-blue-50 dark:bg-blue-500/15' : 'hover:bg-slate-50 dark:hover:bg-white/[.05]')}>
                  <div className="flex items-center gap-1 truncate text-sm font-semibold">{n.pinned && <Pin size={12} className="text-amber-500" />}{n.title || 'Untitled'}</div>
                  <div className="truncate text-xs text-slate-500">{timeAgo(n.updatedAt)} · {n.content.slice(0, 60) || 'Empty'}</div>
                </button>
              ))}
            </div>
          </Card>
          {cur && (
            <div key={cur.id} className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Input defaultValue={cur.title} onBlur={(e) => update('notes', cur.id, { title: e.target.value })} className="!w-auto flex-1 !text-lg !font-semibold" aria-label="Note title" />
                <Select aria-label="Course" value={cur.courseId ?? ''} onChange={(e) => update('notes', cur.id, { courseId: e.target.value || null })} className="!w-auto !max-w-[14rem] !py-1.5 !text-xs" options={[{ value: '', label: 'No course' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} />
                <Input defaultValue={cur.tags.join(', ')} onBlur={(e) => update('notes', cur.id, { tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })} placeholder="tags, comma-separated" className="!w-48 !py-1.5 !text-xs" aria-label="Tags" />
                <IconButton label={cur.pinned ? 'Unpin' : 'Pin'} onClick={() => update('notes', cur.id, { pinned: !cur.pinned })}>{cur.pinned ? <PinOff size={16} /> : <Pin size={16} />}</IconButton>
                <IconButton label="Delete note" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`note “${cur.title}”`)) { await remove('notes', cur.id); setSel(null); toast('Note deleted'); } }}><Trash2 size={16} /></IconButton>
              </div>
              <MarkdownEditor value={cur.content} onSave={(v) => update('notes', cur.id, { content: v })} minHeight={460} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
