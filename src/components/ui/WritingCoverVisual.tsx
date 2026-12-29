import type { Post } from '../../content/schema';
import {
  extractLeadImage,
  resolveWritingCategory,
  type WritingCategoryKey,
} from './writingHelpers';

function SvgBackdrop({ accent }: { accent: string }) {
  return (
    <>
      <defs>
        <pattern id={`grid-${accent}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="0.7" strokeOpacity="0.6" />
        </pattern>
        <radialGradient id={`glow-${accent}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0B0E14" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="200" fill="#0B0E14" />
      <rect width="640" height="200" fill={`url(#grid-${accent})`} />
      <rect width="640" height="200" fill={`url(#glow-${accent})`} />
    </>
  );
}

function CategoryFallbackSvg({ category }: { category: WritingCategoryKey }) {
  switch (category) {
    case 'ai':
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#22D3EE" />
          {/* Neural signal paths */}
          <path d="M96 100H184L248 58M184 100L248 142M248 58L348 100M248 142L348 100M348 100H456L524 100" stroke="#22D3EE" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M248 58L348 58L456 100M248 142L348 142L456 100" stroke="#FF4D8D" strokeWidth="2" strokeOpacity="0.7" />
          {/* Input Node */}
          <rect x="76" y="76" width="48" height="48" rx="14" fill="#141923" stroke="#22D3EE" strokeWidth="3" />
          <circle cx="100" cy="100" r="8" fill="#22D3EE" />
          {/* Hidden Layer */}
          <circle cx="248" cy="58" r="18" fill="#141923" stroke="#FF4D8D" strokeWidth="3" />
          <circle cx="248" cy="142" r="18" fill="#141923" stroke="#A855F7" strokeWidth="3" />
          {/* Core Reasoning Engine */}
          <rect x="316" y="66" width="68" height="68" rx="18" fill="#121826" stroke="#FFD43B" strokeWidth="3" />
          <text x="350" y="96" textAnchor="middle" fill="#FFD43B" fontSize="13" fontWeight="900" fontFamily="monospace">AI</text>
          <text x="350" y="114" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="bold" fontFamily="monospace">GRAPH</text>
          {/* Output Node */}
          <circle cx="524" cy="100" r="24" fill="#4ADE80" stroke="#050608" strokeWidth="3" />
          <text x="524" y="104" textAnchor="middle" fill="#050608" fontSize="11" fontWeight="900" fontFamily="monospace">OUT</text>
        </svg>
      );
    case 'tech':
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#38BDF8" />
          {/* Browser / IDE Window */}
          <rect x="128" y="26" width="384" height="148" rx="18" fill="#121826" stroke="#22D3EE" strokeWidth="3" />
          <line x1="128" y1="54" x2="512" y2="54" stroke="#2E3444" strokeWidth="2" />
          <circle cx="152" cy="40" r="5" fill="#FF4D8D" />
          <circle cx="168" cy="40" r="5" fill="#FFD43B" />
          <circle cx="184" cy="40" r="5" fill="#4ADE80" />
          <text x="488" y="43" textAnchor="end" fill="#64748B" fontSize="10" fontFamily="monospace">main.tsx</text>
          {/* Code Prompt */}
          <path d="M164 86L194 106L164 126" stroke="#22D3EE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="210" y="120" width="54" height="7" rx="3.5" fill="#FFD43B" />
          {/* Syntax Bars */}
          <rect x="216" y="82" width="144" height="9" rx="4.5" fill="#A855F7" />
          <rect x="370" y="82" width="76" height="9" rx="4.5" fill="#22D3EE" fillOpacity="0.6" />
          <rect x="216" y="100" width="210" height="9" rx="4.5" fill="#334155" />
          <rect x="284" y="120" width="120" height="9" rx="4.5" fill="#4ADE80" fillOpacity="0.7" />
          <rect x="164" y="144" width="290" height="8" rx="4" fill="#1E293B" />
        </svg>
      );
    case 'gate':
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#FFD43B" />
          {/* Precision Target & Binary Rings */}
          <circle cx="240" cy="100" r="66" fill="#121826" stroke="#FFD43B" strokeWidth="3" />
          <circle cx="240" cy="100" r="44" stroke="#FF4D8D" strokeWidth="2.5" strokeDasharray="7 5" />
          <circle cx="240" cy="100" r="18" fill="#FFD43B" stroke="#050608" strokeWidth="2.5" />
          <path d="M240 22V44M240 156V178M162 100H184M296 100H318" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          {/* Drill Card Stack */}
          <rect x="348" y="48" width="192" height="104" rx="16" fill="#141923" stroke="#22D3EE" strokeWidth="2.5" />
          <text x="370" y="78" fill="#FFD43B" fontSize="13" fontWeight="900" fontFamily="monospace">GATE // CSE</text>
          <rect x="370" y="94" width="146" height="8" rx="4" fill="#334155" />
          <rect x="370" y="110" width="112" height="8" rx="4" fill="#4ADE80" />
          <rect x="370" y="126" width="84" height="8" rx="4" fill="#FF4D8D" />
        </svg>
      );
    case 'achievement':
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#FFD43B" />
          {/* Celebration rays */}
          <path d="M200 44L224 62M440 44L416 62M174 100H206M434 100H466" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          {/* Trophy */}
          <path d="M266 42H374V92C374 124 350 146 320 146C290 146 266 124 266 92V42Z" fill="#FFD43B" stroke="#050608" strokeWidth="3" />
          <path d="M266 56H236C236 86 250 100 266 100" stroke="#FF4D8D" strokeWidth="4" strokeLinecap="round" />
          <path d="M374 56H404C404 86 390 100 374 100" stroke="#FF4D8D" strokeWidth="4" strokeLinecap="round" />
          <rect x="306" y="146" width="28" height="18" fill="#A855F7" stroke="#050608" strokeWidth="2" />
          <rect x="274" y="164" width="92" height="14" rx="7" fill="#4ADE80" stroke="#050608" strokeWidth="2" />
          <text x="320" y="98" textAnchor="middle" fill="#050608" fontSize="26" fontWeight="900" fontFamily="monospace">★</text>
        </svg>
      );
    case 'fun':
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#FF4D8D" />
          {/* Arcade Controller */}
          <rect x="190" y="48" width="260" height="104" rx="52" fill="#141923" stroke="#FF4D8D" strokeWidth="3.5" />
          <path d="M254 84V116M238 100H270" stroke="#22D3EE" strokeWidth="7" strokeLinecap="round" />
          <circle cx="372" cy="86" r="9" fill="#FFD43B" stroke="#050608" strokeWidth="2" />
          <circle cx="396" cy="104" r="9" fill="#4ADE80" stroke="#050608" strokeWidth="2" />
          <circle cx="352" cy="108" r="9" fill="#A855F7" stroke="#050608" strokeWidth="2" />
          <circle cx="144" cy="70" r="8" fill="#FFD43B" />
          <circle cx="496" cy="134" r="8" fill="#22D3EE" />
        </svg>
      );
    case 'build':
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#4ADE80" />
          {/* Blueprint Ship Card */}
          <rect x="136" y="34" width="368" height="132" rx="18" fill="#121826" stroke="#4ADE80" strokeWidth="3" strokeDasharray="8 5" />
          <rect x="166" y="60" width="96" height="80" rx="14" fill="#0B0E14" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M190 100L208 118L240 82" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="282" y="64" width="186" height="16" rx="8" fill="#4ADE80" fillOpacity="0.22" stroke="#4ADE80" strokeWidth="2" />
          <rect x="282" y="92" width="142" height="14" rx="7" fill="#FFD43B" fillOpacity="0.22" stroke="#FFD43B" strokeWidth="2" />
          <rect x="282" y="118" width="108" height="14" rx="7" fill="#A855F7" fillOpacity="0.25" stroke="#A855F7" strokeWidth="2" />
        </svg>
      );
    case 'idea':
    default:
      // Studio Lightbulb SVG fallback when no image & no matching filter category
      return (
        <svg viewBox="0 0 640 200" className="h-full w-full" fill="none" aria-hidden="true">
          <SvgBackdrop accent="#FFD43B" />
          {/* Warm rays */}
          <path d="M320 14V28M236 42L248 54M404 42L392 54M208 94H226M414 94H432" stroke="#FFD43B" strokeWidth="3.5" strokeLinecap="round" />
          {/* Bulb Glass */}
          <path
            d="M320 40C287 40 262 65 262 96C262 116 274 133 290 144V156H350V144C366 133 378 116 378 96C378 65 353 40 320 40Z"
            fill="#141923"
            stroke="#FFD43B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Filament */}
          <path d="M304 96L315 112L325 96L336 112" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Base Cap */}
          <rect x="294" y="162" width="52" height="10" rx="5" fill="#22D3EE" />
          <rect x="302" y="176" width="36" height="9" rx="4.5" fill="#FF4D8D" />
        </svg>
      );
  }
}

export function WritingCoverVisual({
  post,
  compact = false,
}: {
  post: Pick<Post, 'title' | 'tags' | 'coverImage' | 'bodyMarkdown' | 'category'>;
  compact?: boolean;
}) {
  const heightClass = compact ? 'h-28 sm:h-32' : 'aspect-[16/9]';
  const explicit = post.coverImage?.trim();
  if (explicit) {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-[#050608] bg-[#0B0E14] shadow-[4px_4px_0_#050608]">
        <img
          src={explicit}
          alt={post.title}
          loading="lazy"
          className={`${heightClass} w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]`}
        />
      </div>
    );
  }

  const lead = extractLeadImage(post.bodyMarkdown);
  if (lead) {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-[#050608] bg-[#0B0E14] shadow-[4px_4px_0_#050608]">
        <img
          src={lead.src}
          alt={lead.alt || post.title}
          loading="lazy"
          className={`${heightClass} w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]`}
        />
      </div>
    );
  }

  const category = resolveWritingCategory(post.tags, post.category);
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-[#050608] bg-[#0B0E14] shadow-[4px_4px_0_#050608] ${heightClass} w-full`}
    >
      <CategoryFallbackSvg category={category} />
      <span className="absolute bottom-2 right-2.5 rounded-full border border-[#2E3444] bg-[#0B0E14]/90 px-2.5 py-0.5 font-mono-data text-[10px] font-bold uppercase text-slate-300">
        {category === 'idea' ? 'NOTE' : category.toUpperCase()}
      </span>
    </div>
  );
}
