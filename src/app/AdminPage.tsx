import { lazy, Suspense, useEffect } from 'react';
import { FeatureErrorBoundary } from './FeatureErrorBoundary';

const LazyAdminPanel = lazy(() =>
  import('../features/admin').then((m) => ({ default: m.AdminPanel })),
);

export function AdminPage() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);

    document.body.dataset.hideMascot = 'true';
    window.dispatchEvent(new Event('codecap:mascot-visibility'));

    return () => {
      document.head.removeChild(meta);
      delete document.body.dataset.hideMascot;
      window.dispatchEvent(new Event('codecap:mascot-visibility'));
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl py-2">
      <FeatureErrorBoundary fallbackTitle="Admin CMS failed to load">
        <Suspense
          fallback={
            <div className="rounded-2xl border-2 border-[#2E3444] bg-[#121620] p-8 font-mono-data text-sm text-ink-soft">
              Loading CMS console…
            </div>
          }
        >
          <LazyAdminPanel />
        </Suspense>
      </FeatureErrorBoundary>
    </section>
  );
}
