import { ArrowUpRight } from 'lucide-react';
import { timeline } from '../content';

export function LogSection() {
  return (
    <section
      id="log"
      aria-labelledby="log-heading"
      className="border-t-[1.5px] border-ink py-16 md:py-24"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-3 space-y-2">
          <div className="font-mono-data text-[13px] text-ink-soft">
            frame 03 · log()
          </div>
          <h2 id="log-heading" className="font-display text-[40px] text-ink">
            Chronology
          </h2>
          <p className="text-[15px] text-ink-soft">
            2024–2026, newest first. What changed in how I build.
          </p>
        </aside>

        <div className="lg:col-span-9">
          <ol
            data-motion="log-rail"
            className="relative border-l-[1.5px] border-ink pl-6 space-y-8"
          >
            {timeline.map((entry, idx) => (
              <li key={entry.id} className="relative">
                <span
                  className={`absolute -left-[31px] top-1.5 h-3 w-3 border-[1.5px] border-ink ${
                    idx === 0 ? 'bg-marigold' : 'bg-paper'
                  }`}
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-[21px] text-ink">
                      {entry.title}
                    </h3>
                    <span className="font-mono-data text-[13px] text-ink-soft">
                      {entry.period}
                    </span>
                  </div>
                  <p className="prose-measure text-[15px] text-ink-soft">
                    {entry.whatChanged}
                  </p>
                  {entry.artifactUrl &&
                    !entry.artifactUrl.startsWith('TODO:') && (
                      <a
                        href={entry.artifactUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono-data text-[13px] text-cobalt hover:underline"
                      >
                        {entry.artifactLabel ?? 'Artifact'}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
