import { ProfileAvatar } from '../components/Brand';
import { useEffect, useRef, useState } from 'react';
import { DatabaseBackup, Download, FileJson, HardDrive, Moon, Plus, RefreshCcw, Settings, Sun, Trash2, Upload, UserRound } from 'lucide-react';
import { useSources, usePrefValue } from '../data/hooks';
import { create, exportData, importData, insertSeed, remove, setPref, tableCounts, update, type BackupFile } from '../data/repo';
import { useTheme } from '../lib/theme';
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader, Segmented, Select, Textarea, confirmDelete, download, fmtDate, timeAgo, toast } from '../components/ui';

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

function useFilePicker(onJson: (data: BackupFile) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input ref={ref} type="file" accept="application/json,.json" hidden onChange={async (e) => {
      const f = e.target.files?.[0]; e.target.value = '';
      if (!f) return;
      try { onJson(JSON.parse(await f.text())); } catch { toast('Could not read this file as JSON', 'err'); }
    }} />
  );
  return { input, open: () => ref.current?.click() };
}

const TEMPLATE = {
  app: 'biomed-academic-hub', kind: 'curriculum', version: 1, exportedAt: new Date().toISOString(),
  tables: {
    courses: [{ id: 'bet-05111', levelId: 'level-5', semesterId: null, code: 'BET 05111', name: 'Medical Electronics', aliases: [], credits: null, category: 'Medical Electronics', collection: 'core', verification: 'verified', prepStatus: 'outline', hasPractical: true, practicalSummary: '', topicsPending: false, description: '', objectives: '', outcomes: '', prerequisites: '', textbooks: '', labEquipment: '', teachingMethods: '', assessmentMethods: '', teachingNotes: '', sourceNotes: 'Confirmed against official module document.', sourceId: null, order: 4, archived: false, createdAt: 0, updatedAt: 0 }],
    topics: [{ id: 'bet-05111--t01', courseId: 'bet-05111', parentId: null, title: 'Example topic title', summary: '', order: 1, prepared: false, studied: false, verification: 'verified', archived: false, createdAt: 0, updatedAt: 0 }],
  },
};

export function ImportPage() {
  const sources = useSources() ?? [];
  const [preview, setPreview] = useState<BackupFile | null>(null);
  const [src, setSrc] = useState({ title: '', description: '', date: '' });
  const picker = useFilePicker((d) => {
    if (d?.app !== 'biomed-academic-hub') { toast('Not a BioMed Academic Hub file', 'err'); return; }
    setPreview(d);
  });
  return (
    <div>
      <PageHeader title="Import Curriculum" icon={<Upload />} subtitle="Bring in curriculum updates from JSON and record the official documents you verify against." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="pb-5">
          <CardHeader title="Import curriculum from JSON" icon={<FileJson size={16} />} subtitle="Records are merged by id: matching items are updated, new items are added, nothing is deleted." />
          <div className="mt-4 space-y-3 px-5">
            {picker.input}
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={picker.open}><Upload size={15} />Choose JSON file</Button>
              <Button onClick={() => download('curriculum-template.json', JSON.stringify(TEMPLATE, null, 2))}><Download size={15} />Download template</Button>
              <Button onClick={async () => download(`biomed-hub-curriculum-${stamp()}.json`, JSON.stringify(await exportData('curriculum'), null, 2))}><Download size={15} />Export current curriculum</Button>
            </div>
            {preview && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-500/30 dark:bg-blue-500/10">
                <div className="font-semibold">Ready to import ({preview.kind})</div>
                <ul className="mt-1 text-xs">{Object.entries(preview.tables).map(([k, v]) => <li key={k}>{k}: {(v as unknown[]).length} records</li>)}</ul>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="primary" onClick={async () => { try { const r = await importData(preview, 'merge'); toast(`Imported ${Object.values(r).reduce((a, b) => a + b, 0)} records`); setPreview(null); } catch (e) { toast(String((e as Error).message), 'err'); } }}>Merge into my hub</Button>
                  <Button size="sm" onClick={() => setPreview(null)}>Cancel</Button>
                </div>
              </div>
            )}
            <details className="text-xs text-slate-500"><summary className="cursor-pointer font-semibold">JSON format</summary>
              <p className="mt-2">Use the template. Supported tables: sources, levels, semesters, courses, topics, lessons, practicals (plus all others in a full backup). Keep the existing <code>id</code> to update a record; use a new id to add one. Set <code>verification</code> to <code>"verified"</code> only for data taken from an official document.</p>
            </details>
          </div>
        </Card>
        <Card className="pb-5">
          <CardHeader title="Curriculum sources" icon={<FileJson size={16} />} subtitle="Track where curriculum information came from." />
          <div className="mt-4 space-y-2 px-5">
            {sources.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 p-3 dark:border-white/[.08]">
                <div className="flex items-start justify-between gap-2"><div className="font-semibold">{s.title}</div><Badge tone={s.kind === 'official' ? 'emerald' : 'amber'}>{s.kind}</Badge></div>
                <p className="mt-1 text-xs text-slate-500">{s.description}</p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">{s.date && fmtDate(s.date)}
                  <span className="flex gap-2">
                    {s.kind !== 'official' && <button type="button" className="text-blue-600" onClick={() => update('sources', s.id, { kind: 'official' })}>Mark official</button>}
                    <button type="button" className="text-rose-600" onClick={async () => { if (confirmDelete(`source “${s.title}”`)) await remove('sources', s.id); }}>Delete</button>
                  </span>
                </div>
              </div>
            ))}
            <div className="grid gap-2 rounded-xl bg-slate-50 p-3 dark:bg-white/[.04]">
              <Input value={src.title} onChange={(e) => setSrc({ ...src, title: e.target.value })} placeholder="e.g. DIT Curriculum — Ordinary Diploma in Biomedical Equipment Engineering (2024)" aria-label="Source title" />
              <Textarea rows={2} value={src.description} onChange={(e) => setSrc({ ...src, description: e.target.value })} placeholder="Where you obtained it, which modules it covers" aria-label="Source description" />
              <div className="flex gap-2"><Input type="date" value={src.date} onChange={(e) => setSrc({ ...src, date: e.target.value })} aria-label="Source date" />
                <Button variant="primary" onClick={async () => { if (!src.title.trim()) return; await create('sources', { ...src, kind: 'official' }, 'src'); setSrc({ title: '', description: '', date: '' }); toast('Source added'); }}><Plus size={15} />Add official source</Button></div>
            </div>
          </div>
        </Card>
        <Card className="pb-5 xl:col-span-2">
          <CardHeader title="Starter curriculum" icon={<RefreshCcw size={16} />} subtitle="Re-adds any transcript courses, topics, practical placeholders and equipment pages you deleted. Existing records are never overwritten." />
          <div className="mt-4 px-5"><Button onClick={async () => { const n = await insertSeed(true); toast(n ? `Restored ${n} missing starter records` : 'Nothing missing — all starter records are present'); }}><RefreshCcw size={15} />Restore missing starter records</Button></div>
        </Card>
      </div>
    </div>
  );
}

/** Centre-crop an image file to a square WebP data URL. */
async function squareThumb(file: File, size: number): Promise<string> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  c.getContext('2d')!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  return c.toDataURL('image/webp', 0.85);
}

export function SettingsPage() {
  const { theme, set } = useTheme();
  const name = usePrefValue('profileName', 'Eng. Sadati');
  const role = usePrefValue('profileRole', 'Biomedical Engineer');
  const layout = usePrefValue<'grid' | 'list'>('courseLayout', 'grid');
  const [storage, setStorage] = useState<{ usage?: number; quota?: number; persisted?: boolean }>({});
  useEffect(() => {
    (async () => {
      const est = await navigator.storage?.estimate?.();
      const persisted = await navigator.storage?.persisted?.();
      setStorage({ usage: est?.usage, quota: est?.quota, persisted });
    })();
  }, []);
  return (
    <div>
      <PageHeader title="Settings" icon={<Settings />} subtitle="Profile, appearance and local storage." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="pb-5">
          <CardHeader title="Profile" icon={<UserRound size={16} />} />
          <div className="mt-4 grid gap-4 px-5">
            <div className="flex flex-wrap items-center gap-4">
              <ProfileAvatar size={72} />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[14px] border border-[color:var(--glass-border)] px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-400/60 focus-within:ring-2 focus-within:ring-cyan-500 dark:text-slate-100">
                  <Upload size={13} />Change photo
                  <input type="file" accept="image/*" className="sr-only" aria-label="Upload profile photo" onChange={async (e) => {
                    const f = e.target.files?.[0]; e.target.value = '';
                    if (!f) return;
                    try { await setPref('profilePhoto', await squareThumb(f, 256)); toast('Profile photo updated'); } catch { toast('Could not read that image', 'err'); }
                  }} />
                </label>
                <Button size="sm" variant="ghost" onClick={() => { setPref('profilePhoto', ''); toast('Default photo restored'); }}>Use default photo</Button>
              </div>
              <p className="w-full text-[11px] text-slate-500">Photos you upload stay in this browser and are included in backups.</p>
            </div>
            <Field label="Display name"><Input defaultValue={name} key={name} onBlur={(e) => setPref('profileName', e.target.value || 'Eng. Sadati')} /></Field>
            <Field label="Role / title"><Input defaultValue={role} key={role} onBlur={(e) => setPref('profileRole', e.target.value)} /></Field>
            <p className="text-xs text-slate-500">Professional focus: Biomedical Engineering, Clinical Engineering, Medical Instrumentation and Healthcare Technology Management.</p>
          </div>
        </Card>
        <Card className="pb-5">
          <CardHeader title="Appearance" icon={theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />} />
          <div className="mt-4 grid gap-4 px-5">
            <Field label="Theme"><Segmented value={theme} onChange={set} options={[{ value: 'light', label: 'Light', icon: <Sun size={13} /> }, { value: 'dark', label: 'Dark', icon: <Moon size={13} /> }]} /></Field>
            <Field label="Default course layout"><Select value={layout} onChange={(e) => setPref('courseLayout', e.target.value)} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} /></Field>
            <p className="text-xs text-slate-500">Shortcuts: <kbd>Ctrl/⌘ K</kbd> or <kbd>/</kbd> search · <kbd>Ctrl/⌘ Shift L</kbd> toggle theme · <kbd>Esc</kbd> close dialogs.</p>
          </div>
        </Card>
        <Card className="pb-5 lg:col-span-2">
          <CardHeader title="Local storage" icon={<HardDrive size={16} />} subtitle="All content lives in this browser's IndexedDB. Clearing site data erases it — export backups regularly." />
          <div className="mt-4 flex flex-wrap items-center gap-4 px-5 text-sm">
            <span>Used: <b>{storage.usage != null ? `${(storage.usage / 1024 / 1024).toFixed(1)} MB` : 'unknown'}</b>{storage.quota ? ` of ~${(storage.quota / 1024 / 1024 / 1024).toFixed(1)} GB available` : ''}</span>
            <Badge tone={storage.persisted ? 'emerald' : 'amber'}>{storage.persisted ? 'Persistent storage granted' : 'Best-effort storage'}</Badge>
            {!storage.persisted && <Button size="sm" onClick={async () => { const ok = await navigator.storage?.persist?.(); setStorage((s) => ({ ...s, persisted: ok })); toast(ok ? 'Browser will keep your data' : 'Browser declined — keep exporting backups', ok ? 'ok' : 'err'); }}>Request persistent storage</Button>}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function BackupPage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const last = usePrefValue<number | null>('lastBackupAt', null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const refresh = () => tableCounts().then(setCounts);
  useEffect(() => { refresh(); }, []);
  const picker = useFilePicker((d) => { if (d?.app !== 'biomed-academic-hub') { toast('Not a BioMed Academic Hub backup', 'err'); return; } setPending(d); });
  const restore = async (mode: 'merge' | 'replace') => {
    if (!pending) return;
    if (mode === 'replace' && !confirm('Replace mode clears every table included in the backup before restoring. Continue?')) return;
    try { const r = await importData(pending, mode); toast(`Restored ${Object.values(r).reduce((a, b) => a + b, 0)} records`); setPending(null); refresh(); }
    catch (e) { toast(String((e as Error).message), 'err'); }
  };
  return (
    <div>
      <PageHeader title="Backup and Restore" icon={<DatabaseBackup />} subtitle={last ? `Last full backup ${timeAgo(last)}.` : 'No full backup exported yet.'} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="pb-5">
          <CardHeader title="Export" icon={<Download size={16} />} />
          <div className="mt-4 space-y-3 px-5">
            <Button variant="primary" className="w-full" onClick={async () => { download(`biomed-hub-backup-${stamp()}.json`, JSON.stringify(await exportData('full-backup'))); toast('Full backup downloaded'); }}><DatabaseBackup size={16} />Download full backup (all content + files)</Button>
            <Button className="w-full" onClick={async () => download(`biomed-hub-curriculum-${stamp()}.json`, JSON.stringify(await exportData('curriculum'), null, 2))}><FileJson size={16} />Export curriculum as JSON</Button>
            <Button className="w-full" onClick={async () => download(`biomed-hub-notes-${stamp()}.json`, JSON.stringify(await exportData('notes'), null, 2))}><Download size={16} />Export personal notes and goals</Button>
            <p className="text-xs text-slate-500">Full backups include uploaded files (base64) and can be large. Store copies somewhere safe, e.g. a cloud drive.</p>
          </div>
        </Card>
        <Card className="pb-5">
          <CardHeader title="Restore" icon={<Upload size={16} />} />
          <div className="mt-4 space-y-3 px-5">
            {picker.input}
            <Button className="w-full" onClick={picker.open}><Upload size={16} />Choose backup file…</Button>
            {pending && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
                <div className="font-semibold">{pending.kind} from {fmtDate(Date.parse(pending.exportedAt))}</div>
                <div className="mt-1 text-xs">{Object.entries(pending.tables).map(([k, v]) => `${k}: ${(v as unknown[]).length}`).join(' · ')}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="primary" onClick={() => restore('merge')}>Merge (keep existing, update matching)</Button>
                  <Button size="sm" variant="danger" onClick={() => restore('replace')}><Trash2 size={13} />Replace included tables</Button>
                  <Button size="sm" onClick={() => setPending(null)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        </Card>
        <Card className="pb-5 lg:col-span-2">
          <CardHeader title="What is stored" icon={<HardDrive size={16} />} action={<Button size="sm" variant="ghost" onClick={refresh}><RefreshCcw size={13} />Refresh</Button>} />
          <div className="mt-4 grid grid-cols-2 gap-2 px-5 sm:grid-cols-4 lg:grid-cols-7">
            {Object.entries(counts).map(([k, v]) => <div key={k} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/[.04]"><div className="text-lg font-bold">{v}</div><div className="text-[11px] capitalize text-slate-500">{k}</div></div>)}
          </div>
        </Card>
      </div>
    </div>
  );
}
