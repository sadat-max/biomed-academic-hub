import { useEffect, useState } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LogoMark } from './components/Brand';
import { ThemeProvider } from './lib/theme';
import { seedIfEmpty } from './data/repo';
import { Dashboard } from './pages/Dashboard';
import { Explorer } from './pages/Explorer';
import { CoursesPage } from './pages/Courses';
import { CourseDetail } from './pages/CourseDetail';
import { LessonPage } from './pages/LessonPage';
import { LevelPage } from './pages/LevelPage';
import { BookmarksPage, RecentPage } from './pages/RecentBookmarks';
import { EquipmentDetail, EquipmentPage } from './pages/Equipment';
import { ReferencesPage, ResourcesPage } from './pages/Resources';
import { LabDetail, LabsPage } from './pages/Labs';
import { FormulasPage } from './pages/Formulas';
import { SimulationsPage } from './pages/Simulations';
import { QuestionsPage } from './pages/Questions';
import { AssessmentPrint, AssessmentsPage } from './pages/Assessments';
import { WorkspacePage } from './pages/Workspace';
import { ProgressPage } from './pages/Progress';
import { NotesPage } from './pages/Notes';
import { InterviewPage } from './pages/Interview';
import { ManageCourses, ManageTopics } from './pages/Manage';
import { BackupPage, ImportPage, SettingsPage } from './pages/System';
import { NotFound } from './pages/NotFound';

export function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { seedIfEmpty().then(() => setReady(true)).catch((e) => setError(String(e?.message ?? e))); }, []);
  if (error) return <div className="p-10 text-center text-rose-600">Could not open local database: {error}. IndexedDB must be enabled in this browser (private windows may block it).</div>;
  if (!ready) return <div className="flex min-h-screen items-center justify-center bg-[#eef3fa] dark:bg-night-900"><LogoMark size={56} className="animate-pulse" /></div>;
  return (
    <ThemeProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="workspace" element={<WorkspacePage />} />
            <Route path="explorer" element={<Explorer />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="courses/:courseId" element={<CourseDetail />} />
            <Route path="courses/:courseId/lessons/:lessonId" element={<LessonPage />} />
            <Route path="levels/:levelId" element={<LevelPage />} />
            <Route path="levels/:levelId/:section" element={<LevelPage />} />
            <Route path="recent" element={<RecentPage />} />
            <Route path="bookmarks" element={<BookmarksPage />} />
            <Route path="equipment" element={<EquipmentPage />} />
            <Route path="equipment/:id" element={<EquipmentDetail />} />
            <Route path="resources" element={<ResourcesPage />} />
            <Route path="references" element={<ReferencesPage />} />
            <Route path="labs" element={<LabsPage />} />
            <Route path="labs/:id" element={<LabDetail />} />
            <Route path="formulas" element={<FormulasPage />} />
            <Route path="simulations" element={<SimulationsPage />} />
            <Route path="questions" element={<QuestionsPage />} />
            <Route path="assessments" element={<AssessmentsPage />} />
            <Route path="assessments/:id/print" element={<AssessmentPrint />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="notes" element={<NotesPage />} />
            <Route path="interview" element={<InterviewPage />} />
            <Route path="manage/courses" element={<ManageCourses />} />
            <Route path="manage/topics" element={<ManageTopics />} />
            <Route path="import" element={<ImportPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="backup" element={<BackupPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ThemeProvider>
  );
}
