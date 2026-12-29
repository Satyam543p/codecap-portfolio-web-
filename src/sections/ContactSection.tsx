import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { profile } from '../content';
import { Button, Sheet } from '../ui';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const emailIsTodo = profile.email.startsWith('TODO:');

  const handleCopy = async () => {
    if (emailIsTodo) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t-[1.5px] border-ink py-16 md:py-24"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-3 space-y-2">
          <div className="font-mono-data text-[13px] text-ink-soft">
            frame 05 · contact()
          </div>
          <h2 id="contact-heading" className="font-display text-[40px] text-ink">
            Contact
          </h2>
          <p className="text-[15px] text-ink-soft">{profile.availability}</p>
        </aside>

        <div className="lg:col-span-9">
          <Sheet className="p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono-data text-[13px] text-ink-soft">
                  Email
                </div>
                {emailIsTodo ? (
                  <p className="font-mono-data text-[15px] text-ink">
                    {profile.email}
                  </p>
                ) : (
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono-data text-[17px] text-cobalt hover:underline"
                  >
                    {profile.email}
                  </a>
                )}
              </div>

              <Button
                size="sm"
                variant="neu"
                onClick={handleCopy}
                disabled={emailIsTodo}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy email
                  </>
                )}
              </Button>
            </div>

            <div className="flex flex-wrap gap-6 pt-4 border-t border-ink/18 font-mono-data text-[15px]">
              <a
                href={
                  profile.githubUrl.startsWith('TODO:') ? '#contact' : profile.githubUrl
                }
                target={profile.githubUrl.startsWith('TODO:') ? undefined : '_blank'}
                rel={profile.githubUrl.startsWith('TODO:') ? undefined : 'noreferrer'}
                className="inline-flex items-center gap-1 text-ink hover:text-cobalt underline underline-offset-4"
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={
                  profile.linkedinUrl.startsWith('TODO:')
                    ? '#contact'
                    : profile.linkedinUrl
                }
                target={
                  profile.linkedinUrl.startsWith('TODO:') ? undefined : '_blank'
                }
                rel={
                  profile.linkedinUrl.startsWith('TODO:') ? undefined : 'noreferrer'
                }
                className="inline-flex items-center gap-1 text-ink hover:text-cobalt underline underline-offset-4"
              >
                LinkedIn
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={
                  profile.resumeUrl.startsWith('TODO:') ? '#contact' : profile.resumeUrl
                }
                className="inline-flex items-center gap-1 text-ink hover:text-cobalt underline underline-offset-4"
              >
                Résumé
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </Sheet>
        </div>
      </div>
    </section>
  );
}
