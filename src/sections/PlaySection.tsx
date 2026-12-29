import { lazy, Suspense } from 'react';
import { FeatureErrorBoundary } from '../app/FeatureErrorBoundary';
import { Sheet, Well } from '../ui';

const LazyBalanceStackGame = lazy(() =>
  import('../features/balance-stack/BalanceStackGame').then((m) => ({
    default: m.BalanceStackGame,
  }))
);

export function PlaySection() {
  return (
    <section
      id="play"
      aria-labelledby="play-heading"
      className="border-t-[1.5px] border-ink py-16 md:py-24"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-3 space-y-2">
          <div className="font-mono-data text-[13px] text-ink-soft">
            frame 04 · play()
          </div>
          <h2 id="play-heading" className="font-display text-[40px] text-ink">
            Balance the Stack
          </h2>
          <p className="text-[15px] text-ink-soft">
            60-second LIFO bracket matching. Capacity 8 frames.
          </p>
        </aside>

        <div className="lg:col-span-9">
          <FeatureErrorBoundary fallbackTitle="Balance the Stack">
            <Suspense
              fallback={
                <Sheet className="p-6 md:p-8">
                  <Well className="p-6 text-center font-mono-data text-sm text-ink-soft">
                    Loading Balance the Stack…
                  </Well>
                </Sheet>
              }
            >
              <LazyBalanceStackGame />
            </Suspense>
          </FeatureErrorBoundary>
        </div>
      </div>
    </section>
  );
}
