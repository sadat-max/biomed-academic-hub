import { Link } from 'react-router-dom';
import { Bookmark, Clock, Trash2 } from 'lucide-react';
import { db } from '../data/db';
import { useBookmarks, useRecents } from '../data/hooks';
import { Badge, Button, Card, EmptyState, IconButton, PageHeader, timeAgo } from '../components/ui';

export function RecentPage() {
  const list = useRecents() ?? [];
  return (
    <div>
      <PageHeader title="Recently Viewed" icon={<Clock />} subtitle="Courses, lessons, practicals and equipment you opened recently."
        actions={list.length > 0 && <Button onClick={() => db.recents.clear()}><Trash2 size={15} />Clear history</Button>} />
      {!list.length ? <EmptyState icon={<Clock />} title="Nothing viewed yet">Open any course or lesson and it will appear here.</EmptyState> : (
        <Card className="divide-y divide-slate-100 dark:divide-night-700">
          {list.map((r) => (
            <Link key={r.id} to={r.path} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/[.05]">
              <Badge tone="blue" className="w-20 justify-center capitalize">{r.kind}</Badge><span className="flex-1 truncate font-medium">{r.title}</span><span className="text-xs text-slate-500">{timeAgo(r.viewedAt)}</span>
            </Link>
          ))}
        </Card>
      )}
    </div>
  );
}

export function BookmarksPage() {
  const list = useBookmarks() ?? [];
  return (
    <div>
      <PageHeader title="Bookmarks" icon={<Bookmark />} accent="from-amber-500 to-orange-500" subtitle="Your saved courses, lessons, practicals and equipment pages." />
      {!list.length ? <EmptyState icon={<Bookmark />} title="No bookmarks yet">Use the bookmark icon on any course card, lesson, practical or equipment page.</EmptyState> : (
        <Card className="divide-y divide-slate-100 dark:divide-night-700">
          {list.map((b) => (
            <div key={b.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/[.05]">
              <Badge tone="amber" className="w-20 justify-center capitalize">{b.kind}</Badge>
              <Link to={b.path} className="flex-1 truncate font-medium hover:text-blue-600">{b.title}</Link>
              <span className="text-xs text-slate-500">{timeAgo(b.createdAt)}</span>
              <IconButton label="Remove bookmark" onClick={() => db.bookmarks.delete(b.id)}><Trash2 size={15} /></IconButton>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
