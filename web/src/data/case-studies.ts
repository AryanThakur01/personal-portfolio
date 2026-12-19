export interface CaseStudy {
  company: string;
  role: string;
  period: string;
  title: string;
  problem: string;
  outcomes: [string, string][];
  decisions: string[];
  tenx: string;
  diagram: string;
}

export const CASES: CaseStudy[] = [
  {
    company: 'Personal project',
    role: 'Built and run by me',
    period: 'Dec 2026',
    title: 'Running Whisper Room on a $7 server, deployed on every push.',
    problem:
      "Whisper Room's relay keeps WebSocket connections open and remembers who's in " +
      'which chat in memory, so Lambda was out. I wanted one small server I fully ' +
      "control, without having to babysit it. It's a single Lightsail box in Mumbai. " +
      'Caddy serves the app and proxies the relay, Terraform creates everything in ' +
      'AWS, Ansible sets up the machine, and pushing to prod is the whole release process.',
    outcomes: [
      ['$7', 'a month'],
      ['0', 'AWS keys in GitHub'],
      ['~3m', 'push to live'],
    ],
    decisions: [
      'No AWS keys in GitHub. The workflow logs in through OIDC, and the role it gets can do exactly one thing: fetch an SSH login for this server.',
      "No permanent SSH key either. Lightsail hands out a certificate that expires on its own, and the deploy checks the server's host key instead of trusting whatever answers.",
      'Migrations run on the server, right before the new release goes live. That way the database password only lives in one file on that machine.',
      'Every release gets its own folder, and a symlink points at the live one. I keep the last three, so going back is a single command.',
      "The security headers come from the same file the app uses in development, so production can't quietly drift.",
    ],
    tenx: "The relay keeps chat state in memory, so that's the first thing to change: move it to Redis and run a few relays behind a load balancer that keeps each chat on one of them. I'd put the frontend on S3 and CloudFront, and switch releases blue-green, because right now a deploy drops every open socket for a second.",
    diagram: `flowchart TD
  G[push to prod] --> CI[GitHub Actions<br/>checks + build]
  CI -->|OIDC| AWS[short-lived<br/>SSH certificate]
  AWS --> AN[Ansible deploy]
  AN -->|migrate| DB[(Supabase)]
  AN -->|switch release| CA[Caddy · HTTPS]
  CA --> WEB[web app]
  CA --> RL[Node relay]
  RL --> DB`,
  },
];
