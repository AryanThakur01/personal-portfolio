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
    company : 'Freelance',
    location : 'Remote',
    badge : null,
    role : 'Front-end Developer',
    period : 'Jun 2023 - May 2024',
    bullets : [
      'Built landing pages and React + TypeScript front ends for clients.',
      'Built a wishlist feature for a Shopify store and WordPress integrations for other clients.',
      "Built the chat interface for a client's AI chatbot.",
    ],
    stack : [ 'REACT', 'TYPESCRIPT', 'SHOPIFY', 'WORDPRESS' ],
    caseStudy : false,
  },
];
