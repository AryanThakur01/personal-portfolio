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
    name: 'Whisper Room',
    problem:
      'End-to-end encrypted 1:1 chat on the Signal Protocol: X3DH to agree keys and a ' +
      'Double Ratchet that gives every message a fresh key, so the server only ever ' +
      'relays ciphertext it cannot read. No accounts; a share link carries the key ' +
      'fingerprint, and both people can compare a safety code. A Node relay on ' +
      'Lightsail, provisioned with Terraform and Ansible, deployed on every push.',
    pattern: {
      b: 'Live',
      rest: ' — start a chat, open the link in another browser, and compare the safety codes.',
    },
    tags: ['Signal Protocol', 'Double Ratchet', 'E2EE', 'WebSockets'],
    live: true,
    demo: 'https://whisper.aryanthakur.dev',
    repoUrl: 'https://github.com/AryanThakur01/whisper-room',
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
