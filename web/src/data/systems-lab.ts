import { WEBSITE_URL } from '../constants';

export interface LabProject {
  name: string;
  problem: string;
  pattern: { b: string; rest: string };
  tags: string[];
  live: boolean;
  /** A page URL, or 'ask-aryan' to open the chat widget in place. */
  demo: string | 'ask-aryan';
  repoUrl: string;
}

export const LAB: LabProject[] = [
  {
    name: 'Notification Fan-out Engine',
    problem:
      'A webhook fan-out delivery system with at-least-once guarantees: one dispatch ' +
      'explodes into N deliveries through SQS, processed by Lambda, with automatic ' +
      'retries and a dead-letter queue for messages that keep failing. Point it at a ' +
      'webhook.site URL and watch deliveries, retries, and backoff happen live.',
    pattern: {
      b: 'Live',
      rest: ' — dispatch a fan-out, inject failures, and watch retries and dead-lettering happen live.',
    },
    tags: ['SQS', 'Lambda', 'DynamoDB', 'At-least-once'],
    live: true,
    demo: `${WEBSITE_URL}/notification-fan-out-engine`,
    repoUrl: 'https://github.com/AryanThakur01/notification-engine',
  },
  {
    name: 'Ask Aryan',
    problem:
      'A grounded RAG assistant that answers questions about me from my own ' +
      'documents and nothing else. Questions are embedded with Gemini and matched ' +
      'against pgvector in Postgres; below a calibrated similarity floor the API ' +
      'refuses instead of guessing, so off-topic and injection attempts get no ' +
      'made-up answer. One NestJS Lambda behind a Function URL.',
    pattern: {
      b: 'Live',
      rest: ' — ask it about my work, then try an off-topic question and watch it refuse.',
    },
    tags: ['RAG', 'pgvector', 'Gemini', 'Lambda'],
    live: true,
    demo: 'ask-aryan',
    repoUrl: 'https://github.com/AryanThakur01/ask-aryan',
  },
];
