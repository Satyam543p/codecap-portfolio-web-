import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import { AppShell } from './app/AppShell';
import { ArcadePage } from './app/ArcadePage';
import { ContactPage } from './app/ContactPage';
import { HomePage } from './app/HomePage';
import { JourneyPage } from './app/JourneyPage';
import { NotFoundPage } from './app/NotFoundPage';
import { WorkPage } from './app/WorkPage';
import { WritingPage } from './app/WritingPage';

const noop = () => {};

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <AppShell
          activeProject={null}
          onInspectProject={noop}
          onPopProject={noop}
          onAskProject={noop}
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/work"
              element={<WorkPage onInspectProject={noop} onAskProject={noop} />}
            />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/writing" element={<WritingPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/arcade" element={<ArcadePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </StaticRouter>
    </StrictMode>
  );
}
