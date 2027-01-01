import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MessageSquare,
  Radio,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { usePortfolioContent } from '../content/usePortfolioContent';
import { useAgentStore } from '../features/agent/store';
import { GuestbookWall } from '../features/guestbook';

export function ContactPage() {
  const { profile } = usePortfolioContent();
  const sendToAgent = useAgentStore((s) => s.send);
  const [copied, setCopied] = useState(false);
  const [activeSignal, setActiveSignal] = useState<string>('READY');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setActiveSignal('EMAIL COPIED');
      window.setTimeout(() => {
        setCopied(false);
        setActiveSignal('READY');
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative z-20 space-y-10 lg:space-y-14 pb-10">
      {/* Compact Broadcast Studio Header */}
      <header className="relative pt-0 pb-5 lg:pb-7 border-b-2 border-[#2E3444]">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-2 sm:space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 rounded-full bg-[#0f131d] border-2 border-neo-yellow font-mono-data text-[10px] sm:text-[11px] font-extrabold text-neo-yellow -rotate-2 shadow-[2px_2px_0_#050608]">
                <Radio className="h-3 w-3 animate-pulse" aria-hidden="true" />
                04 // SIGNAL TOWER
              </span>
              <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#111C16] border-2 border-neo-lime font-mono-data text-[10px] sm:text-[11px] font-bold text-neo-lime">
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-neo-lime animate-pulse" />
                {profile.availability}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
              <h1 className="font-display text-[clamp(26px,6.5vw,44px)] leading-[1.06] tracking-tight text-ink">
                Ping{' '}
                <span className="inline-block px-3 sm:px-3.5 py-0.5 rounded-full bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#FFD43B] sm:shadow-[4px_4px_0_#FFD43B] -rotate-2">
                  Satyam.
                </span>
              </h1>
              <a
                href={`mailto:${profile.email}`}
                className="font-mono-data text-xs sm:text-base font-bold text-neo-cyan hover:text-neo-yellow underline underline-offset-4 transition-colors"
              >
                Mail me.
              </a>
            </div>
          </div>

          {/* Live Signal Oscilloscope Badge */}
          <div className="hidden sm:flex flex-col items-end">
            <div className="rounded-2xl border-2 border-neo-cyan bg-[#0f131d] px-4 py-2.5 shadow-[4px_4px_0_#22D3EE] rotate-1 space-y-1">
              <div className="flex items-center justify-between gap-5 font-mono-data text-[10px]">
                <span className="text-neo-cyan font-bold">CHANNEL STATUS</span>
                <span className="text-neo-lime font-extrabold">{activeSignal}</span>
              </div>
              <svg width="150" height="22" viewBox="0 0 176 28" fill="none" aria-hidden="true">
                <path
                  d="M2 14 H28 L38 4 L48 24 L58 8 L68 20 L78 14 H108 L118 3 L128 25 L138 10 L148 18 L158 14 H174"
                  stroke="#22D3EE"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Patchbay Sculptural Composition (Non-Rectangular Islands + SVG Signal Cables) */}
      <section aria-label="Direct contact patchbay" className="relative !mt-8 sm:!mt-12 lg:!mt-14">
        {/* Decorative Patchbay SVG Cables connecting the islands on desktop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 460"
          className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0 opacity-65"
          preserveAspectRatio="none"
        >
          <path
            d="M 380 95 C 520 95, 620 65, 820 90"
            stroke="#FFD43B"
            strokeWidth="2.5"
            strokeDasharray="8 8"
            fill="none"
          />
          <path
            d="M 260 155 C 220 250, 260 290, 320 315"
            stroke="#FF4D8D"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            fill="none"
          />
          <path
            d="M 940 165 C 970 255, 920 290, 860 315"
            stroke="#22D3EE"
            strokeWidth="2.5"
            strokeDasharray="8 8"
            fill="none"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-x-6 lg:gap-y-10 items-stretch pt-2">
          {/* Island 1: Compact Stadium Pill Email Transmitter */}
          <div
            data-virus-perch="ContactDirectChannel"
            onMouseEnter={() => setActiveSignal('EMAIL READY')}
            onMouseLeave={() => !copied && setActiveSignal('READY')}
            className="lg:col-span-7 flex flex-col justify-center lg:-rotate-1 lg:hover:rotate-0 transition-transform duration-200 rounded-[28px] sm:rounded-full bg-[#0f131d] border-2 border-neo-yellow shadow-[4px_4px_0_#FFD43B] sm:shadow-[5px_5px_0_#FFD43B] p-3.5 sm:px-6 sm:py-4 space-y-2 sm:space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[10px]">
              <span className="text-neo-yellow font-extrabold">
                TRANSMITTER // PRIMARY EMAIL
              </span>
              <span className="text-slate-400">25.31° N · INDIA</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl sm:rounded-full bg-[#080B10] border border-[#232938] shadow-[inset_4px_4px_10px_rgba(0,0,0,0.85)] px-3 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shrink-0">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <a
                  href={`mailto:${profile.email}`}
                  className="font-mono-data text-xs sm:text-sm font-bold text-ink hover:text-neo-yellow truncate"
                >
                  {profile.email}
                </a>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neo-lime hover:bg-[#6EE798] text-[#050608] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[11px] font-black tracking-wide hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Open mail client"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#141923] border-2 border-[#2E3444] text-ink hover:border-neo-yellow hover:text-neo-yellow transition-colors"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Island 2: Compact Telemetry Radar Badge */}
          <div
            data-virus-perch="ContactCredentials"
            onMouseEnter={() => setActiveSignal('TELEMETRY')}
            onMouseLeave={() => !copied && setActiveSignal('READY')}
            className="lg:col-span-4 lg:col-start-9 lg:rotate-2 lg:hover:rotate-0 transition-transform duration-200 rounded-tl-[28px] rounded-br-[28px] rounded-tr-[10px] rounded-bl-[10px] sm:rounded-tl-[36px] sm:rounded-br-[36px] sm:rounded-tr-[12px] sm:rounded-bl-[12px] bg-[#0f131d] border-2 border-neo-cyan shadow-[4px_4px_0_#22D3EE] sm:shadow-[5px_5px_0_#22D3EE] p-3.5 sm:p-5 space-y-1.5 sm:space-y-2"
          >
            <div className="flex items-center justify-between font-mono-data text-[10px]">
              <span className="text-neo-cyan font-extrabold">RADAR // SPECS</span>
              <Sparkles className="h-3.5 w-3.5 text-neo-yellow" aria-hidden="true" />
            </div>
            <dl className="space-y-1.5 font-mono-data text-[11px]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#8b8b9e]">DEGREE</dt>
                <dd className="text-white font-bold text-right">B.Tech CSE · {profile.gradYear}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#8b8b9e]">COLLEGE</dt>
                <dd className="text-white font-bold text-right">GCE Gaya (BEU)</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#8b8b9e]">SLA</dt>
                <dd className="text-white font-bold text-right">&lt; 24h · IST</dd>
              </div>
            </dl>
          </div>

          {/* Island 3: Compact Studio Pedal Social Orbits */}
          <div
            onMouseEnter={() => setActiveSignal('SOCIAL LINKS')}
            onMouseLeave={() => !copied && setActiveSignal('READY')}
            className="lg:col-span-6 lg:col-start-1 flex flex-col justify-center space-y-2.5"
          >
            <div className="font-mono-data text-[11px] font-bold text-slate-400">
              STUDIO PEDALS // EXTERNAL CHANNELS
            </div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {/* Circle Pedal: GitHub */}
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex h-14 w-[76px] sm:h-16 sm:w-20 flex-col items-center justify-center gap-0.5 sm:gap-1 rounded-full bg-[#0f131d] border-2 border-neo-cyan shadow-[3px_3px_0_#22D3EE] hover:-translate-y-1 transition-transform"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-neo-cyan" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                </svg>
                <span className="font-mono-data text-[10px] font-bold text-ink">GitHub</span>
              </a>

              {/* Squircle Pedal: LinkedIn */}
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex h-14 w-[78px] sm:h-16 sm:w-22 flex-col items-center justify-center gap-0.5 rounded-[18px] sm:rounded-[20px] -rotate-2 hover:rotate-0 bg-[#0f131d] border-2 border-neo-purple shadow-[3px_3px_0_#A855F7] hover:-translate-y-1 transition-all"
              >
                <span className="font-display text-sm sm:text-base font-black text-neo-purple">in</span>
                <span className="font-mono-data text-[10px] font-bold text-ink">LinkedIn</span>
              </a>

              {/* Tilted Pill Pedal: X */}
              {profile.twitterUrl && (
                <a
                  href={profile.twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-14 w-[78px] sm:h-16 sm:w-22 flex-col items-center justify-center gap-0.5 rounded-full rotate-2 hover:rotate-0 bg-[#0f131d] border-2 border-neo-yellow shadow-[3px_3px_0_#FFD43B] hover:-translate-y-1 transition-all"
                >
                  <span className="font-display text-sm sm:text-base font-black text-neo-yellow">𝕏</span>
                  <span className="font-mono-data text-[10px] font-bold text-ink">Twitter</span>
                </a>
              )}

              {/* Leaf-Cut Pedal: Instagram */}
              {profile.instagramUrl && (
                <a
                  href={profile.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-14 w-[80px] sm:h-16 sm:w-22 flex-col items-center justify-center gap-0.5 rounded-tl-[20px] rounded-br-[20px] rounded-tr-[8px] rounded-bl-[8px] sm:rounded-tl-[24px] sm:rounded-br-[24px] sm:rounded-tr-[8px] sm:rounded-bl-[8px] bg-[#0f131d] border-2 border-neo-pink shadow-[3px_3px_0_#FF4D8D] hover:-translate-y-1 transition-transform"
                >
                  <span className="font-mono-data text-[11px] sm:text-xs font-black text-neo-pink">IG</span>
                  <span className="font-mono-data text-[10px] font-bold text-ink">Instagram</span>
                </a>
              )}
            </div>
          </div>

          {/* Island 4: Compact AI Receptionist Dome */}
          <div
            onMouseEnter={() => setActiveSignal('AI RECEPTION')}
            onMouseLeave={() => !copied && setActiveSignal('READY')}
            className="lg:col-span-6 lg:col-start-7 rounded-t-[28px] rounded-b-[14px] sm:rounded-t-[38px] sm:rounded-b-[16px] bg-[#0f131d] border-2 border-neo-pink shadow-[4px_4px_0_#FF4D8D] sm:shadow-[5px_5px_0_#FF4D8D] p-3.5 sm:p-5 space-y-2 sm:space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-data text-[11px] font-extrabold text-neo-pink">
                AI RECEPTION // CODECAPTAIN
              </span>
              <MessageSquare className="h-3.5 w-3.5 text-neo-yellow" aria-hidden="true" />
            </div>
            <p className="text-xs text-slate-300">
              Want instant answers on availability, stack, or IIT Ropar work before emailing?
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Are you available?',
                'What is your tech stack?',
                'Tell me about IIT Ropar',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendToAgent(q, { section: 'contact' })}
                  className="px-3 py-1 rounded-full bg-[#141923] border-2 border-[#2E3444] font-mono-data text-[10px] font-bold text-ink hover:border-neo-yellow hover:text-neo-yellow transition-colors cursor-pointer"
                >
                  {q} ↗
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <GuestbookWall />
    </div>
  );
}
