import { useState } from 'react';
import { GraduationCap, LayoutGrid, List, Plus, Layers } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CourseCard, CourseForm, CourseRow, useAcademic } from '../components/course';
import { FilterBar, useCourseFilters } from '../components/filters';
import { Button, EmptyState, PageHeader, Segmented, Select } from '../components/ui';
import { usePrefValue } from '../data/hooks';
import { setPref } from '../data/repo';

export function CoursesPage() {
  const A = useAcademic();
  const f = useCourseFilters();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const layout = usePrefValue<'grid' | 'list'>('courseLayout', 'grid');
  const [sort, setSort] = useState('curriculum');
  const [adding, setAdding] = useState(false);
  const sup = sp.get('collection') === 'supplementary';
  let list = f.apply(A.courses);
  list = [...list].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'code') return (a.code ?? 'zzz').localeCompare(b.code ?? 'zzz');
    if (sort === 'progress') return (A.progress.get(b.id)?.percent ?? 0) - (A.progress.get(a.id)?.percent ?? 0);
    if (sort === 'updated') return b.updatedAt - a.updatedAt;
    const la = A.levelOf(a.levelId)?.order ?? 0, lb = A.levelOf(b.levelId)?.order ?? 0;
    return la - lb || a.order - b.order;
  });
  if (A.loading) return null;
  return (
    <div>
      <PageHeader title={sup ? 'Supplementary Courses' : 'All Courses'} icon={sup ? <Layers /> : <GraduationCap />}
        accent={sup ? 'from-purple-600 to-fuchsia-500' : undefined}
        subtitle={sup
          ? 'Subject areas mentioned in the transcript but not in the module lists. Kept here until their curriculum status is verified.'
          : `${list.length} of ${A.courses.filter((c) => !c.archived).length} courses across ${A.levels.length} academic levels`}
        actions={<>
          <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="!w-auto !py-1.5 !text-xs"
            options={[{ value: 'curriculum', label: 'Sort: curriculum order' }, { value: 'code', label: 'Sort: module code' }, { value: 'name', label: 'Sort: name' }, { value: 'progress', label: 'Sort: progress' }, { value: 'updated', label: 'Sort: recently updated' }]} />
          <Segmented value={layout} onChange={(v) => setPref('courseLayout', v)} options={[{ value: 'grid', label: 'Grid', icon: <LayoutGrid size={13} /> }, { value: 'list', label: 'List', icon: <List size={13} /> }]} />
          <Button variant="primary" onClick={() => setAdding(true)}><Plus size={16} />Add course</Button>
        </>} />
      <div className="mb-5"><FilterBar levels={A.levels} semesters={A.semesters} courses={A.courses} f={f} /></div>
      {!list.length ? (
        <EmptyState icon={<GraduationCap />} title="No courses match these filters" action={<Button onClick={f.clear}>Clear filters</Button>} />
      ) : layout === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((c) => <CourseCard key={c.id} course={c} level={A.levelOf(c.levelId)} semester={A.semesterOf(c.semesterId)} p={A.progress.get(c.id)} />)}
        </div>
      ) : (
        <div className="space-y-2">
          {list.map((c) => <CourseRow key={c.id} course={c} level={A.levelOf(c.levelId)} semester={A.semesterOf(c.semesterId)} p={A.progress.get(c.id)} />)}
        </div>
      )}
      <CourseForm open={adding} onClose={() => setAdding(false)} onSaved={(id) => nav(`/courses/${id}`)} />
    </div>
  );
}
