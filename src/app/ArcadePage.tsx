import { Suspense, lazy } from 'react';
import { FeatureErrorBoundary } from './FeatureErrorBoundary';

const LazyCodeBlasterGame = lazy(() =>
  import('../features/code-blaster').then((m) => ({ default: m.CodeBlasterGame })),
);

export function ArcadePage() {
  return (
    <section className="h-full w-full overflow-hidden bg-[#070A10]">
      <FeatureErrorBoundary fallbackTitle="Code Blaster failed to load">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#070A10] font-mono text-sm text-slate-400">
              Booting Code Machine arena...
            </div>
          }
        >
          <LazyCodeBlasterGame />
        </Suspense>
      </FeatureErrorBoundary>
    </section>
  );
}
