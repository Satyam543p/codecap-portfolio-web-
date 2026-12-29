import type { Project } from '../../content/schema';
import type { CoverPresetId } from './coverPresets';
import { TechIconBadge } from './TechIconBadge';

export function PresetCoverArt({
  preset,
  project,
  compactMobile = false,
}: {
  preset: CoverPresetId;
  project: Pick<Project, 'title' | 'slug' | 'stack' | 'status'>;
  compactMobile?: boolean;
}) {
  const leadTech = project.stack[0] ?? 'Code';
  const topStack = project.stack.slice(0, 4);
  const boxH = compactMobile ? 'h-28 sm:h-44' : 'h-44';
  const boxPad = compactMobile ? 'p-2 sm:p-4' : 'p-4';

  if (preset === 'monolith') {
    return (
      <div className={`relative flex ${boxH} w-full items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#2E3444] bg-[#080B10]`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(251,146,60,0.45) 1px, transparent 0)',
            backgroundSize: '18px 18px',
          }}
        />
        <div className="relative flex items-center gap-4">
          <TechIconBadge name={leadTech} size={72} showLabel />
          {project.stack.length > 1 && (
            <div className={`${compactMobile ? 'hidden sm:flex' : 'flex'} flex-col gap-1.5`}>
              {project.stack.slice(1, 4).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-0.5 rounded-full border border-[#2E3444] bg-[#121620] font-mono-data text-[10px] text-slate-300"
                >
                  + {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (preset === 'ai-graph') {
    return (
      <div className={`relative flex ${boxH} w-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#2E3444] bg-[#080B10] ${boxPad}`}>
        <div className="flex items-center justify-between gap-1 font-mono-data text-[8px] sm:text-[10px] text-neo-cyan">
          <span className="truncate">STATE_GRAPH // {project.slug.toUpperCase()}</span>
          <span className="shrink-0 px-1.5 sm:px-2 py-0.5 rounded-full bg-neo-cyan/15 border border-neo-cyan/40">
            {project.status}
          </span>
        </div>
        <svg viewBox="0 0 320 96" className={`w-full ${compactMobile ? 'h-16 sm:h-24' : 'h-24'}`} fill="none" aria-hidden="true">
          <path d="M56 48H126M194 48H264" stroke="#22D3EE" strokeWidth="2.2" strokeDasharray="4 4" />
          <rect x="10" y="24" width="66" height="48" rx="12" fill="#121620" stroke="#FFD43B" strokeWidth="2" />
          <text x="43" y="52" textAnchor="middle" fill="#FFFBEB" fontSize="10" fontFamily="monospace">INPUT</text>
          <rect x="122" y="18" width="76" height="60" rx="14" fill="#121620" stroke="#22D3EE" strokeWidth="2.2" />
          <text x="160" y="45" textAnchor="middle" fill="#22D3EE" fontSize="10" fontWeight="bold" fontFamily="monospace">AGENT</text>
          <text x="160" y="60" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">{leadTech}</text>
          <rect x="244" y="24" width="66" height="48" rx="12" fill="#121620" stroke="#FF4D8D" strokeWidth="2" />
          <text x="277" y="52" textAnchor="middle" fill="#FF4D8D" fontSize="10" fontFamily="monospace">OUTPUT</text>
        </svg>
      </div>
    );
  }

  if (preset === 'terminal') {
    return (
      <div className={`relative flex ${boxH} w-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#2E3444] bg-[#080B10] ${boxPad} font-mono-data`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5 sm:pb-2 gap-1">
          <div className="flex gap-1 sm:gap-1.5 shrink-0" aria-hidden="true">
            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-neo-pink" />
            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-neo-yellow" />
            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-neo-lime" />
          </div>
          <span className="text-[8px] sm:text-[10px] text-slate-400 truncate">~/{project.slug}</span>
        </div>
        <div className="space-y-1 sm:space-y-1.5 text-[9px] sm:text-[11px]">
          <div className="text-neo-lime truncate">
            $ run {project.slug} --stack &quot;{topStack.join(', ')}&quot;
          </div>
          <div className="text-slate-300 truncate">✓ initialized {project.title}</div>
          <div className="text-neo-cyan truncate">✓ ready ({project.status})</div>
        </div>
        <div className={`${compactMobile ? 'hidden sm:flex' : 'flex'} gap-1.5`}>
          {topStack.map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded bg-[#121620] border border-[#2E3444] text-[10px] text-neo-yellow"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (preset === 'pipeline') {
    return (
      <div className={`relative flex ${boxH} w-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#2E3444] bg-[#080B10] ${boxPad}`}>
        <div className="font-mono-data text-[8px] sm:text-[10px] text-neo-pink font-bold truncate">
          ARCHITECTURE // {project.title.toUpperCase()}
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
          {topStack.slice(0, 3).map((tech, idx) => (
            <div
              key={tech}
              className="flex flex-col items-center justify-center rounded-lg sm:rounded-xl border border-[#2E3444] bg-[#121620] py-1.5 sm:py-2.5 px-1 sm:px-1.5 gap-1 sm:gap-1.5"
            >
              <TechIconBadge name={tech} size={compactMobile ? 24 : 36} showLabel={false} />
              <span className="font-mono-data text-[8px] sm:text-[10px] text-ink truncate max-w-full">
                {idx === 0 ? 'UI' : idx === 1 ? 'API' : 'CORE'} · {tech}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (preset === 'memory') {
    return (
      <div className={`relative flex ${boxH} w-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#2E3444] bg-[#080B10] ${boxPad} font-mono-data`}>
        <div className="flex items-center justify-between gap-1 text-[8px] sm:text-[10px] text-neo-purple font-bold">
          <span className="truncate">MEM_INDEX // 0x01–0x03</span>
          <span className="text-neo-yellow shrink-0">{leadTech}</span>
        </div>
        <div className="space-y-1 sm:space-y-1.5 text-[9px] sm:text-[11px]">
          {topStack.slice(0, 3).map((tech, i) => (
            <div
              key={tech}
              className="flex items-center justify-between gap-1 rounded-md sm:rounded-lg border border-[#2E3444] bg-[#121620] px-2 sm:px-2.5 py-0.5 sm:py-1.5"
            >
              <span className="text-neo-yellow shrink-0">0x0{i + 1}</span>
              <span className="text-ink font-semibold truncate">{tech}</span>
              <span className="text-neo-lime text-[8px] sm:text-[10px] shrink-0">OK</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 'browser' default
  return (
    <div className={`relative flex ${boxH} w-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#2E3444] bg-[#080B10] ${compactMobile ? 'p-2 sm:p-3.5' : 'p-3.5'}`}>
      <div className="flex items-center justify-between gap-1 rounded-md sm:rounded-lg bg-[#121620] border border-[#2E3444] px-2 sm:px-2.5 py-1 sm:py-1.5">
        <div className="flex gap-1 sm:gap-1.5 shrink-0" aria-hidden="true">
          <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-neo-pink" />
          <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-neo-yellow" />
          <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-neo-lime" />
        </div>
        <span className="font-mono-data text-[8px] sm:text-[10px] text-slate-400 truncate">
          app://{project.slug}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 sm:gap-3 px-0.5 sm:px-1">
        <div className="space-y-1 sm:space-y-1.5 min-w-0">
          <div className="font-display text-xs sm:text-lg text-ink truncate">{project.title}</div>
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {topStack.slice(0, compactMobile ? 2 : 3).map((t) => (
              <span
                key={t}
                className="px-1.5 sm:px-2 py-0.5 rounded-full bg-[#121620] border border-[#2E3444] font-mono-data text-[8px] sm:text-[10px] text-neo-cyan truncate max-w-[76px] sm:max-w-none"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="shrink-0">
          <TechIconBadge name={leadTech} size={compactMobile ? 32 : 46} showLabel={false} />
        </div>
      </div>
    </div>
  );
}
