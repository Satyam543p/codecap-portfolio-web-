import { ProfileSchema, type Profile } from './schema';

export const profile: Profile = ProfileSchema.parse({
  name: 'Satyam Pandey',
  roleLine: 'FULL-STACK MERN & APPLIED AI · B.Tech CSE, GCE Gaya (BEU Patna)',
  oneLiner:
    'CSE student crafting full-stack MERN apps and deterministic AI / agentic workflows with LangChain, LangGraph & FastAPI.',
  availability: 'LIVE / OPEN FOR WORK',
  gradYear: '2028',
  currentFocus: 'GateConsole, Langchain-Lab & Applied AI Agents',
  email: 'satyampandey8686@gmail.com',
  githubUrl: 'https://github.com/Satyam543p',
  linkedinUrl: 'https://www.linkedin.com/in/satyam-pandey-037b00341',
  twitterUrl: 'https://x.com/',
  instagramUrl: 'https://instagram.com/',
  resumeUrl: '/contact',
});
