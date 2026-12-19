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
    period: 'May — Dec 2026',
    title: 'One Terraform repo behind everything I run.',
    problem:
      'Everything live on this site comes from one infrastructure repo: this portfolio ' +
      'on S3 and CloudFront, Ask Aryan on Lambda, the notification engine on SQS, ' +
      'Lambda and DynamoDB, and Whisper Room on a Lightsail server. Four very ' +
      'different setups, so I wanted them to share the boring parts (state, deploys, ' +
      'safety checks) and never be able to break each other.',
    outcomes: [
      ['4', 'live systems'],
      ['0', 'AWS keys in GitHub'],
      ['68', 'commits since May'],
    ],
    decisions: [
      'Each system gets the compute that fits it: static files on a CDN, request and response on Lambda, fan-out through SQS with a dead-letter queue after three tries, and a real server only where WebSockets need one.',
      "Every project has its own folder and its own state file in one encrypted, versioned S3 bucket, so a mistake in one can't touch the others.",
      'Before Terraform runs anything, a small script checks the AWS account and region. A wrong profile fails right there instead of creating things in the wrong place.',
      'No AWS keys in GitHub. There is one OIDC provider, and each deploy role trusts only the prod branch and can do one narrow thing: upload the site, update a Lambda, or fetch an SSH login for one server.',
      'I moved state locking from a DynamoDB table to S3\'s own lock file as I added projects. One less thing to pay for and look after.',
    ],
    tenx: "Pull the repeated pieces (the backend, the OIDC roles, the account check) into shared modules, run terraform plan on every pull request with the result posted as a comment, and add drift detection, so a change someone makes in the console shows up the next morning instead of whenever I happen to notice.",
    diagram: `flowchart TD
  TF[Terraform] --> ST[(S3 state<br/>one file per project)]
  GH[push to prod] -->|OIDC| IAM[narrow deploy roles]
  TF --> P[Portfolio<br/>S3 + CloudFront]
  TF --> A[Ask Aryan<br/>Lambda]
  TF --> N[Notification engine<br/>SQS + Lambda + DynamoDB]
  TF --> W[Whisper Room<br/>Lightsail + Ansible]
  IAM --> P
  IAM --> A
  IAM --> N
  IAM --> W`,
  },
];
