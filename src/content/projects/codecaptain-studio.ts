import { ProjectSchema, type Project } from '../schema';

export const codecaptainStudio: Project = ProjectSchema.parse({
  slug: 'codecaptain-studio',
  title: 'CodeCaptain Studio (Business Portfolio)',
  oneLiner:
    'High-converting B2B direct-booking agency storefront and portfolio engineered with React and GSAP.',
  role: 'Lead Frontend Developer',
  period: '2025',
  status: 'live',
  stack: ['React', 'JavaScript', 'Tailwind CSS', 'GSAP'],
  problem:
    'Needed a fast, conversion-focused B2B storefront for client bookings without heavy template overhead.',
  decisions: [
    {
      choice: 'Direct-booking flow with clear service tiers upfront',
      rejected: 'Hidden pricing behind multi-step forms',
      why: 'Reduces client drop-off and qualifies leads immediately.',
    },
    {
      choice: 'GSAP motion only for key state transitions',
      rejected: 'Heavy 3D WebGL scenes hurting mobile LCP',
      why: 'Keeps mobile performance snappy while preserving visual polish.',
    },
  ],
  hardPart:
    'Balancing bold visual hierarchy with fast first-contentful-paint on mobile networks.',
  links: {
    live: 'https://codecaptainstudio.netlify.app',
    repo: 'https://github.com/Satyam543p/Business-Portfolio',
  },
  media: [],
  layout: 'spread',
  askPrompts: [
    'What was hardest here?',
    'Why this stack?',
    'What did you own?',
  ],
});
