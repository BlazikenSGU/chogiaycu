import type {
  PortfolioProject,
} from '../types/portfolio.types';

export const PROJECTS: PortfolioProject[] = [
  {
    id: 's3work-system',
    name: 'S3Work System Business Management',
    imageUrl: '/portfolio/projects/s3work.webp',
    category: 'Enterprise ERP & Multi-tenant SaaS',

    description:
      'An enterprise management platform supporting ERP, CRM, HRMS, and multi-tenant business operations.',

    technologies: [
      'Python',
      'Frappe Framework',
      'ERPNext',
      'React.js',
      'Vue.js',
      'Nginx',
      'Kubernetes',
      'Elasticsearch',
    ],

    detail: {
      role: 'Full Stack Developer / Development Team Lead',

      organization: 'S3work Technology',

      projectType: 'professional',

      overview:
        'An enterprise management platform built on the Frappe and ERPNext ecosystem, designed to centralize business operations and support multiple organizations within a SaaS environment.',

      features: [
        'Enterprise Resource Planning (ERP)',
        'Customer Relationship Management (CRM)',
        'Human Resource Management (HRMS)',
        'Inventory Management',
        'Purchasing and Sales Management',
        'Multi-tenant Business Management',
        'Role-based Access Control (RBAC)',
      ],

      responsibilities: [
        'Contributed to full-stack development and development team leadership.',
        'Developed and customized enterprise modules using Frappe and ERPNext.',
        'Implemented tenant-level data isolation.',
        'Developed and optimized RESTful APIs.',
        'Optimized database queries and application performance.',
      ],

      challenges: [
        {
          title: 'Multi-tenant Data Isolation',

          problem:
            'Multiple organizations require independent access to business data within a shared SaaS platform.',

          solution:
            'Implemented tenant-level data isolation and contributed to role-based access control.',
        },

        {
          title: 'Database and API Performance',

          problem:
            'Database queries and API responses required performance improvements.',

          solution:
            'Optimized database queries and API processing.',

          result:
            'Reduced response time from 4,000ms to 200ms in the optimized operation.',
        },
      ],

      metrics: [
        {
          label: 'Response Time Reduction',
          value: '95%',
          description: 'From 4,000ms to 200ms.',
        },
        {
          label: 'Response Time Speedup',
          value: '20×',
          description: 'For the optimized operation.',
        },
      ],

      achievements: [
        'Implemented tenant-level data isolation.',
        'Improved database and API response performance.',
        'Contributed to enterprise module development and team leadership.',
      ],
    },
  },

  {
    id: 's3-onsuite',
    name: 'S3 Onsuite',
    imageUrl: '/portfolio/projects/s3-onsuite.webp',
    category: 'Enterprise Business Management',

    description:
      'An enterprise management platform integrating HRM, payroll, accounting, POS, and omnichannel communication.',

    technologies: [
      'PHP',
      'Laravel',
      'Python',
      'FastAPI',
      'Flask',
      'Elasticsearch',
      'Node.js',
      'React.js',
      'RESTful APIs',
    ],

    detail: {
      role: 'Backend Development',

      organization: 'S3work Technology',

      projectType: 'professional',

      overview:
        'An enterprise business management platform developed for a US-based client, integrating multiple business functions and independent backend services.',

      features: [
        'Human Resource Management',
        'Payroll Management',
        'Accounting Management',
        'Point of Sale (POS)',
        'Omnichannel Communication',
        'Data Synchronization',
        'Search Integration',
      ],

      responsibilities: [
        'Developed and maintained backend business modules.',
        'Developed independent Python services using FastAPI and Flask.',
        'Implemented RESTful APIs for system integration.',
        'Integrated Elasticsearch into the application.',
        'Developed automated data synchronization workflows.',
      ],

      challenges: [
        {
          title: 'Cross-system Data Synchronization',

          problem:
            'Independent services and business modules require consistent data exchange.',

          solution:
            'Developed automated data synchronization workflows and RESTful API integrations.',
        },

        {
          title: 'Search Integration',

          problem:
            'The application required search capabilities across business data.',

          solution:
            'Integrated Elasticsearch into backend services.',
        },
      ],

      achievements: [
        'Delivered backend business modules and independent Python services.',
        'Implemented automated data synchronization workflows.',
        'Contributed to cross-system integration.',
      ],
    },
  },

  {
    id: 'blazik-app',
    name: 'Blazik App',
    imageUrl: '/portfolio/projects/blazik-app.webp',
    category: 'Modular Business Management Platform',

    description:
      'A modular software platform integrating independent business applications into a centralized administration system.',

    technologies: [
      'PHP',
      'Laravel 12',
      'MySQL',
      'Blade',
      'Tailwind CSS',
      'Alpine.js',
      'Composer',
      'GitHub Actions',
    ],

    demoUrl: 'https://blazikensgu.id.vn',

    detail: {
      role: 'Full Stack Developer',

      projectType: 'personal',

      overview:
        'A personal project currently in development, focused on building reusable business modules that can be integrated into a centralized administration platform.',

      features: [
        'Modular Business Applications',
        'Centralized Administration',
        'Centralized Authentication',
        'Role-based Access Control',
        'Reusable Administrative Interfaces',
        'Composer-based Module Integration',
        'Automated Deployment Workflows',
      ],

      responsibilities: [
        'Designed the modular application architecture.',
        'Developed reusable Laravel modules and administrative interfaces.',
        'Organized business modules using Composer packages.',
        'Implemented centralized authentication and RBAC.',
        'Configured automated deployment workflows.',
      ],

      challenges: [
        {
          title: 'Modular Software Architecture',

          problem:
            'Independent business modules need to be integrated without creating unnecessary dependencies.',

          solution:
            'Adopted a package-based Laravel architecture using Composer to organize reusable modules.',
        },

        {
          title: 'Reusable Administration System',

          problem:
            'Multiple business modules require common administrative functionality.',

          solution:
            'Developed reusable administrative interfaces and centralized authentication.',
        },
      ],
    },
  },

  {
    id: '72market',
    name: '72Market',
    imageUrl: '/portfolio/projects/72market.webp',
    category: 'E-commerce Platform',

    description:
      'A football footwear e-commerce platform featuring product catalog management, authentication, and media management.',

    technologies: [
      'React',
      'TypeScript',
      'NestJS',
      'PostgreSQL',
      'Prisma',
      'Tailwind CSS',
      'ImageKit',
      'Resend',
    ],

    demoUrl: '/',

    detail: {
      role: 'Full Stack Developer',

      projectType: 'personal',

      overview:
        'An e-commerce platform focused on football footwear, designed with a modular backend and a feature-based frontend architecture. The project also serves as a foundation for developing reusable software modules.',

      features: [
        'Product Catalog',
        'Product Management',
        'Brand and Category Management',
        'User Authentication',
        'Email Verification',
        'Password Recovery',
        'Image Management',
        'Administration Dashboard',
      ],

      responsibilities: [
        'Designed the frontend and backend application architecture.',
        'Developed RESTful APIs using NestJS.',
        'Designed database models using PostgreSQL and Prisma ORM.',
        'Implemented JWT authentication and refresh token management.',
        'Integrated Resend for transactional emails.',
        'Integrated ImageKit for product image management.',
        'Developed reusable React components and feature-based modules.',
      ],

      challenges: [
        {
          title: 'Authentication and Session Management',

          problem:
            'The application requires secure authentication and persistent user sessions.',

          solution:
            'Implemented JWT authentication, refresh sessions, email verification, and password recovery workflows.',
        },

        {
          title: 'Media Lifecycle Management',

          problem:
            'Product images require consistent management between application data and external media storage.',

          solution:
            'Integrated ImageKit and implemented image cleanup workflows.',
        },

        {
          title: 'Reusable Software Modules',

          problem:
            'Business modules need to remain maintainable and adaptable for future commercialization.',

          solution:
            'Organized the application using feature-based frontend architecture and modular NestJS services.',
        },
      ],
    },
  },
];