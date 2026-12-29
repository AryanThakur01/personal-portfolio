export interface Role {
  company: string;
  location: string;
  badge: 'CURRENT'|null;
  role: string;
  period: string;
  bullets: string[];
  stack: string[];
  caseStudy: boolean;
}

export const ROLES: Role[] = [
  {
    company : 'Blinker Technology',
    location : 'Hong Kong, Remote',
    badge : 'CURRENT',
    role : 'Software Engineer',
    period : 'Jun 2024 - Present',
    bullets : [
      'Shipped features end to end across web and mobile apps for multiple clients: payments, real-time chat, SSO (OIDC and SAML) and billing.',
      'Built web and mobile features for a ticketing platform with 30K+ users, including its React Native chat.',
      'Built AWS infrastructure with Terraform across 3 environments, with CI/CD and zero-downtime deploys in 5 to 6 minutes.',
      'Built a serverless video pipeline (FFmpeg on Lambda, HLS via CloudFront) for long-form uploads.',
    ],
    stack : [ 'NODE', 'REACT', 'AWS', 'TERRAFORM', 'CI/CD' ],
    caseStudy : false,
  },
  {
    company : 'Devneural Solutions',
    location : 'Delhi, India, Remote',
    badge : null,
    role : 'Full-Stack Developer',
    period : 'Apr 2024 - May 2024',
    bullets : [
      'Built a Next.js + Supabase app with secure REST APIs, PostgreSQL schemas, functions and triggers, auth, third-party integrations and cron workflows.',
    ],
    stack : [ 'NEXT.JS', 'SUPABASE', 'POSTGRES', 'REST' ],
    caseStudy : false,
  },
  {
    company : 'Self-employed',
    location : 'Remote',
    badge : null,
    role : 'Full-Stack Developer',
    period : 'Oct 2023 - Mar 2024',
    bullets : [
      'Built and maintained Shopify apps with backend integrations, REST APIs and web analytics tracking.',
    ],
    stack : [ 'SHOPIFY', 'REST', 'ANALYTICS' ],
    caseStudy : false,
  },
  {
    company : 'Arterns Technologies',
    location : 'Dehradun, India, Remote',
    badge : null,
    role : 'Front-end Engineer',
    period : 'Jun 2023 - Sep 2023',
    bullets : [
      'Built modular React + TypeScript UIs with code-splitting, lazy loading and responsive, accessible design.',
    ],
    stack : [ 'REACT', 'TYPESCRIPT', 'CSS' ],
    caseStudy : false,
  },
];
