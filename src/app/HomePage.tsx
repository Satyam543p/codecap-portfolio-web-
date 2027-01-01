import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';
import { ProjectVisual } from '../components/ui/ProjectVisual';
import { WritingCoverVisual } from '../components/ui/WritingCoverVisual';
import {
  fetchPublishedPosts,
  getInitialPosts,
} from '../content/adapters/contentClient';
import type { Post, Project } from '../content/schema';
import { usePortfolioContent } from '../content/usePortfolioContent';
import { useAgentStore } from '../features/agent/store';
import { GitHubTrackerCard } from '../features/github';
import { Chip } from '../ui';
import { CHAT_SHAPES, type ChatShapeKey } from '../ui/chatMoodShapes';

const CORE_STACK = [
  'JavaScript',
  'TypeScript',
  'React',
  'Redux Toolkit',
  'Node.js',
  'Express',
  'Python',
  'FastAPI',
  'LangChain',
  'LangGraph',
  'MongoDB',
  'Supabase',
];

const DEFAULT_HOME_SHAPES = [
  'rounded-[44px] bg-[#181712] border-2 border-neo-yellow shadow-[5px_5px_0_#FFD43B] md:-rotate-1',
  'rounded-tl-[48px] rounded-br-[48px] rounded-tr-[12px] rounded-bl-[12px] bg-[#111B22] border-2 border-neo-cyan shadow-[5px_5px_0_#22D3EE] md:rotate-1',
  'rounded-t-[52px] rounded-b-[16px] bg-[#121D16] border-2 border-neo-lime shadow-[5px_5px_0_#4ADE80] md:-rotate-1',
];

const MINI_ROUTE_RING_COLORS = [
  'border-neo-cyan text-neo-cyan bg-[#111C24]',
  'border-neo-yellow text-neo-yellow bg-[#1B1910]',
  'border-neo-pink text-neo-pink bg-[#21121B]',
];

function MilestonePinSvg() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M12 2.5L14.3 8.7L20.5 11L14.3 13.3L12 19.5L9.7 13.3L3.5 11L9.7 8.7L12 2.5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11" r="2.2" fill="currentColor" />
    </svg>
  );
}

function resolveHomeCardShape(proj: Project, idx: number): string {
  if (proj.cardShape === 'special') {
    return 'rounded-[44px_10px_44px_10px] bg-gradient-to-br from-[#231226] via-[#121622] to-[#211b0c] border-2 border-neo-pink shadow-[6px_6px_0_#FFD43B] ring-2 ring-neo-yellow/40 md:-rotate-1';
  }
  if (proj.cardShape && proj.cardShape !== 'default') {
    const custom = CHAT_SHAPES[proj.cardShape as ChatShapeKey];
    if (custom) {
      return `bg-[#0f131d] ${custom.cardClass} ${idx % 2 === 1 ? 'md:rotate-1' : 'md:-rotate-1'}`;
    }
  }
  return DEFAULT_HOME_SHAPES[idx % DEFAULT_HOME_SHAPES.length]!;
}

/** Multi-point Neobrutalist starburst seal */
function DefaultCoderAvatarSvg() {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full" fill="none" aria-hidden="true">
      <rect width="180" height="180" fill="#0B0E14" />
      <circle cx="90" cy="90" r="66" fill="#151C2C" stroke="#22D3EE" strokeWidth="2.5" strokeDasharray="6 6" />
      {/* Shoulders / Hoodie */}
      <path
        d="M36 168C36 135 58 118 90 118C122 118 144 135 144 168"
        fill="#A855F7"
        stroke="#050608"
        strokeWidth="3.5"
      />
      <path d="M74 120L90 140L106 120" fill="#FFD43B" stroke="#050608" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Head */}
      <rect
        x="56"
        y="46"
        width="68"
        height="72"
        rx="28"
        fill="#FFFBEB"
        stroke="#050608"
        strokeWidth="3.5"
      />
      {/* Hair / Cap Accent */}
      <path
        d="M54 74C54 50 70 38 92 38C114 38 128 52 126 72C114 60 72 58 54 74Z"
        fill="#0B0D12"
        stroke="#050608"
        strokeWidth="3"
      />
      {/* Glowing Code Visor */}
      <rect
        x="63"
        y="74"
        width="54"
        height="20"
        rx="8"
        fill="#080B10"
        stroke="#22D3EE"
        strokeWidth="2.5"
      />
      <text
        x="90"
        y="88"
        textAnchor="middle"
        fill="#4ADE80"
        fontSize="11"
        fontWeight="bold"
        fontFamily="monospace"
      >
        &lt; / &gt;
      </text>
      {/* Smile */}
      <path d="M80 104Q90 111 100 104" stroke="#050608" strokeWidth="3" strokeLinecap="round" />
      {/* Floating Sparkles */}
      <circle cx="34" cy="48" r="5" fill="#FFD43B" stroke="#050608" strokeWidth="2" />
      <circle cx="148" cy="54" r="6" fill="#FF4D8D" stroke="#050608" strokeWidth="2" />
    </svg>
  );
}

function ProfilePortraitCard({
  avatarUrl,
  name,
  availability,
  portraitBadge,
  dailyMood,
}: {
  avatarUrl?: string;
  name: string;
  availability: string;
  portraitBadge?: string;
  dailyMood?: string;
}) {
  const topBadge = portraitBadge?.trim() || 'NPTEL GOLD · 90%';
  const bottomMood =
    dailyMood?.trim() ||
    (availability.includes('OPEN') ? 'OPEN FOR WORK' : availability);

  return (
    <div className="relative shrink-0">
      <div className="relative h-44 w-44 sm:h-48 sm:w-48 overflow-hidden rounded-[36px] rounded-tl-md border-2 border-neo-yellow bg-[#0f131d] shadow-[6px_6px_0_#FF4D8D] rotate-2 hover:rotate-0 transition-transform duration-200">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <DefaultCoderAvatarSvg />
        )}
      </div>

      {/* Compact Top-Left Badge (editable daily from /admin) */}
      <span className="absolute -top-3 -left-3 max-w-[165px] truncate px-2.5 py-1 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[10px] font-black -rotate-6">
        {topBadge}
      </span>

      {/* Compact Bottom-Right Mood / Live Pill (editable daily from /admin) */}
      <span className="absolute -bottom-2.5 -right-2 max-w-[175px] truncate inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0f131d] border-2 border-neo-lime shadow-[2px_2px_0_#050608] font-mono-data text-[10px] font-bold text-neo-lime">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-neo-lime animate-pulse" />
        <span className="truncate">{bottomMood}</span>
      </span>
    </div>
  );
}

export function HomePage() {
  const { profile, projects, timeline } = usePortfolioContent();
  const featured = projects.filter((p) => p.featuredOnHome);
  const homeProjects = (featured.length > 0 ? featured : projects).slice(0, 3);
  const homeTimeline = timeline.filter((t) => t.showOnHome !== false).slice(0, 3);
  const [profileTab, setProfileTab] = useState<'bio' | 'stack'>('bio');
  const [isBioExpanded, setIsBioExpanded] = useState(false);
  const [latestPost, setLatestPost] = useState<Post | null>(
    () => getInitialPosts().posts[0] ?? null,
  );
  const sendToAgent = useAgentStore((s) => s.send);

  useEffect(() => {
    let active = true;
    void fetchPublishedPosts().then((res) => {
      if (active && res.posts.length > 0) {
        setLatestPost(res.posts[0] ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-14 sm:space-y-24 lg:space-y-28 pb-6">
      {/* 1. Intro Hero with Oval Greeting Capsule + Profile Photo / Default SVG */}
      <section
        aria-labelledby="hero-heading"
        className="pt-2 sm:pt-4 flex flex-col md:flex-row md:items-center justify-between gap-7 sm:gap-10"
      >
        <div className="space-y-4 sm:space-y-5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#151D2E] border-2 border-neo-cyan shadow-[3px_3px_0_#22D3EE] font-mono-data text-[11px] sm:text-xs font-bold text-neo-cyan">
              {profile.location || 'CSE @ GCE Gaya (BEU Patna)'}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#1B1628] border-2 border-neo-purple shadow-[3px_3px_0_#A855F7] font-mono-data text-[11px] sm:text-xs font-bold text-neo-purple">
              Class of {profile.gradYear}
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-display text-[clamp(28px,7vw,56px)] leading-[1.12] tracking-[-0.025em] text-ink"
          >
            Hi, I&apos;m{' '}
            <span className="inline-block px-4 sm:px-5 py-0.5 sm:py-1 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[4px_4px_0_#FF4D8D] sm:shadow-[5px_5px_0_#FF4D8D] sm:-rotate-1">
              {profile.heroHeadline || profile.name}.
            </span>
          </h1>

          <p className="prose-measure text-[15px] sm:text-[18px] leading-relaxed text-ink-soft">
            {profile.oneLiner}
          </p>

          {profile.highlights && profile.highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {profile.highlights.map((h) => (
                <Chip key={h} tone="marigold">
                  {h}
                </Chip>
              ))}
            </div>
          )}
        </div>

        {/* Profile Photo (from /admin) or Custom Coder Avatar SVG */}
        <div className="flex justify-center md:justify-end">
          <ProfilePortraitCard
            avatarUrl={profile.avatarUrl}
            name={profile.name}
            availability={profile.availability}
            portraitBadge={profile.portraitBadge}
            dailyMood={profile.dailyMood}
          />
        </div>
      </section>

      {/* 2. Live GitHub Contribution Tracker Blocks (@Satyam543p) */}
      <section aria-label="GitHub contribution tracker" className="!mt-4 sm:!mt-6">
        <GitHubTrackerCard />
      </section>

      {/* 3. Computer Networking Star Topology: Wide-Spread Weird Nodes ── Center About Hub */}
      <section aria-label="About Satyam Pandey network star topology" className="pt-14 sm:pt-20">
        {/* Asymmetric Split Header: Heading Left + 4-Port Switch LED Strip Right */}
        <div className="mb-16 sm:mb-24 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl text-ink flex flex-wrap items-center gap-3">
              <span>About Me</span>
              <span className="font-mono-data text-xl sm:text-2xl text-neo-pink font-black">×</span>
              <span className="inline-block px-5 py-0.5 rounded-full bg-neo-cyan text-[#0B0D12] border-2 border-[#050608] shadow-[4px_4px_0_#FFD43B] -rotate-2">
                Star Topology.
              </span>
            </h2>
            <div className="inline-flex self-start sm:self-auto flex-wrap items-center gap-3 rounded-full border-2 border-[#2E3444] bg-[#0B0E14] px-4 py-1.5 shadow-[3px_3px_0_#050608]">
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-neo-yellow" />
                <span className="h-2 w-2 rounded-full bg-neo-cyan" />
                <span className="h-2 w-2 rounded-full bg-neo-pink animate-pulse" />
                <span className="h-2 w-2 rounded-full bg-neo-lime" />
              </span>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <span className="font-mono-data text-[10px] font-bold tracking-wider text-slate-300">
                4 PORTS <span className="text-neo-lime">UP</span> · TAP A NODE TO PING AI
              </span>
            </div>
          </div>

          {/* Creative Network Signal Underline */}
          <svg
            viewBox="0 0 1000 22"
            preserveAspectRatio="none"
            className="w-full h-5 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="aboutSignalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF3B8B" />
                <stop offset="35%" stopColor="#FFD43B" />
                <stop offset="70%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#A3E635" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            {/* Solid stepped pulse under title */}
            <path
              d="M 6 11 L 120 11 L 132 4 L 146 18 L 160 11 L 285 11 Q 305 11 315 6 T 345 11 L 410 11"
              fill="none"
              stroke="url(#aboutSignalGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Dashed continuation across to switch strip */}
            <path
              d="M 418 11 L 992 11"
              fill="none"
              stroke="#2E3444"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <circle cx="6" cy="11" r="3.5" fill="#FF3B8B" />
            <circle cx="285" cy="11" r="2.5" fill="#FFD43B" />
            <circle cx="412" cy="11" r="3" fill="#22D3EE" />
            <circle cx="710" cy="11" r="2.5" fill="#A3E635" />
            <rect x="989" y="8" width="6" height="6" rx="1" transform="rotate(45 992 11)" fill="#A3E635" />
          </svg>
        </div>

        <div className="relative py-2">
          {/* Background Star-Topology SVG Links (Desktop) */}
        <svg
          viewBox="0 0 1200 480"
          preserveAspectRatio="none"
          className="hidden lg:block pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Top-Left Link (Hub -> Node 01) */}
          <path
            d="M 385 185 L 310 185 L 245 85 L 185 85"
            stroke="#FFD43B"
            strokeOpacity="0.7"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bottom-Left Link (Hub -> Node 02) */}
          <path
            d="M 385 295 L 310 295 L 245 395 L 185 395"
            stroke="#22D3EE"
            strokeOpacity="0.7"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Top-Right Link (Hub -> Node 03) */}
          <path
            d="M 815 185 L 890 185 L 955 85 L 1015 85"
            stroke="#FF4D8D"
            strokeOpacity="0.7"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bottom-Right Link (Hub -> Node 04) */}
          <path
            d="M 815 295 L 890 295 L 955 395 L 1015 395"
            stroke="#4ADE80"
            strokeOpacity="0.7"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hub Port Dots & Waypoint Packet Nodes */}
          <circle cx="385" cy="185" r="5" fill="#FFD43B" stroke="#050608" strokeWidth="2" />
          <circle cx="310" cy="185" r="3" fill="#FFD43B" />
          <circle cx="385" cy="295" r="5" fill="#22D3EE" stroke="#050608" strokeWidth="2" />
          <circle cx="310" cy="295" r="3" fill="#22D3EE" />
          <circle cx="815" cy="185" r="5" fill="#FF4D8D" stroke="#050608" strokeWidth="2" />
          <circle cx="890" cy="185" r="3" fill="#FF4D8D" />
          <circle cx="815" cy="295" r="5" fill="#4ADE80" stroke="#050608" strokeWidth="2" />
          <circle cx="890" cy="295" r="3" fill="#4ADE80" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12 items-center">
          {/* Left Satellite Pair (2-col compact on mobile so Y-cables plug into both nodes!) */}
          <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-6 lg:gap-y-28 font-mono-data text-xs">
            {/* Node 01: ROLE — Blob Droplet */}
            <button
              type="button"
              onClick={() => void sendToAgent('What is your engineering role and experience?', { section: 'main' })}
              className="text-left rounded-[22px_8px_24px_12px] sm:rounded-[38px_10px_44px_22px] border-2 border-neo-yellow/80 bg-[#121620] shadow-[2px_2px_0_rgba(255,212,59,0.55)] sm:shadow-[4px_4px_0_rgba(255,212,59,0.55)] p-3 sm:p-5 space-y-1.5 sm:space-y-2 lg:-rotate-3 hover:rotate-0 hover:-translate-y-1 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold text-neo-yellow border-b border-white/10 pb-1 sm:pb-1.5">
                <span className="inline-flex items-center gap-1 truncate">
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-neo-yellow" />
                  NODE_01 // ROLE
                </span>
                <span className="hidden sm:inline text-slate-400">10.0.0.1</span>
              </div>
              <div className="text-ink font-bold leading-snug sm:leading-relaxed text-[11px] sm:text-[12px]">
                {profile.roleLine}
              </div>
            </button>

            {/* Node 02: FOCUS — Inverted Leaf Capsule */}
            <button
              type="button"
              onClick={() => void sendToAgent('What are you currently focused on building?', { section: 'main' })}
              className="text-left rounded-[10px_24px_12px_24px] sm:rounded-[12px_48px_16px_48px] border-2 border-neo-cyan/80 bg-[#121620] shadow-[2px_2px_0_rgba(34,211,238,0.55)] sm:shadow-[4px_4px_0_rgba(34,211,238,0.55)] p-3 sm:p-5 space-y-1.5 sm:space-y-2 lg:rotate-2 hover:rotate-0 hover:-translate-y-1 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold text-neo-cyan border-b border-white/10 pb-1 sm:pb-1.5">
                <span className="inline-flex items-center gap-1 truncate">
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-neo-cyan" />
                  NODE_02 // FOCUS
                </span>
                <span className="hidden sm:inline text-slate-400">10.0.0.2</span>
              </div>
              <div className="text-ink font-bold leading-snug sm:leading-relaxed text-[11px] sm:text-[12px]">
                {profile.currentFocus}
              </div>
            </button>
          </div>

          {/* Mobile Vertical Dotted Network Bus (Left Nodes -> Hub) */}
          <div className="lg:hidden flex justify-center -my-1 pointer-events-none" aria-hidden="true">
            <svg width="240" height="36" viewBox="0 0 240 36" fill="none">
              <path d="M 60 2 L 60 16 L 120 16 L 120 34" stroke="#FFD43B" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
              <path d="M 180 2 L 180 16 L 120 16" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
              <circle cx="60" cy="4" r="3" fill="#FFD43B" />
              <circle cx="180" cy="4" r="3" fill="#22D3EE" />
              <circle cx="120" cy="16" r="4" fill="#0B0E14" stroke="#FF4D8D" strokeWidth="2" />
              <circle cx="120" cy="32" r="3.5" fill="#FFD43B" />
            </svg>
          </div>

          {/* Center Star Hub: About Me Dossier */}
          <div className="lg:col-span-6 lg:px-2">
            <div className="inline-flex items-center gap-2 rounded-t-2xl border-2 border-b-0 border-neo-yellow bg-[#181D2B] px-4 py-1.5 font-mono-data text-[11px] font-black text-neo-yellow">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>HUB_00 // SATYAM_543P</span>
              <span className="h-1.5 w-1.5 rounded-full bg-neo-lime animate-pulse" />
            </div>

            <div
              data-virus-perch="ProfileSpecPlate"
              className="relative bg-[#131823] border-2 border-neo-yellow rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] shadow-[6px_6px_0_#FFD43B] p-6 sm:p-7 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="font-mono-data text-[10px] font-bold uppercase tracking-wider text-neo-cyan">
                    01 // ABOUT_ME.MD · STAR HUB
                  </div>
                  <h2 className="font-display text-2xl sm:text-[26px] text-ink">
                    Who&apos;s Behind The Terminal.
                  </h2>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-full bg-[#0B0E14] border-2 border-[#2E3444]">
                  {(['bio', 'stack'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setProfileTab(t)}
                      className={`px-3 py-0.5 rounded-full font-mono-data text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                        profileTab === t
                          ? 'bg-neo-yellow text-[#0B0D12]'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {profileTab === 'stack' ? (
                <div className="space-y-3">
                  <div className="font-mono-data text-xs text-neo-cyan font-bold">
                    CORE_STACK // DAILY DRIVERS
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CORE_STACK.map((tech) => (
                      <Chip key={tech}>{tech}</Chip>
                    ))}
                  </div>
                </div>
              ) : (
                (() => {
                  const bioText =
                    profile.aboutBio ||
                    'CSE undergraduate at **GCE Gaya (BEU Patna)** building full-stack **MERN** applications and deterministic **AI workflows** with `LangGraph` & `FastAPI`.';
                  const isLongBio = bioText.length > 260 || bioText.split('\n').length > 4;
                  return (
                    <div className="space-y-3">
                      <div className="relative pl-3.5 border-l-2 border-dashed border-neo-cyan/40">
                        <div
                          className={`[&>div]:space-y-3 [&>div]:text-[14px] sm:[&>div]:text-[15px] [&>div]:leading-relaxed transition-all ${
                            isLongBio && !isBioExpanded
                              ? 'max-h-40 overflow-hidden'
                              : ''
                          }`}
                        >
                          <MarkdownRenderer markdown={bioText} />
                        </div>
                        {isLongBio && !isBioExpanded && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#131823] to-transparent"
                          />
                        )}
                      </div>

                      {isLongBio && (
                        <button
                          type="button"
                          onClick={() => setIsBioExpanded((v) => !v)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B0E14] border border-neo-cyan/50 font-mono-data text-[10px] font-bold text-neo-cyan hover:border-neo-yellow hover:text-neo-yellow transition-colors cursor-pointer"
                        >
                          {isBioExpanded ? 'COLLAPSE BIO ↑' : 'READ FULL BIO ↓'}
                        </button>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {CORE_STACK.slice(0, 5).map((tech) => (
                          <Chip key={tech}>{tech}</Chip>
                        ))}
                      </div>
                    </div>
                  );
                })()
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-neo-lime text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] font-mono-data text-[11px] font-black hover:-translate-y-0.5 transition-transform"
                  >
                    HIRE ME [→]
                  </Link>
                  <Link
                    to="/work"
                    className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-full bg-[#0B0E14] text-ink border-2 border-neo-cyan font-mono-data text-[11px] font-bold hover:bg-neo-cyan hover:text-[#0B0D12] transition-colors"
                  >
                    PROJECTS
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => void sendToAgent('Tell me about Satyam and his projects', { section: 'main' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-neo-pink bg-[#1A1220] font-mono-data text-[11px] font-black text-neo-pink hover:bg-neo-pink hover:text-[#0B0D12] transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  ASK CODECAPTAIN ↗
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Vertical Dotted Network Bus (Hub -> Right Nodes) */}
          <div className="lg:hidden flex justify-center -my-1 pointer-events-none" aria-hidden="true">
            <svg width="240" height="36" viewBox="0 0 240 36" fill="none">
              <path d="M 120 2 L 120 20 L 60 20 L 60 34" stroke="#FF4D8D" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
              <path d="M 120 20 L 180 20 L 180 34" stroke="#4ADE80" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
              <circle cx="120" cy="4" r="3.5" fill="#22D3EE" />
              <circle cx="120" cy="20" r="4" fill="#0B0E14" stroke="#22D3EE" strokeWidth="2" />
              <circle cx="60" cy="32" r="3" fill="#FF4D8D" />
              <circle cx="180" cy="32" r="3" fill="#4ADE80" />
            </svg>
          </div>

          {/* Right Satellite Pair (2-col compact on mobile so Y-cables plug into both nodes!) */}
          <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-6 lg:gap-y-28 font-mono-data text-xs">
            {/* Node 03: LOCATION — Side-Cut Shield */}
            <button
              type="button"
              onClick={() => void sendToAgent('Where are you based and are you available?', { section: 'main' })}
              className="text-left rounded-[24px_10px_24px_10px] sm:rounded-[48px_14px_48px_14px] border-2 border-neo-pink/80 bg-[#121620] shadow-[2px_2px_0_rgba(255,77,141,0.55)] sm:shadow-[4px_4px_0_rgba(255,77,141,0.55)] p-3 sm:p-5 space-y-1.5 sm:space-y-2 lg:rotate-3 hover:rotate-0 hover:-translate-y-1 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold text-neo-pink border-b border-white/10 pb-1 sm:pb-1.5">
                <span className="inline-flex items-center gap-1 truncate">
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-neo-pink animate-pulse" />
                  NODE_03 // LOC
                </span>
                <span className="hidden sm:inline text-slate-400">10.0.0.3</span>
              </div>
              <div className="text-ink font-bold leading-snug sm:leading-relaxed text-[11px] sm:text-[12px]">
                {profile.location || 'Gaya, Bihar · India'}
              </div>
            </button>

            {/* Node 04: CLASS — Inverted Dome Blob */}
            <button
              type="button"
              onClick={() => void sendToAgent('Tell me about your B.Tech CSE education and timeline', { section: 'main' })}
              className="text-left rounded-[12px_24px_22px_8px] sm:rounded-[20px_44px_38px_10px] border-2 border-neo-lime/80 bg-[#121620] shadow-[2px_2px_0_rgba(74,222,128,0.55)] sm:shadow-[4px_4px_0_rgba(74,222,128,0.55)] p-3 sm:p-5 space-y-1.5 sm:space-y-2 lg:-rotate-2 hover:rotate-0 hover:-translate-y-1 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold text-neo-lime border-b border-white/10 pb-1 sm:pb-1.5">
                <span className="inline-flex items-center gap-1 truncate">
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-neo-lime" />
                  NODE_04 // CLASS
                </span>
                <span className="hidden sm:inline text-slate-400">10.0.0.4</span>
              </div>
              <div className="text-ink font-bold leading-snug sm:leading-relaxed text-[11px] sm:text-[12px]">
                B.Tech CSE · {profile.gradYear}
              </div>
            </button>
          </div>
        </div>
        </div>
      </section>

      {/* 4. Featured Projects — Centered Highlighted Heading + 3-Way Dotted Branch Connector */}
      <section aria-label="Featured projects" className="pt-8 sm:pt-12 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl text-ink flex flex-wrap items-center justify-center gap-3">
            <span>Featured</span>
            <span className="inline-block px-5 py-0.5 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[4px_4px_0_#FF4D8D] -rotate-2">
              Projects.
            </span>
          </h2>

          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#121620] border-2 border-neo-yellow/60 font-mono-data text-[11px] font-bold text-neo-yellow hover:bg-neo-yellow hover:text-[#0B0D12] transition-colors"
          >
            EXPLORE ALL CASE FILES <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Static 45°-Chamfered 3-Branch Circuit-Bus Manifold (Visible on Mobile & Desktop) */}
        <div className="-my-2 pointer-events-none" aria-hidden="true">
          <svg
            viewBox="0 0 900 84"
            preserveAspectRatio="none"
            className="w-full h-[52px] md:h-[76px]"
            fill="none"
          >
            {/* Center Vertical Trace */}
            <path
              d="M 450 6 L 450 72"
              stroke="#22D3EE"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Left 45-degree Chamfered Trace */}
            <path
              d="M 450 22 L 210 22 L 150 52 L 150 72"
              stroke="#FFD43B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Right 45-degree Chamfered Trace */}
            <path
              d="M 450 22 L 690 22 L 750 52 L 750 72"
              stroke="#4ADE80"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Junction & Waypoint Nodes */}
            <circle cx="450" cy="8" r="5" fill="#FF4D8D" stroke="#050608" strokeWidth="2" />
            <circle cx="450" cy="22" r="4" fill="#0B0E14" stroke="#22D3EE" strokeWidth="2" />
            <circle cx="210" cy="22" r="3.5" fill="#FFD43B" />
            <circle cx="690" cy="22" r="3.5" fill="#4ADE80" />
            {/* Card Socket Caps */}
            <rect x="138" y="68" width="24" height="9" rx="4.5" fill="#FFD43B" stroke="#050608" strokeWidth="2" />
            <rect x="438" y="68" width="24" height="9" rx="4.5" fill="#22D3EE" stroke="#050608" strokeWidth="2" />
            <rect x="738" y="68" width="24" height="9" rx="4.5" fill="#4ADE80" stroke="#050608" strokeWidth="2" />
          </svg>
        </div>

        <div
          data-virus-perch="FeaturedCaseStrip"
          className="grid grid-cols-1 gap-0 md:gap-8 lg:gap-10 md:grid-cols-3 md:items-stretch pb-4"
        >
          {homeProjects.map((proj, idx) => {
            const shapeClass = resolveHomeCardShape(proj, idx);
            const stagger = idx === 1 ? 'md:translate-y-6' : idx === 2 ? 'md:-translate-y-2' : '';
            const tag = proj.eyebrow || `0${idx + 1} // ${proj.status.toUpperCase()}`;
            const meta = proj.period;
            const branchColor = idx === 0 ? '#22D3EE' : '#4ADE80';
            return (
              <div key={proj.slug} className="contents md:block">
                <Link
                  to="/work"
                  data-scroll-reveal
                  className={`group flex h-full flex-col justify-between p-5 sm:p-7 hover:-translate-y-1.5 hover:rotate-0 active:translate-y-0.5 transition-all duration-150 space-y-4 ${shapeClass} ${stagger}`}
                >
                <div className="flex items-center justify-between font-mono-data text-[11px] text-ink-soft">
                  <span>{tag}</span>
                  <span>{meta}</span>
                </div>

                <ProjectVisual project={proj} />

                <div className="space-y-1.5 sm:space-y-2">
                  <h3 className="font-display text-xl sm:text-2xl leading-tight text-ink group-hover:text-neo-yellow transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-soft line-clamp-2">
                    {proj.oneLiner}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-ink/10">
                  <div className="flex flex-wrap gap-2">
                    {proj.stack.slice(0, 2).map((s) => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-ink-soft group-hover:text-neo-yellow transition-colors"
                    aria-hidden="true"
                  />
                </div>
              </Link>
                {idx < homeProjects.length - 1 && (
                  <div className="md:hidden flex justify-center py-0.5 pointer-events-none" aria-hidden="true">
                    <svg width="48" height="36" viewBox="0 0 48 36" fill="none">
                      <path
                        d="M 24 2 L 24 30"
                        stroke={branchColor}
                        strokeWidth="2.5"
                        strokeDasharray="5 5"
                        strokeLinecap="round"
                      />
                      <circle cx="24" cy="14" r="3.5" fill={branchColor} stroke="#050608" strokeWidth="1.5" />
                      <rect x="12" y="26" width="24" height="8" rx="4" fill={branchColor} stroke="#050608" strokeWidth="2" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Highlighted Blog Dispatch Ticket + Winding Journey Metro-Track */}
      <section
        aria-label="Latest writing dispatch and engineering journey"
        className="flex flex-col gap-12 lg:gap-4 pt-8"
        data-scroll-reveal
      >
        {/* Top-Left: Highlighted Zine Ticket Latest Blog Post */}
        {latestPost && (
          <div className="relative lg:w-[62%] lg:self-start">
            {/* Highlighted "FROM THE BLOG" Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-2">
              <div className="inline-flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[10px] font-black uppercase -rotate-2">
                  ★ LATEST BLOG POST
                </span>
                <span className="font-mono-data text-[11px] font-bold text-neo-pink">
                  03 // WRITING &amp; NOTES
                </span>
              </div>
              <Link
                to="/writing"
                className="font-mono-data text-[11px] font-bold text-neo-cyan hover:underline"
              >
                ALL POSTS →
              </Link>
            </div>

            {/* Ticket-Punch Chamfered Card */}
            <Link
              to="/writing"
              data-virus-perch="LatestDispatchCard"
              className="group relative block bg-gradient-to-br from-[#1C142B] via-[#121622] to-[#0E1E28] border-2 border-neo-pink shadow-[5px_5px_0_#FF4D8D] sm:shadow-[7px_7px_0_#FF4D8D] rounded-[20px] sm:rounded-[24px] p-4 sm:p-8 space-y-4 sm:space-y-5 hover:-translate-y-1 transition-transform duration-150"
            >
              {/* Side Ticket-Punch Notches */}
              <span
                aria-hidden="true"
                className="hidden sm:block absolute -left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#090B10] border-r-2 border-neo-pink"
              />
              <span
                aria-hidden="true"
                className="hidden sm:block absolute -right-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#090B10] border-l-2 border-neo-pink"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-neo-yellow font-bold">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  FEATURED ARTICLE
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#0B0E14] border border-white/15 text-slate-300">
                  {latestPost.publishedAt}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5">
                  <WritingCoverVisual post={latestPost} compact />
                </div>
                <div className="sm:col-span-7 space-y-2">
                  <h3 className="font-display text-xl sm:text-2xl leading-tight text-ink group-hover:text-neo-yellow transition-colors">
                    {latestPost.title}
                  </h3>
                  <p className="text-sm text-ink-soft line-clamp-2 leading-relaxed">
                    {latestPost.summary}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-dashed border-neo-pink/40">
                <div className="flex flex-wrap gap-1.5">
                  {latestPost.tags.slice(0, 3).map((tag) => (
                    <Chip key={tag}>#{tag}</Chip>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] font-mono-data text-xs font-black group-hover:bg-neo-cyan transition-colors">
                  READ BLOG <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* Airy Flowing Dotted-Dash SVG Connector (Desktop + Mobile) */}
        {latestPost && (
          <>
            <div className="lg:hidden flex justify-center -my-4 pointer-events-none" aria-hidden="true">
              <svg width="180" height="52" viewBox="0 0 180 52" fill="none">
                <path
                  d="M 40 6 C 60 34, 120 18, 140 46"
                  stroke="#22D3EE"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
                <circle cx="40" cy="6" r="4.5" fill="#FF4D8D" stroke="#050608" strokeWidth="2" />
                <circle cx="90" cy="26" r="3.5" fill="#22D3EE" stroke="#050608" strokeWidth="1.5" />
                <circle cx="140" cy="46" r="4.5" fill="#A855F7" stroke="#050608" strokeWidth="2" />
              </svg>
            </div>
            <div className="hidden lg:flex justify-center py-2 pointer-events-none" aria-hidden="true">
            <svg width="480" height="112" viewBox="0 0 480 112" fill="none">
              <defs>
                <linearGradient id="home-route-grad" x1="0" y1="0" x2="480" y2="112" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF4D8D" />
                  <stop offset="50%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
              <path
                d="M 48 10 C 140 96, 340 16, 432 102"
                stroke="url(#home-route-grad)"
                strokeWidth="3"
                strokeDasharray="8 9"
                strokeLinecap="round"
              />
              <circle cx="48" cy="10" r="6" fill="#FF4D8D" stroke="#050608" strokeWidth="2.5" />
              <circle cx="240" cy="56" r="5" fill="#22D3EE" stroke="#050608" strokeWidth="2" />
              <circle cx="432" cy="102" r="6" fill="#A855F7" stroke="#050608" strokeWidth="2.5" />
            </svg>
            </div>
          </>
        )}

        {/* Bottom-Right: Open Winding Metro-Track Journey (No Big Box!) */}
        <div className={`${latestPost ? 'lg:w-[64%] lg:self-end' : 'w-full'} space-y-5`}>
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-neo-purple text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[10px] font-black uppercase rotate-1 shrink-0">
                04 // JOURNEY MAP
              </span>
              <span className="hidden xs:inline sm:inline font-mono-data text-[10px] sm:text-[11px] font-bold text-slate-300 whitespace-nowrap">
                2024 → PRESENT
              </span>
            </div>
            <Link
              to="/journey"
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-[#121620] border-2 border-neo-purple/70 font-mono-data text-[10px] sm:text-[11px] font-bold text-neo-purple hover:bg-neo-purple hover:text-[#0B0D12] transition-colors shrink-0 whitespace-nowrap"
            >
              FULL ROUTE MAP <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <Link
            to="/journey"
            className="group relative block py-2 space-y-5"
          >
            {homeTimeline.map((item, idx) => {
              const ringColor = MINI_ROUTE_RING_COLORS[idx % MINI_ROUTE_RING_COLORS.length]!;
              const offsetClass =
                idx === 0
                  ? 'mr-4 sm:mr-14 -rotate-1'
                  : idx === 1
                    ? 'ml-4 sm:ml-14 rotate-1'
                    : 'mr-2 sm:mr-8 -rotate-1';
              return (
                <div key={item.id} className="relative">
                  <div
                    className={`flex items-center gap-3 sm:gap-4 rounded-full bg-[#141224] border-2 border-neo-purple/80 shadow-[4px_4px_0_#A855F7] sm:shadow-[5px_5px_0_#A855F7] px-3.5 sm:px-5 py-3 sm:py-3.5 group-hover:border-neo-yellow transition-all ${offsetClass}`}
                  >
                    <span
                      className={`h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-full border-2 shadow-[2px_2px_0_#050608] flex items-center justify-center ${ringColor}`}
                    >
                      <MilestonePinSvg />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono-data text-[10px] text-neo-cyan font-bold">
                        {item.period}
                      </div>
                      <div className="font-display text-[15px] sm:text-lg leading-snug text-ink group-hover:text-neo-yellow transition-colors">
                        {item.shortLabel || item.title}
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-neo-purple shrink-0 group-hover:text-neo-yellow transition-colors" aria-hidden="true" />
                  </div>
                  {idx < homeTimeline.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="flex justify-center py-0.5"
                    >
                      <span className="h-5 border-l-2 border-dashed border-neo-cyan/70" />
                    </div>
                  )}
                </div>
              );
            })}
          </Link>
        </div>
      </section>
    </div>
  );
}
