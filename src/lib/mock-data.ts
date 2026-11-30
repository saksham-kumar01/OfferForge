export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type WorkMode = 'remote' | 'hybrid' | 'on-site';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead';
export type ApplicationStage = 'saved' | 'applied' | 'phone-screen' | 'interview' | 'offer' | 'rejected';

export interface Job {
  id: string;
  title: string;
  company: string;
  logo: string;
  logoColor: string;
  location: string;
  workMode: WorkMode;
  type: JobType;
  level: ExperienceLevel;
  salaryMin: number;
  salaryMax: number;
  postedDaysAgo: number;
  matchScore: number;
  matchReasons: { label: string; weight: number }[];
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  deadline: string;
  applicants: number;
  featured: boolean;
}

export interface Application {
  id: string;
  jobId: string;
  stage: ApplicationStage;
  appliedDate: string;
  updatedDate: string;
  deadline: string | null;
  notes: { id: string; text: string; timestamp: string; author: string }[];
  contacts: { name: string; role: string }[];
  nextStep: string | null;
}

export interface ActivityItem {
  id: string;
  type: 'application' | 'interview' | 'offer' | 'deadline' | 'job';
  title: string;
  description: string;
  timestamp: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const matchReasonsPool = [
  { label: 'Skills match', weight: 35 },
  { label: 'Experience level', weight: 22 },
  { label: 'Location fit', weight: 18 },
  { label: 'Salary range', weight: 15 },
  { label: 'Industry alignment', weight: 10 },
];

function pickReasons(seed: number) {
  const reasons = [...matchReasonsPool].sort(() => seed - 0.5);
  return reasons.slice(0, 3 + Math.floor(seed * 2));
}

export const jobs: Job[] = [
  {
    id: 'job_01',
    title: 'Senior Product Designer',
    company: 'Linear',
    logo: 'L',
    logoColor: 'from-violet-500 to-indigo-600',
    location: 'Remote, US',
    workMode: 'remote',
    type: 'full-time',
    level: 'senior',
    salaryMin: 140000,
    salaryMax: 190000,
    postedDaysAgo: 2,
    matchScore: 94,
    matchReasons: pickReasons(0.8),
    skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research', 'SwiftUI'],
    description:
      'We are looking for a senior product designer to craft beautiful, fast, and intuitive experiences for our project planning platform. You will own end-to-end design for core surfaces and partner closely with engineering.',
    responsibilities: [
      'Lead design for core product surfaces from concept to ship',
      'Build and maintain our design system components',
      'Conduct user research and synthesize findings into actionable insights',
      'Collaborate with engineering on high-fidelity prototypes',
      'Drive design quality reviews and mentor junior designers',
    ],
    requirements: [
      '5+ years of product design experience at a SaaS company',
      'Strong portfolio showing complex interaction design',
      'Proficiency in Figma and modern prototyping tools',
      'Experience building or contributing to design systems',
      'Excellent communication and cross-functional collaboration skills',
    ],
    benefits: ['Fully remote', 'Equity package', 'Unlimited PTO', '$2k home office stipend', 'Health, dental, vision'],
    deadline: '2026-09-04',
    applicants: 47,
    featured: true,
  },
  {
    id: 'job_02',
    title: 'Frontend Engineer',
    company: 'Vercel',
    logo: 'V',
    logoColor: 'from-slate-700 to-black',
    location: 'San Francisco, CA',
    workMode: 'hybrid',
    type: 'full-time',
    level: 'mid',
    salaryMin: 130000,
    salaryMax: 175000,
    postedDaysAgo: 1,
    matchScore: 91,
    matchReasons: pickReasons(0.6),
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Edge Functions'],
    description:
      'Join the team building the platform for the modern web. You will work on dashboard experiences, developer tooling, and performance-critical interfaces used by millions of developers.',
    responsibilities: [
      'Build and maintain customer-facing dashboard interfaces',
      'Optimize application performance and bundle size',
      'Collaborate with design on new feature implementation',
      'Write clean, tested, and well-documented code',
    ],
    requirements: [
      '3+ years of frontend engineering experience',
      'Deep knowledge of React and TypeScript',
      'Experience with Next.js or similar meta-frameworks',
      'Understanding of web performance fundamentals',
    ],
    benefits: ['Hybrid work', 'Equity', 'Premium equipment', 'Learning budget', 'Comprehensive health coverage'],
    deadline: '2026-08-29',
    applicants: 132,
    featured: true,
  },
  {
    id: 'job_03',
    title: 'Product Manager, Growth',
    company: 'Notion',
    logo: 'N',
    logoColor: 'from-neutral-700 to-neutral-900',
    location: 'New York, NY',
    workMode: 'hybrid',
    type: 'full-time',
    level: 'senior',
    salaryMin: 155000,
    salaryMax: 210000,
    postedDaysAgo: 4,
    matchScore: 86,
    matchReasons: pickReasons(0.3),
    skills: ['Product Strategy', 'A/B Testing', 'Analytics', 'SQL', 'Roadmapping'],
    description:
      'Drive growth initiatives across acquisition, activation, and retention. You will own the growth roadmap and run experiments that impact millions of users worldwide.',
    responsibilities: [
      'Define and execute the growth product roadmap',
      'Design and analyze A/B experiments',
      'Partner with engineering, design, and data science',
      'Identify and prioritize high-impact opportunities',
    ],
    requirements: [
      '4+ years of product management experience',
      'Experience with growth or lifecycle marketing',
      'Strong analytical and SQL skills',
      'Track record of shipping data-driven features',
    ],
    benefits: ['Hybrid work', 'Equity', 'Mental health support', 'Parental leave', 'Wellness stipend'],
    deadline: '2026-09-10',
    applicants: 89,
    featured: false,
  },
  {
    id: 'job_04',
    title: 'Staff Software Engineer, Backend',
    company: 'Stripe',
    logo: 'S',
    logoColor: 'from-indigo-500 to-purple-600',
    location: 'Remote, US',
    workMode: 'remote',
    type: 'full-time',
    level: 'lead',
    salaryMin: 200000,
    salaryMax: 280000,
    postedDaysAgo: 7,
    matchScore: 82,
    matchReasons: pickReasons(0.5),
    skills: ['Go', 'PostgreSQL', 'Distributed Systems', 'API Design', 'Kubernetes'],
    description:
      'Build the financial infrastructure that powers millions of businesses. You will architect systems handling payments at scale and lead technical direction for your team.',
    responsibilities: [
      'Design and build scalable backend services',
      'Lead technical architecture decisions',
      'Mentor senior engineers and drive engineering excellence',
      'Own end-to-end delivery of complex projects',
    ],
    requirements: [
      '8+ years of backend engineering experience',
      'Experience designing distributed systems at scale',
      'Strong understanding of database internals',
      'Leadership experience mentoring engineers',
    ],
    benefits: ['Remote-first', 'Top-tier equity', 'Sabbatical program', 'Family planning benefits', 'Global travel'],
    deadline: '2026-09-15',
    applicants: 203,
    featured: false,
  },
  {
    id: 'job_05',
    title: 'UX Researcher',
    company: 'Figma',
    logo: 'F',
    logoColor: 'from-pink-500 to-rose-600',
    location: 'Remote, Global',
    workMode: 'remote',
    type: 'full-time',
    level: 'mid',
    salaryMin: 120000,
    salaryMax: 160000,
    postedDaysAgo: 3,
    matchScore: 79,
    matchReasons: pickReasons(0.2),
    skills: ['User Interviews', 'Usability Testing', 'Survey Design', 'Synthesis', 'FigJam'],
    description:
      'Conduct research that shapes the future of collaborative design tools. You will partner with product teams to uncover deep user needs and translate them into design direction.',
    responsibilities: [
      'Plan and conduct mixed-methods research studies',
      'Synthesize findings into actionable recommendations',
      'Build a research repository and share insights broadly',
      'Advocate for user-centered decision making',
    ],
    requirements: [
      '3+ years of UX research experience',
      'Expertise in qualitative and quantitative methods',
      'Strong storytelling and presentation skills',
      'Experience in a SaaS or product-led company',
    ],
    benefits: ['Remote', 'Equity', 'Professional development', 'Health coverage', 'Flexible hours'],
    deadline: '2026-09-02',
    applicants: 64,
    featured: false,
  },
  {
    id: 'job_06',
    title: 'Data Scientist, ML',
    company: 'Anthropic',
    logo: 'A',
    logoColor: 'from-amber-600 to-orange-700',
    location: 'San Francisco, CA',
    workMode: 'on-site',
    type: 'full-time',
    level: 'senior',
    salaryMin: 180000,
    salaryMax: 250000,
    postedDaysAgo: 5,
    matchScore: 76,
    matchReasons: pickReasons(0.4),
    skills: ['Python', 'PyTorch', 'NLP', 'Distributed Training', 'Experimentation'],
    description:
      'Work on the frontier of AI safety and capability research. You will build and evaluate models that push the boundaries of what language models can do responsibly.',
    responsibilities: [
      'Design and run large-scale model training experiments',
      'Develop evaluation frameworks for model capabilities',
      'Collaborate with researchers on safety alignment',
      'Publish findings and contribute to research roadmap',
    ],
    requirements: [
      '5+ years of ML research or engineering experience',
      'Deep knowledge of modern NLP and transformer architectures',
      'Publication record at top conferences (NeurIPS, ICML, ACL)',
      'Experience with distributed training infrastructure',
    ],
    benefits: ['On-site with relocation', 'Top equity', 'Research budget', 'Compute resources', 'Comprehensive benefits'],
    deadline: '2026-09-20',
    applicants: 311,
    featured: false,
  },
  {
    id: 'job_07',
    title: 'DevRel Engineer',
    company: 'Supabase',
    logo: 'S',
    logoColor: 'from-emerald-500 to-green-600',
    location: 'Remote, Global',
    workMode: 'remote',
    type: 'full-time',
    level: 'mid',
    salaryMin: 110000,
    salaryMax: 150000,
    postedDaysAgo: 6,
    matchScore: 73,
    matchReasons: pickReasons(0.1),
    skills: ['PostgreSQL', 'React', 'Content Creation', 'Community', 'Edge Functions'],
    description:
      'Be the bridge between our engineering team and the developer community. You will create content, build examples, and help developers succeed with our platform.',
    responsibilities: [
      'Create technical content (blog posts, videos, demos)',
      'Engage with the developer community on Discord and GitHub',
      'Build sample applications and integrations',
      'Gather feedback and advocate for developer needs internally',
    ],
    requirements: [
      '3+ years of developer-facing experience',
      'Strong writing and communication skills',
      'Hands-on experience with PostgreSQL and React',
      'Active presence in developer communities',
    ],
    benefits: ['Fully remote', 'Equity', 'Conference budget', 'Hardware stipend', 'Flexible schedule'],
    deadline: '2026-09-08',
    applicants: 56,
    featured: false,
  },
  {
    id: 'job_08',
    title: 'Brand Designer',
    company: 'Loom',
    logo: 'L',
    logoColor: 'from-rose-500 to-pink-600',
    location: 'Remote, US',
    workMode: 'remote',
    type: 'contract',
    level: 'mid',
    salaryMin: 90000,
    salaryMax: 120000,
    postedDaysAgo: 8,
    matchScore: 68,
    matchReasons: pickReasons(0.7),
    skills: ['Brand Identity', 'Illustration', 'Motion Design', 'After Effects', 'Typography'],
    description:
      'Shape the visual identity of a beloved video messaging platform. You will own brand campaigns, illustration systems, and motion design across all touchpoints.',
    responsibilities: [
      'Develop and evolve the brand visual system',
      'Create illustrations and motion graphics for marketing',
      'Design campaign assets across web, social, and product',
      'Partner with marketing on brand strategy',
    ],
    requirements: [
      '3+ years of brand design experience',
      'Strong portfolio with illustration and motion work',
      'Proficiency in Figma, After Effects, and Illustrator',
      'Experience working at a consumer or B2B SaaS brand',
    ],
    benefits: ['Remote contract', 'Flexible engagement', 'Equipment provided'],
    deadline: '2026-08-27',
    applicants: 41,
    featured: false,
  },
];

export const applications: Application[] = [
  {
    id: 'app_01',
    jobId: 'job_02',
    stage: 'interview',
    appliedDate: '2026-08-10',
    updatedDate: '2026-08-18',
    deadline: '2026-08-23',
    nextStep: 'Technical interview on Aug 23 at 10:00 AM PT',
    notes: [
      { id: 'n1', text: 'Recruiter call went great — they emphasized team culture and growth opportunities.', timestamp: '2026-08-12', author: 'You' },
      { id: 'n2', text: 'Prep for system design round. Focus on caching and edge cases.', timestamp: '2026-08-18', author: 'You' },
    ],
    contacts: [
      { name: 'Sarah Kim', role: 'Tech Recruiter' },
      { name: 'Marcus Lee', role: 'Engineering Manager' },
    ],
  },
  {
    id: 'app_02',
    jobId: 'job_01',
    stage: 'phone-screen',
    appliedDate: '2026-08-15',
    updatedDate: '2026-08-17',
    deadline: '2026-08-22',
    nextStep: 'Recruiter phone screen on Aug 22 at 2:00 PM PT',
    notes: [
      { id: 'n3', text: 'Portfolio review requested. Highlight the design system work.', timestamp: '2026-08-16', author: 'You' },
    ],
    contacts: [{ name: 'Dana Pierce', role: 'Head of Design' }],
  },
  {
    id: 'app_03',
    jobId: 'job_03',
    stage: 'applied',
    appliedDate: '2026-08-14',
    updatedDate: '2026-08-14',
    deadline: null,
    nextStep: null,
    notes: [],
    contacts: [],
  },
  {
    id: 'app_04',
    jobId: 'job_07',
    stage: 'saved',
    appliedDate: '',
    updatedDate: '2026-08-19',
    deadline: '2026-09-08',
    nextStep: null,
    notes: [{ id: 'n4', text: 'Strong match on community + PostgreSQL skills. Apply before deadline.', timestamp: '2026-08-19', author: 'You' }],
    contacts: [],
  },
  {
    id: 'app_05',
    jobId: 'job_05',
    stage: 'phone-screen',
    appliedDate: '2026-08-08',
    updatedDate: '2026-08-16',
    deadline: '2026-08-25',
    nextStep: 'Hiring manager call on Aug 25 at 11:00 AM PT',
    notes: [{ id: 'n5', text: 'They loved the research case study. Moving to hiring manager round.', timestamp: '2026-08-16', author: 'You' }],
    contacts: [{ name: 'Tom Alvarez', role: 'Research Lead' }],
  },
  {
    id: 'app_06',
    jobId: 'job_04',
    stage: 'offer',
    appliedDate: '2026-07-28',
    updatedDate: '2026-08-19',
    deadline: '2026-08-27',
    nextStep: 'Offer expires Aug 27 — negotiate equity and sign-on bonus',
    notes: [
      { id: 'n6', text: 'Final round went well. Received verbal offer of $240k base + equity.', timestamp: '2026-08-18', author: 'You' },
      { id: 'n7', text: 'Written offer received. Reviewing equity grant details.', timestamp: '2026-08-19', author: 'You' },
    ],
    contacts: [
      { name: 'Priya Sharma', role: 'Senior Recruiter' },
      { name: 'James Okeke', role: 'VP Engineering' },
    ],
  },
  {
    id: 'app_07',
    jobId: 'job_06',
    stage: 'rejected',
    appliedDate: '2026-07-20',
    updatedDate: '2026-08-05',
    deadline: null,
    nextStep: null,
    notes: [{ id: 'n8', text: 'Rejected after onsite. Feedback: looking for more distributed training experience.', timestamp: '2026-08-05', author: 'You' }],
    contacts: [],
  },
  {
    id: 'app_08',
    jobId: 'job_08',
    stage: 'applied',
    appliedDate: '2026-08-17',
    updatedDate: '2026-08-17',
    deadline: null,
    nextStep: null,
    notes: [],
    contacts: [],
  },
];

export const activityFeed: ActivityItem[] = [
  { id: 'act_01', type: 'offer', title: 'Offer received from Stripe', description: 'Staff Software Engineer · $240k base + equity', timestamp: '1d ago' },
  { id: 'act_02', type: 'interview', title: 'Interview scheduled with Vercel', description: 'Technical interview on Aug 23 at 10:00 AM PT', timestamp: '2d ago' },
  { id: 'act_03', type: 'deadline', title: 'Deadline approaching', description: 'Figma UX Researcher application due Aug 25', timestamp: '3d ago' },
  { id: 'act_04', type: 'application', title: 'Application submitted', description: 'Notion Product Manager, Growth', timestamp: '4d ago' },
  { id: 'act_05', type: 'job', title: '12 new jobs matched your profile', description: 'Including roles at Linear, Vercel, and Anthropic', timestamp: '5d ago' },
  { id: 'act_06', type: 'interview', title: 'Phone screen booked with Linear', description: 'Recruiter call on Aug 22 at 2:00 PM PT', timestamp: '6d ago' },
];

export const profile = {
  name: 'Avery Chen',
  title: 'Senior Product Designer',
  location: 'San Francisco, CA',
  skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research', 'React', 'TypeScript', 'SwiftUI'],
  experience: 6,
  targetSalary: 170000,
  preferredWorkMode: ['remote', 'hybrid'] as WorkMode[],
};

export const stageLabels: Record<ApplicationStage, string> = {
  saved: 'Saved',
  applied: 'Applied',
  'phone-screen': 'Phone Screen',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

export const stageOrder: ApplicationStage[] = ['saved', 'applied', 'phone-screen', 'interview', 'offer', 'rejected'];

export const stageColors: Record<ApplicationStage, { bg: string; text: string; border: string; dot: string; bar: string }> = {
  saved: { bg: 'bg-muted/40', text: 'text-muted-foreground', border: 'border-border', dot: 'bg-muted-foreground', bar: 'bg-muted-foreground' },
  applied: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20', dot: 'bg-primary', bar: 'bg-primary' },
  'phone-screen': { bg: 'bg-accent/10', text: 'text-accent', border: 'border-accent/20', dot: 'bg-accent', bar: 'bg-accent' },
  interview: { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20', dot: 'bg-warning', bar: 'bg-warning' },
  offer: { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20', dot: 'bg-success', bar: 'bg-success' },
  rejected: { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20', dot: 'bg-destructive', bar: 'bg-destructive' },
};

export function getJobById(id: string): Job | undefined {
  return jobs.find((j) => j.id === id);
}

export function getApplicationByJobId(jobId: string): Application | undefined {
  return applications.find((a) => a.jobId === jobId);
}

export const dashboardStats = {
  totalApplications: 8,
  activeApplications: 6,
  interviews: 2,
  offers: 1,
  savedJobs: 1,
  responseRate: 43,
  avgMatchScore: 81,
};
