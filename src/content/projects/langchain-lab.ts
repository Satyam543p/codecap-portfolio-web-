import { ProjectSchema, type Project } from '../schema';

export const langchainLab: Project = ProjectSchema.parse({
  slug: 'langchain-lab',
  title: 'Langchain-Lab',
  oneLiner:
    'Experimental lab for autonomous agent pipelines, stateful LangGraph orchestration, tool calling, and hybrid RAG (OpenRouter + Ollama).',
  role: 'AI Systems Builder',
  period: '2026',
  status: 'in-progress',
  stack: ['Python', 'LangChain', 'LangGraph', 'OpenRouter', 'Ollama'],
  problem:
    'Needed a clean sandbox to prototype stateful multi-step agent graphs, tool schemas, and local-vs-cloud LLM routing.',
  decisions: [
    {
      choice: 'LangGraph stateful orchestration over linear chains',
      rejected: 'Single-shot prompt wrappers',
      why: 'Supports branching tool calls, retries, and inspectable intermediate state.',
    },
    {
      choice: 'Hybrid OpenRouter + Ollama inference routing',
      rejected: 'Locking into a single cloud provider',
      why: 'Enables local-first testing with Ollama and cloud fallback via OpenRouter.',
    },
    {
      choice: 'Strict typed tool contracts',
      rejected: 'Unvalidated raw string outputs from models',
      why: 'Keeps downstream tool execution predictable and debuggable.',
    },
  ],
  hardPart:
    'Designing deterministic fallback paths when local models produce malformed tool-call arguments.',
  links: {
    repo: 'https://github.com/Satyam543p/Langchain-Lab',
  },
  media: [],
  layout: 'diagram',
  askPrompts: [
    'What was hardest here?',
    'Why this stack?',
    'What did you own?',
  ],
});
