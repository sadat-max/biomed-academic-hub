import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import katex from 'katex';
import {
  Bold, Code2, Columns2, Eye, Heading2, ImagePlus, Info, Italic, Lightbulb, Link2, List, ListOrdered, PenLine, Quote, ShieldAlert, Sigma, Sparkles, Table2, Target, TriangleAlert, Video,
} from 'lucide-react';
import { getFile, saveFile } from '../data/repo';
import { cx, Segmented, toast } from './ui';

export const slugify = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const textOf = (n: ReactNode): string =>
  Children.toArray(n).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : '')).join('');

export function extractHeadings(md: string): { level: number; text: string; id: string }[] {
  const out: { level: number; text: string; id: string }[] = [];
  let inCode = false;
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) inCode = !inCode;
    const m = !inCode && /^(#{2,3})\s+(.+?)\s*#*$/.exec(line);
    if (m) out.push({ level: m[1].length, text: m[2].replace(/[*_`]/g, ''), id: slugify(m[2].replace(/[*_`]/g, '')) });
  }
  return out;
}

function StoredMedia({ id, alt }: { id: string; alt: string }) {
  const [src, setSrc] = useState<{ url: string; mime: string } | null>(null);
  useEffect(() => {
    let url = '';
    getFile(id).then((f) => { if (f) { url = URL.createObjectURL(f.blob); setSrc({ url, mime: f.mime }); } });
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [id]);
  if (!src) return <span className="text-xs text-slate-400">[{alt || 'file'} — not found in local storage]</span>;
  if (src.mime.startsWith('video/')) return <video src={src.url} controls className="rounded-xl" />;
  return <img src={src.url} alt={alt} className="rounded-xl" />;
}

function youtubeId(url: string) {
  const m = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/.exec(url);
  return m?.[1];
}

// ─── Study callouts: paragraphs that start with a bold label ("**Tip:** …") become coloured callout boxes ───
type CalloutKind = 'answer' | 'tip' | 'avoid' | 'key' | 'safety' | 'info';
const CALLOUT_RULES: [RegExp, CalloutKind][] = [
  [/^(model answer|suggested|how to structure|use star|structure)/, 'answer'],
  [/^(tip|tips|presentation tips)/, 'tip'],
  [/^(avoid|do not|errors|limitations|errors and limitations|challenges)/, 'avoid'],
  [/^(close with|key|simple rule|in short|show|always ask)/, 'key'],
  [/^(safety|main safety)/, 'safety'],
  [/^(why it matters|importance|link to|biomedical engineer|in practice|good practice|example|also|benefits|use:|key idea)/, 'info'],
];
export const CALLOUT_STYLE: Record<CalloutKind, { box: string; label: string; icon: ReactNode }> = {
  answer: { box: 'border-blue-500/25 bg-blue-500/[.06] dark:border-cyan-300/25 dark:bg-cyan-300/[.06]', label: 'text-blue-700 dark:text-cyan-200', icon: <Sparkles size={15} /> },
  tip: { box: 'border-amber-500/30 bg-amber-400/[.09] dark:border-amber-300/25 dark:bg-amber-300/[.07]', label: 'text-amber-700 dark:text-amber-200', icon: <Lightbulb size={15} /> },
  avoid: { box: 'border-rose-500/25 bg-rose-500/[.06] dark:border-rose-300/25 dark:bg-rose-400/[.07]', label: 'text-rose-700 dark:text-rose-200', icon: <TriangleAlert size={15} /> },
  key: { box: 'border-emerald-500/30 bg-emerald-500/[.07] dark:border-emerald-300/25 dark:bg-emerald-300/[.07]', label: 'text-emerald-700 dark:text-emerald-200', icon: <Target size={15} /> },
  safety: { box: 'border-rose-500/30 bg-rose-500/[.07] dark:border-rose-300/30 dark:bg-rose-400/[.08]', label: 'text-rose-700 dark:text-rose-200', icon: <ShieldAlert size={15} /> },
  info: { box: 'border-violet-500/25 bg-violet-500/[.06] dark:border-violet-300/25 dark:bg-violet-400/[.07]', label: 'text-violet-700 dark:text-violet-200', icon: <Info size={15} /> },
};
type HastNode = { type: string; tagName?: string; value?: string; children?: HastNode[] };
const hastText = (n?: HastNode): string => (!n ? '' : n.type === 'text' ? n.value ?? '' : (n.children ?? []).map(hastText).join(''));
function calloutKind(label: string): CalloutKind | null {
  const l = label.toLowerCase().replace(/[:*]/g, '').trim();
  for (const [re, k] of CALLOUT_RULES) if (re.test(l)) return k;
  return null;
}
function StudyParagraph({ node, children }: { node?: HastNode; children?: ReactNode }) {
  const kids = (node?.children ?? []).filter((c) => !(c.type === 'text' && !c.value?.trim()));
  const first = kids[0];
  if (first?.tagName === 'strong') {
    const label = hastText(first);
    // A paragraph that is only a bold label acts as a section heading.
    if (kids.length === 1) {
      const k = calloutKind(label);
      return <h4 className={cx('study-heading', k && CALLOUT_STYLE[k].label)}>{k && CALLOUT_STYLE[k].icon}<span>{label.replace(/:$/, '')}</span></h4>;
    }
    const k = calloutKind(label);
    if (k) return <div data-kind={k} className={cx('study-callout', CALLOUT_STYLE[k].box)}><span className={cx('study-callout-icon', CALLOUT_STYLE[k].label)}>{CALLOUT_STYLE[k].icon}</span><div className="min-w-0 flex-1">{children}</div></div>;
  }
  return <p>{children}</p>;
}

export function MarkdownView({ content, className, compact, study }: { content: string; className?: string; compact?: boolean; study?: boolean }) {
  if (!content?.trim()) return <p className="text-sm italic text-slate-400 dark:text-slate-500">Nothing here yet.</p>;
  return (
    <div className={cx('prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:font-bold prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-table:text-sm prose-img:mx-auto prose-pre:bg-slate-900 prose-code:before:content-none prose-code:after:content-none',
      compact ? 'prose-sm' : 'prose-base leading-relaxed', study && 'study-answer', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        urlTransform={(url) => url}
        components={{
          h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
          h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
          a: ({ href, children }) => <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{children}</a>,
          img: ({ src, alt }) => {
            const s = String(src ?? '');
            if (s.startsWith('file:')) return <StoredMedia id={s.slice(5)} alt={alt ?? ''} />;
            const yt = youtubeId(s);
            if (yt) return <span className="block aspect-video"><iframe className="h-full w-full rounded-xl" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={alt ?? 'video'} allowFullScreen /></span>;
            if (/\.(mp4|webm|ogg)$/i.test(s)) return <video src={s} controls className="rounded-xl" />;
            return <img src={s} alt={alt ?? ''} />;
          },
          table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
          ...(study ? { p: ({ node, children }: { node?: unknown; children?: ReactNode }) => <StudyParagraph node={node as HastNode}>{children}</StudyParagraph> } : {}),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function Tex({ latex, block }: { latex: string; block?: boolean }) {
  let html = '';
  try { html = katex.renderToString(latex, { displayMode: block, throwOnError: false }); } catch { html = latex; }
  return <span className={block ? 'block overflow-x-auto py-1' : ''} dangerouslySetInnerHTML={{ __html: html }} />;
}

type Mode = 'write' | 'split' | 'preview';

/**
 * Markdown editor with toolbar, live preview, KaTeX, image/video upload to local storage and autosave.
 * `onSave` is called (debounced) whenever text changes; `autosave=false` turns it into a controlled field.
 */
export function MarkdownEditor({ value, onChange, onSave, autosave = true, minHeight = 260, placeholder, defaultMode = 'split' }:
  { value: string; onChange?: (v: string) => void; onSave?: (v: string) => Promise<void> | void; autosave?: boolean; minHeight?: number; placeholder?: string; defaultMode?: Mode }) {
  const [text, setText] = useState(value);
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [state, setState] = useState<'saved' | 'dirty' | 'saving'>('saved');
  const ta = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const lastSaved = useRef(value);

  useEffect(() => { if (value !== lastSaved.current && state === 'saved') { setText(value); lastSaved.current = value; } }, [value, state]);

  useEffect(() => {
    if (!autosave || !onSave || text === lastSaved.current) return;
    setState('dirty');
    const t = setTimeout(async () => { setState('saving'); await onSave(text); lastSaved.current = text; setState('saved'); }, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    if (state === 'saved') return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [state]);

  const set = (v: string) => { setText(v); onChange?.(v); };
  const wrap = (before: string, after = before, ph = 'text') => {
    const el = ta.current; if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const sel = text.slice(s, e) || ph;
    const next = text.slice(0, s) + before + sel + after + text.slice(e);
    set(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length); });
  };
  const insert = (snippet: string) => {
    const el = ta.current; const s = el?.selectionStart ?? text.length;
    set(text.slice(0, s) + snippet + text.slice(s));
    requestAnimationFrame(() => el?.focus());
  };
  const onFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) { toast('File is larger than 25 MB', 'err'); return; }
    const rec = await saveFile(f);
    insert(`\n![${f.name}](file:${rec.id})\n`);
    toast('File stored locally and inserted');
  };

  const tools: [ReactNode, string, () => void][] = [
    [<Heading2 size={15} />, 'Heading', () => insert('\n## Heading\n')],
    [<Bold size={15} />, 'Bold', () => wrap('**')],
    [<Italic size={15} />, 'Italic', () => wrap('_')],
    [<List size={15} />, 'Bullet list', () => insert('\n- item\n- item\n')],
    [<ListOrdered size={15} />, 'Numbered list', () => insert('\n1. step\n2. step\n')],
    [<Quote size={15} />, 'Callout / quote', () => insert('\n> **Important:** \n')],
    [<Table2 size={15} />, 'Table', () => insert('\n| Column | Column |\n|---|---|\n| value | value |\n')],
    [<Sigma size={15} />, 'Equation (KaTeX)', () => insert('\n$$\nV = I R\n$$\n')],
    [<Code2 size={15} />, 'Code block', () => insert('\n```\ncode\n```\n')],
    [<Link2 size={15} />, 'Link', () => wrap('[', '](https://)', 'link text')],
    [<Video size={15} />, 'Embed video (YouTube or .mp4 URL)', () => insert('\n![video](https://www.youtube.com/watch?v=VIDEO_ID)\n')],
    [<ImagePlus size={15} />, 'Upload image / video', () => file.current?.click()],
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/[.12] dark:bg-night-900"
      onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-2 py-1.5 dark:border-white/[.08] dark:bg-night-850">
        <div className="flex flex-wrap items-center gap-0.5">
          {tools.map(([icon, label, fn]) => (
            <button key={label} type="button" title={label} aria-label={label} onClick={fn} disabled={mode === 'preview'}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-blue-600 focus-ring disabled:opacity-30 dark:text-slate-400 dark:hover:bg-white/[.07] dark:hover:text-blue-300">{icon}</button>
          ))}
          <input ref={file} type="file" accept="image/*,video/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <div className="flex items-center gap-2">
          {autosave && onSave && (
            <span className={cx('text-[11px] font-semibold', state === 'saved' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400')}>
              {state === 'saved' ? 'All changes saved' : state === 'saving' ? 'Saving…' : 'Unsaved changes'}
            </span>
          )}
          <Segmented value={mode} onChange={setMode} options={[
            { value: 'write', label: 'Write', icon: <PenLine size={13} /> },
            { value: 'split', label: 'Split', icon: <Columns2 size={13} /> },
            { value: 'preview', label: 'Preview', icon: <Eye size={13} /> },
          ]} />
        </div>
      </div>
      <div className={cx('grid', mode === 'split' && 'md:grid-cols-2')}>
        {mode !== 'preview' && (
          <textarea ref={ta} value={text} onChange={(e) => set(e.target.value)} placeholder={placeholder ?? 'Write in Markdown. Use $…$ for inline maths and $$…$$ for display equations.'}
            spellCheck aria-label="Markdown editor"
            className="w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-ink outline-none dark:text-slate-100"
            style={{ minHeight }} />
        )}
        {mode !== 'write' && (
          <div className={cx('overflow-auto p-4', mode === 'split' && 'border-t border-slate-100 md:border-l md:border-t-0 dark:border-white/[.08]')} style={{ minHeight, maxHeight: mode === 'split' ? 640 : undefined }}>
            <MarkdownView content={text} compact />
          </div>
        )}
      </div>
    </div>
  );
}
