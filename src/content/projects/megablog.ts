import { ProjectSchema, type Project } from '../schema';

export const megablog: Project = ProjectSchema.parse({
  slug: 'megablog',
  title: 'MegaBlog Platform',
  oneLiner:
    'Multi-author publishing platform built with React, Redux Toolkit, Appwrite, and Tailwind CSS.',
  role: 'Full-Stack Developer',
  period: '2025',
  status: 'live',
  stack: ['React', 'Redux Toolkit', 'Appwrite', 'Tailwind CSS'],
  problem:
    'Authors needed a fast, structured editor with authenticated media uploads and clean state synchronization without managing a custom backend server.',
  decisions: [
    {
      choice: 'Appwrite BaaS for auth, database, and storage',
      rejected: 'Custom Express + S3 pipeline from scratch',
      why: 'Shipped authenticated CRUD and image buckets faster while keeping clean service wrappers.',
    },
    {
      choice: 'Redux Toolkit for normalized post & session state',
      rejected: 'Prop drilling or ad-hoc Context providers',
      why: 'Predictable auth/post cache updates across editor, feed, and detail views.',
    },
    {
      choice: 'Modular service layer isolating Appwrite SDK calls',
      rejected: 'Direct SDK imports inside UI components',
      why: 'Allows swapping the persistence provider later without rewriting React views.',
    },
  ],
  hardPart:
    'Keeping optimistic editor state and Appwrite file-preview URLs synchronized across create, edit, and delete flows.',
  links: {
    live: 'https://megablog-satyam.netlify.app/',
    repo: 'https://github.com/Satyam543p/MegaBlog-App',
  },
  media: [],
  layout: 'spread',
  askPrompts: [
    'What was hardest here?',
    'Why this stack?',
    'What did you own?',
  ],
});
