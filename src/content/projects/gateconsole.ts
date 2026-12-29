import { ProjectSchema, type Project } from '../schema';

export const gateconsole: Project = ProjectSchema.parse({
  slug: 'gateconsole',
  title: 'GateConsole',
  oneLiner:
    'Dedicated GATE CSE exam-strategy, practice-drill, and mock-test platform built for focused revision.',
  role: 'Creator & Full-Stack Engineer',
  period: '2026',
  status: 'live',
  stack: ['React', 'JavaScript', 'Tailwind CSS', 'GATE CSE'],
  problem:
    'GATE CSE aspirants lacked a distraction-free console combining subject drills, mock-test timers, and strategy tracking in one place.',
  decisions: [
    {
      choice: 'Focused drill-first workspace without cluttered sidebars',
      rejected: 'Multi-level LMS dashboard with nested menus',
      why: 'Reduces friction during timed practice and keeps attention on problem solving.',
    },
    {
      choice: 'Structured topic and mock-test state in client storage',
      rejected: 'Blocking authentication wall before first drill',
      why: 'Lets students start practicing immediately on first visit.',
    },
    {
      choice: 'Modular question & strategy schemas',
      rejected: 'Hardcoded JSX per subject page',
      why: 'Makes adding new GATE CSE subjects and mock sets straightforward.',
    },
  ],
  hardPart:
    'Designing a fast, responsive mock-test and drill interface that stays crisp under timed exam conditions.',
  links: {
    live: 'https://gateconsole.vercel.app',
    repo: 'https://github.com/Satyam543p/GateConsole',
  },
  media: [],
  layout: 'spread',
  askPrompts: [
    'What was hardest here?',
    'Why this stack?',
    'What did you own?',
  ],
});
