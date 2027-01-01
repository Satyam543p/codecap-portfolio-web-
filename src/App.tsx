import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './app/AppShell';
import { ArcadePage } from './app/ArcadePage';
import { ContactPage } from './app/ContactPage';
import { HomePage } from './app/HomePage';
import { JourneyPage } from './app/JourneyPage';
import { NotFoundPage } from './app/NotFoundPage';
import { WorkPage } from './app/WorkPage';
import { WritingPage } from './app/WritingPage';
import { projects, type Project } from './content';
import { fetchGuestbook, fetchPublishedPosts } from './content/adapters/contentClient';
import { fetchAllPostEngagements } from './content/adapters/postEngagement';
import { useAgentStore } from './features/agent/store';

const AdminPage = lazy(() =>
  import('./app/AdminPage').then((m) => ({ default: m.AdminPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Satyam Pandey — Full-Stack & AI Engineer',
  '/work': 'Work & Case Files — Satyam Pandey',
  '/journey': 'Journey & Timeline — Satyam Pandey',
  '/writing': 'Writing & Dispatches — Satyam Pandey',
  '/contact': 'Contact & Commit Wall — Satyam Pandey',
  '/arcade': 'Code Blaster Arcade — Satyam Pandey',
  '/admin': 'Portfolio CMS — Satyam Pandey',
};

function RouteTitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    document.title = ROUTE_TITLES[normalized] ?? '404 — Satyam Pandey';
  }, [pathname]);
  return null;
}

function BackgroundWarmup() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPublishedPosts();
      void fetchAllPostEngagements([]);
      void fetchGuestbook();
    }, 800);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}

function AppRoutes() {
  const [activeProject, setActiveProject] = useState<Project | null>(() => {
    if (typeof window === 'undefined') return null;
    const slug = new URLSearchParams(window.location.search).get('project');
    return projects.find((p) => p.slug === slug) ?? null;
  });

  const sendToAgent = useAgentStore((s) => s.send);

  const inspectProject = useCallback((project: Project) => {
    setActiveProject(project);
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.slug);
    window.history.pushState({ project: project.slug }, '', url);
  }, []);

  const popProject = useCallback(() => {
    setActiveProject(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.pushState({}, '', url);
    }
  }, []);

  const handleAskProject = useCallback(
    (project: Project) => {
      void sendToAgent(`Tell me about ${project.title}`, {
        section: 'work',
        projectSlug: project.slug,
      });
    },
    [sendToAgent]
  );

  return (
    <AppShell
      activeProject={activeProject}
      onInspectProject={inspectProject}
      onPopProject={popProject}
      onAskProject={handleAskProject}
    >
      <ScrollToTop />
      <RouteTitleSync />
      <BackgroundWarmup />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/work"
          element={
            <WorkPage
              onInspectProject={inspectProject}
              onAskProject={handleAskProject}
            />
          }
        />
        <Route path="/journey" element={<JourneyPage />} />
        <Route path="/writing" element={<WritingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/arcade" element={<ArcadePage />} />
        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <div className="mx-auto max-w-4xl px-4 py-16 font-mono-data text-sm text-ink-soft">
                  Loading CMS…
                </div>
              }
            >
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
