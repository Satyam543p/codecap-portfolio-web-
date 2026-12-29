import { ArrowUp, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolioContent } from '../../content/usePortfolioContent';

export interface FooterProps {
  onOpenArcade: () => void;
  onOpenAgent: () => void;
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  );
}

function TwitterXIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer({ onOpenArcade, onOpenAgent }: FooterProps) {
  const { profile } = usePortfolioContent();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-20 mt-12">
      {/* Compact Wave Divider */}
      <div className="w-full overflow-hidden leading-none" aria-hidden="true">
        <svg
          viewBox="0 0 1200 32"
          preserveAspectRatio="none"
          className="w-full h-6 text-[#10141E]"
        >
          <path
            d="M0,32 L0,16 Q30,0 60,16 T120,16 T180,16 T240,16 T300,16 T360,16 T420,16 T480,16 T540,16 T600,16 T660,16 T720,16 T780,16 T840,16 T900,16 T960,16 T1020,16 T1080,16 T1140,16 T1200,16 L1200,32 Z"
            fill="currentColor"
          />
          <path
            d="M0,16 Q30,0 60,16 T120,16 T180,16 T240,16 T300,16 T360,16 T420,16 T480,16 T540,16 T600,16 T660,16 T720,16 T780,16 T840,16 T900,16 T960,16 T1020,16 T1080,16 T1140,16 T1200,16"
            fill="none"
            stroke="#FFD43B"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      <div className="relative overflow-hidden bg-[#10141E] pb-28 md:pb-6">
        {/* Spreading Decorative Studio SVGs */}
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          fill="none"
          aria-hidden="true"
        >
          {/* Sweeping Signal Arcs */}
          <path
            d="M -40 280 Q 320 120 740 240 T 1480 90"
            stroke="#22D3EE"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeDasharray="6 8"
          />
          <path
            d="M -20 60 Q 480 260 960 110 T 1480 250"
            stroke="#FF4D8D"
            strokeOpacity="0.18"
            strokeWidth="2"
            strokeDasharray="8 8"
          />
          {/* Scattered 4-Point Stars, Diamonds & Rings */}
          <path
            d="M 110 250 L 114 260 L 124 264 L 114 268 L 110 278 L 106 268 L 96 264 L 106 260 Z"
            fill="#FFD43B"
            fillOpacity="0.45"
          />
          <path
            d="M 620 42 L 625 54 L 637 59 L 625 64 L 620 76 L 615 64 L 603 59 L 615 54 Z"
            fill="#22D3EE"
            fillOpacity="0.45"
          />
          <path
            d="M 1340 62 L 1344 72 L 1354 76 L 1344 80 L 1340 90 L 1336 80 L 1326 76 L 1336 72 Z"
            fill="#FF4D8D"
            fillOpacity="0.5"
          />
          <circle cx="480" cy="215" r="14" stroke="#A855F7" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="1180" cy="215" r="18" stroke="#4ADE80" strokeOpacity="0.3" strokeWidth="2" strokeDasharray="5 5" />
          <rect
            x="795"
            y="165"
            width="16"
            height="16"
            rx="3"
            transform="rotate(45 795 165)"
            stroke="#FFD43B"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <path d="M 300 48 V 64 M 292 56 H 308" stroke="#4ADE80" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 1010 46 V 62 M 1002 54 H 1018" stroke="#FFD43B" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="240" cy="195" r="3.5" fill="#22D3EE" fillOpacity="0.5" />
          <circle cx="885" cy="245" r="3.5" fill="#FF4D8D" fillOpacity="0.5" />
          <circle cx="1290" cy="175" r="4" fill="#FFD43B" fillOpacity="0.45" />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 pt-6 space-y-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left (5 cols): Identity Stamp + Tagline + Credential Chips */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-5 py-1.5 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[4px_4px_0_#FF4D8D] font-mono-data text-base sm:text-lg font-black -rotate-2">
                  {profile.name.toUpperCase()}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-neo-lime/40 bg-[#0B0E14] px-3 py-0.5 font-mono-data text-[11px] text-neo-lime font-bold">
                  <span className="h-2 w-2 rounded-full bg-neo-lime animate-pulse" />
                  {profile.footerAvailability || 'OPEN FOR 2026/2028 ROLES'}
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-xl text-ink leading-snug max-w-lg">
                {profile.footerTagline ||
                  'Crafted with curiosity, caffeine & clean architecture.'}
              </h2>

              <div className="flex flex-wrap items-center gap-2 font-mono-data text-[11px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#0B0E14] border border-neo-cyan/40 text-neo-cyan font-bold">
                  B.Tech CSE
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#0B0E14] border border-white/15 text-slate-300">
                  {profile.location || 'GCE Gaya (BEU Patna)'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#0B0E14] border border-neo-purple/40 text-neo-purple font-bold">
                  Class of {profile.gradYear}
                </span>
              </div>
            </div>

            {/* Right (7 cols): Single-Line Nav Pills + Social Jacks */}
            <div className="lg:col-span-7 flex flex-col lg:items-end gap-3.5">
              <nav aria-label="Footer navigation" className="flex flex-wrap items-center lg:justify-end gap-2">
                {[
                  { to: '/', label: 'HOME', cls: 'border-neo-yellow/70 text-neo-yellow hover:bg-neo-yellow hover:text-[#0B0D12]' },
                  { to: '/work', label: 'WORK', cls: 'border-neo-cyan/70 text-neo-cyan hover:bg-neo-cyan hover:text-[#0B0D12]' },
                  { to: '/journey', label: 'JOURNEY', cls: 'border-neo-lime/70 text-neo-lime hover:bg-neo-lime hover:text-[#0B0D12]' },
                  { to: '/writing', label: 'WRITING', cls: 'border-neo-purple/70 text-neo-purple hover:bg-neo-purple hover:text-[#0B0D12]' },
                  { to: '/contact', label: 'CONTACT', cls: 'border-white/30 text-ink hover:bg-white hover:text-[#0B0D12]' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3 py-1.5 rounded-full bg-[#121620] border ${item.cls} font-mono-data text-[11px] font-bold transition-colors`}
                  >
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={onOpenArcade}
                  className="px-3.5 py-1.5 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[11px] font-black hover:-translate-y-0.5 cursor-pointer transition-transform"
                >
                  ARCADE
                </button>
                <button
                  type="button"
                  onClick={onOpenAgent}
                  className="px-3.5 py-1.5 rounded-full bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[11px] font-black hover:-translate-y-0.5 cursor-pointer transition-transform"
                >
                  ASK CODECAPTAIN
                </button>
              </nav>

              <div className="flex flex-wrap items-center lg:justify-end gap-3">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  title="GitHub"
                  className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#121620] border-2 border-neo-cyan shadow-[3px_3px_0_#22D3EE] text-neo-cyan hover:bg-neo-cyan hover:text-[#0B0D12] hover:-translate-y-0.5 transition-all duration-150"
                >
                  <GitHubIcon />
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-[#121620] border-2 border-neo-purple shadow-[3px_3px_0_#A855F7] text-neo-purple hover:bg-neo-purple hover:text-[#0B0D12] hover:-translate-y-0.5 transition-all duration-150"
                >
                  <LinkedInIcon />
                </a>
                {profile.twitterUrl && (
                  <a
                    href={profile.twitterUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Twitter / X"
                    title="Twitter / X"
                    className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#121620] border-2 border-neo-yellow shadow-[3px_3px_0_#FFD43B] text-neo-yellow hover:bg-neo-yellow hover:text-[#0B0D12] hover:-translate-y-0.5 transition-all duration-150"
                  >
                    <TwitterXIcon />
                  </a>
                )}
                {profile.instagramUrl && (
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    title="Instagram"
                    className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-[#121620] border-2 border-neo-pink shadow-[3px_3px_0_#FF4D8D] text-neo-pink hover:bg-neo-pink hover:text-[#0B0D12] hover:-translate-y-0.5 transition-all duration-150"
                  >
                    <InstagramIcon />
                  </a>
                )}
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Send email"
                  title={profile.email}
                  className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#121620] border-2 border-neo-lime shadow-[3px_3px_0_#4ADE80] text-neo-lime hover:bg-neo-lime hover:text-[#0B0D12] hover:-translate-y-0.5 transition-all duration-150"
                >
                  <Mail className="h-[17px] w-[17px]" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={scrollToTop}
                  aria-label="Back to top"
                  title="Back to top"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#121620] border-2 border-[#2E3444] font-mono-data text-[11px] font-bold text-ink-soft hover:text-neo-yellow hover:border-neo-yellow cursor-pointer transition-colors"
                >
                  <span>TOP</span>
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-[#232938] flex flex-wrap items-center justify-between gap-3 font-mono-data text-xs text-ink-soft">
            <span>{profile.name.toUpperCase()} · B.Tech CSE · © 2026</span>
            <span className="text-slate-400">
              BUILT WITH CODE &amp; ART · REACT · TYPESCRIPT · FASTAPI
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
