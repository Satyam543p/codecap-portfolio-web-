import { Link } from 'react-router-dom';
import { Sheet } from '../ui';

export function NotFoundPage() {
  return (
    <main className="min-h-screen bg-paper text-ink px-6 py-16 md:px-12 flex items-center">
      <div className="mx-auto w-full max-w-3xl">
        <Sheet className="p-8 space-y-6">
          <div className="font-mono-data text-[13px] text-coral">
            404 · frame not found
          </div>
          <h1 className="font-display text-[40px] text-ink">
            This frame is not on the stack.
          </h1>
          <p className="prose-measure text-ink-soft">
            The route you requested does not exist. Return to the main logbook
            to inspect projects, chronology, and contact details.
          </p>
          <div>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] bg-cobalt text-on-cobalt border-[1.5px] border-ink rounded-[var(--r-control)] shadow-[var(--shadow-hard)] font-mono-data text-sm font-medium"
            >
              Return to main()
            </Link>
          </div>
        </Sheet>
      </div>
    </main>
  );
}
