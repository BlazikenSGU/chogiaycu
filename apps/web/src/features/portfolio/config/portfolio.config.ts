import type {
  PortfolioProfile,
  CareerItem,
  Education,
  Certification,
} from '../types/portfolio.types';

export { PROJECTS } from './projects.config';

export const PROFILE: PortfolioProfile = {
  fullName: 'Nguyen Nhat Truong',

  role: 'Full Stack Developer',

  avatarUrl: '/portfolio/avatar.webp',

  location: 'Ho Chi Minh City, Vietnam',

  experience: '3+ Years',

  email: 'truongnhat.nguyen.41@gmail.com',

  resumeUrl: '/portfolio/resume.pdf',

  resumeCoverUrl: '',

  biography: [
    'With over 3 years of experience in enterprise software development, my expertise spans Ecommerce, ERP, CRM, HRM, TMS, LMS, Internal Systems and SaaS platforms, with a strong focus on software architecture, system integration, and performance optimization.',
    'My professional goal is to take end-to-end ownership of software systems — from business analysis and architectural design to development, infrastructure, deployment, and operations — delivering scalable, reliable, and sustainable solutions that drive business value.'
  ],

  socials: [
    {
      type: 'github',
      label: 'GitHub',
      href: 'https://github.com/BlazikenSGU',
    },
    {
      type: 'email',
      label: 'Email',
      href: 'mailto:truongnhat.nguyen.41@gmail.com',
    },
    {
      type: 'website',
      label: 'Website',
      href: 'https://blazikensgu.id.vn',
    },
  ],
};

export const NAVIGATION = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Career', href: '#career' },
  { label: 'Education', href: '#education' },
  { label: 'Projects', href: '#projects' },
  { label: 'Ecosystem', href: '#ecosystem' },
  { label: 'Contact', href: '#contact' },
];

export const CAREER: CareerItem[] = [
  {
    id: 's3work',
    year: 'Mar 2024 - Sep 2026',
    title: 'Full Stack Developer',
    organization: 'S3work Technology',
    type: 'work',
    logoUrl: '/portfolio/companies/s3work.webp',
    description:
      'Developed enterprise applications using Python, Frappe, PHP, and Laravel. Customized ERPNext modules for ERP, CRM, HRMS, inventory, purchasing, and sales. Contributed to multi-tenant SaaS architecture, role-based access control, RESTful APIs, and CI/CD workflows.',
  },

  {
    id: 'namperfume',
    year: 'Jan 2023 - Feb 2024',
    title: 'Backend Developer',
    organization: 'Namperfume.net',
    type: 'work',
    logoUrl: '/portfolio/companies/namperfume.webp',
    description:
      'Developed and maintained internal business applications using PHP, Laravel, and CodeIgniter. Implemented HR management, attendance, payroll, accounting, procurement, sales, inventory, and promotional program features.',
  },

  {
    id: 'sapo',
    year: 'Feb 2022 - Aug 2022',
    title: 'Backend Developer Intern',
    organization: 'Sapo Technology JSC',
    type: 'work',
    logoUrl: '/portfolio/companies/sapo.webp',
    description:
      'Applied software development knowledge to build and deliver application modules based on client requirements.',
  },
];

export const EDUCATION: Education[] = [
  {
    id: 'saigon-university',
    degree: 'Engineer of Information Technology',
    school: 'Saigon University',
    imageUrl: '/portfolio/education/education.webp',
    period: 'Sep 2019 - Jun 2023',
    description:
      'Majored in Software Engineering, with a focus on software development and information technology.',
    highlights: [
      'Major: Software Engineering',
      'Degree: Engineer of Information Technology',
      'TOEIC Score: 590',
    ],
  },
];

export const CERTIFICATIONS: Certification[] = [];

export const RESUME_FACTS = [
  {
    title: 'Experience',
    description:
      '3+ years of professional software development experience.',
  },
  {
    title: 'Education',
    description:
      'Engineer of Information Technology, Saigon University.',
  },
  {
    title: 'Industries',
    description:
      'Enterprise Software, ERP, CRM, HRMS, SaaS and E-commerce.',
  },
  {
    title: 'Services',
    description:
      'Full Stack Development, RESTful APIs, System Integration and Modular Software Development.',
  },
];