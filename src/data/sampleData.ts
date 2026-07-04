import { ResumeData } from '../types';

export const sampleResume: ResumeData = {
  id: 'sample-resume',
  name: 'Senior AI Engineer Template',
  updatedAt: new Date().toISOString(),
  personalInfo: {
    fullName: 'Alexander Wright',
    title: 'Senior AI & Full-Stack Architect',
    summary: 'Innovative Senior Software Engineer and AI Architect with over 8 years of experience designing, building, and deploying highly scalable machine learning models and robust full-stack applications. Proven track record of spearheading cross-functional teams to deliver enterprise-grade cloud systems, improving algorithmic efficiency by 40%, and driving technical strategy for high-traffic platforms.',
    objective: 'To leverage my expertise in large language models, reactive frontend interfaces, and distributed cloud microservices to design pioneering software systems that optimize user engagement and resolve complex architectural bottlenecks.',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300&h=300',
    email: 'alexander.wright@techdomain.com',
    phone: '+1 (555) 019-2834',
    address: 'San Francisco, CA 94105',
    website: 'https://alexwright.dev',
    portfolio: 'https://github.com/alexwright-architect',
    linkedin: 'linkedin.com/in/alexanderwright-ai',
    github: 'github.com/alexwright-architect',
    dateOfBirth: '1992-08-24',
    nationality: 'American',
    languages: [
      { language: 'English', proficiency: 'Native' },
      { language: 'Spanish', proficiency: 'Fluent' },
      { language: 'German', proficiency: 'Conversational' }
    ]
  },
  education: [
    {
      id: 'edu-1',
      school: 'Stanford University',
      degree: 'Master of Science',
      fieldOfStudy: 'Computer Science (Specialization in Artificial Intelligence)',
      startDate: '2014-09',
      endDate: '2016-06',
      grade: 'GPA: 3.92 / 4.0',
      description: 'Completed advanced coursework in Deep Learning, Natural Language Processing, and Distributed Systems. Conducted research on transformer-based sequence modeling under the Stanford NLP Group.',
      current: false
    },
    {
      id: 'edu-2',
      school: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Electrical Engineering & Computer Sciences',
      startDate: '2010-09',
      endDate: '2014-05',
      grade: 'GPA: 3.85 / 4.0 (Magna Cum Laude)',
      description: 'Honors program. Specialized in Software Engineering and Algorithms. Active member of Eta Kappa Nu (EECS Honor Society).',
      current: false
    }
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'Synthetix AI Systems',
      position: 'Lead AI Engineer',
      location: 'San Francisco, CA',
      startDate: '2021-08',
      endDate: '',
      description: 'Drive the engineering and infrastructure roadmap for Generative AI products serving over 5 million daily active users.',
      current: true,
      highlights: [
        'Designed and scaled a multi-agent orchestration backend that reduced LLM response latency by 35% using streaming architectures and Redis caching.',
        'Led a team of 6 engineers to build a customizable drag-and-drop conversational workspace using React, Tailwind CSS, and WebSockets.',
        'Spearheaded the migration of training pipelines to distributed GPU clusters, cutting model fine-tuning costs by $120,000 annually.',
        'Established rigid CI/CD testing for ML models, ensuring zero-downtime hot-swapping and 99.99% availability of inference endpoints.'
      ]
    },
    {
      id: 'exp-2',
      company: 'CloudFlow Technologies',
      position: 'Senior Full-Stack Developer',
      location: 'Seattle, WA (Remote)',
      startDate: '2018-06',
      endDate: '2021-07',
      description: 'Architected and implemented critical dashboard interfaces and scalable data-ingestion microservices in a high-throughput environment.',
      current: false,
      highlights: [
        'Overhauled the legacy enterprise dashboard using React 17 and Redux Toolkit, resulting in a 50% increase in client-side loading speed and 20% higher user retention.',
        'Built secure Node.js RESTful and GraphQL APIs that ingested over 200 million event telemetry data-points daily from IoT devices.',
        'Introduced end-to-end testing with Cypress and unit testing with Jest, achieving 90% codebase test coverage and lowering post-release bug reports by 40%.'
      ]
    }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'OmniStream Analytics Platform',
      description: 'A cloud-native, real-time telemetry visualizer featuring real-time stream graphs, custom SQL query editors, and automated anomaly alerting.',
      role: 'Chief Technical Creator',
      technologies: ['React', 'TypeScript', 'Node.js', 'D3.js', 'Apache Kafka', 'PostgreSQL'],
      url: 'https://github.com/alexwright-architect/omnistream',
      highlights: [
        'Utilized custom Canvas-rendering techniques to smoothly plot 50,000 live data-points per second without frame drops.',
        'Integrated a custom Web Worker-based parsing engine to offload complex mathematical filtering away from the main UI thread.'
      ]
    },
    {
      id: 'proj-2',
      name: 'LLM-Grounding Engine',
      description: 'An open-source semantic search library connecting Vector databases to LLMs for highly context-aware grounding with zero hallucination.',
      role: 'Lead Architect & Contributor',
      technologies: ['Python', 'FastAPI', 'Pinecone', 'Gemini API', 'Docker'],
      url: 'https://github.com/alexwright-architect/llm-grounding',
      highlights: [
        'Developed a proprietary semantic chunking algorithm that improved retrieval recall by 18% compared to standard sentence splitting.',
        'Gained over 2,400 GitHub stars and was featured in the official Google Developer blog for technical excellence.'
      ]
    }
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'Programming Languages',
      items: ['TypeScript', 'JavaScript', 'Python', 'Go', 'SQL', 'HTML5/CSS3', 'C++']
    },
    {
      id: 'sk-2',
      category: 'Frameworks & Frontend',
      items: ['React.js', 'Next.js', 'Tailwind CSS', 'Vite', 'Express.js', 'FastAPI', 'D3.js']
    },
    {
      id: 'sk-3',
      category: 'Databases & Vector Search',
      items: ['PostgreSQL', 'MongoDB', 'Redis', 'Pinecone', 'ChromaDB', 'Elasticsearch']
    },
    {
      id: 'sk-4',
      category: 'Cloud & Infrastructure',
      items: ['AWS (S3, EC2, ECS, Lambda)', 'Google Cloud Platform (GCP)', 'Docker', 'Kubernetes', 'CI/CD Pipelines']
    },
    {
      id: 'sk-5',
      category: 'AI / Machine Learning',
      items: ['Generative AI', 'Large Language Models (LLMs)', 'RAG Pipelines', 'Prompt Engineering', 'TensorFlow', 'PyTorch']
    },
    {
      id: 'sk-6',
      category: 'Developer Tools',
      items: ['Git', 'VS Code', 'Webpack', 'Esbuild', 'Postman', 'Cypress', 'Jest']
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Google Cloud Professional Cloud Architect',
      issuer: 'Google Cloud Platform',
      date: '2023-04',
      url: 'https://credential.gcp/pca-883921',
      description: 'Validated advanced skills in cloud architecture, migration strategy, security compliance, and reliable cloud-native system design.'
    },
    {
      id: 'cert-2',
      name: 'AWS Certified Solutions Architect – Professional',
      issuer: 'Amazon Web Services',
      date: '2022-11',
      url: 'https://aws.amazon.com/credentials/sa-prof-932',
      description: 'Demonstrated mastery in deploying dynamically scalable, fault-tolerant, high-performance web backends and databases on AWS.'
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'Winner of Global GenAI Hackathon 2024',
      date: '2024-03',
      description: 'Awarded 1st place out of 450 global teams for designing "EduFlow AI", a tool mapping school curricula to real-time interactive voice courses.'
    },
    {
      id: 'ach-2',
      title: 'Top Contributor Award (Open Source Foundation)',
      date: '2023-09',
      description: 'Recognized for contributing core vector similarity modules to leading open-source database libraries.'
    }
  ],
  publications: [
    {
      id: 'pub-1',
      title: 'Efficient Multi-Agent Context Aggregation using Prompt Caching',
      publisher: 'IEEE International Conference on Artificial Intelligence (ICAI)',
      date: '2023-07',
      url: 'https://arxiv.org/abs/2307.99823',
      description: 'Co-authored research on optimizing prompt length for multiple concurrent LLM calls. Reduced cost overhead by 28%.'
    }
  ],
  patents: [
    {
      id: 'pat-1',
      title: 'Dynamic Real-time Stream Rendering System',
      office: 'United States Patent and Trademark Office (USPTO)',
      number: 'US11849201B2',
      date: '2023-12',
      url: 'https://patents.google.com/patent/US11849201B2',
      description: 'Invented an efficient memory-mapped frame buffering system for React client canvas rendering of high-frequency transactional feeds.'
    }
  ],
  internships: [
    {
      id: 'int-1',
      company: 'Intel Corporation',
      role: 'Firmware Engineering Intern',
      location: 'Hillsboro, OR',
      startDate: '2013-06',
      endDate: '2013-09',
      description: 'Worked in the system bios team, implementing low-level performance diagnostics tools in C.',
      current: false,
      highlights: [
        'Wrote diagnostic scripts that expedited automated system validation cycles by 15 hours per week.',
        'Optimized system memory allocation logs, reducing buffer overflow bugs on diagnostic pipelines.'
      ]
    }
  ],
  trainings: [
    {
      id: 'trn-1',
      title: 'Deep Learning Specialization (5-Course Series)',
      institution: 'DeepLearning.AI / Coursera',
      date: '2018-03',
      description: 'Mastered neural network foundations, hyperparameter tuning, structuring machine learning projects, CNNs, and sequence models (RNN, LSTM).'
    }
  ],
  awards: [
    {
      id: 'aw-1',
      title: 'Synthetix Technical Excellence Award',
      issuer: 'Synthetix AI CEO & Executive Board',
      date: '2024-01',
      description: 'Presented for outstanding dedication and architectural leadership in scaling our enterprise multi-modal LLM platform.'
    }
  ],
  references: [
    {
      id: 'ref-1',
      name: 'Dr. Sarah Jenkins',
      title: 'VP of Engineering',
      company: 'Synthetix AI Systems',
      email: 's.jenkins@synthetix.ai',
      phone: '+1 (555) 304-2900',
      relation: 'Current manager / supervisor'
    },
    {
      id: 'ref-2',
      name: 'David Larsson',
      title: 'Principal Architect',
      company: 'CloudFlow Technologies',
      email: 'd.larsson@cloudflow.tech',
      phone: '+1 (555) 893-1022',
      relation: 'Former technical team lead'
    }
  ],
  customSections: [
    {
      id: 'cst-1',
      title: 'Volunteer Work & Leadership',
      items: [
        {
          id: 'cst-item-1',
          title: 'Lead Instructor',
          subtitle: 'CoderDojo San Francisco',
          date: '2019 - Present',
          description: 'Volunteer teaching Python, Scratch, and HTML/CSS fundamentals to children aged 7-17 every alternate Saturday.'
        }
      ]
    }
  ],
  volunteer: [
    {
      id: 'vol-1',
      organization: 'CoderDojo San Francisco',
      role: 'Lead Instructor',
      startDate: '2019-01',
      endDate: '',
      current: true,
      description: 'Volunteer teaching Python, Scratch, and HTML/CSS fundamentals to children aged 7-17 every alternate Saturday.',
      highlights: [
        'Organized coding curriculum for 30+ students per session.',
        'Mentored 5 high-school students to become junior co-instructors.'
      ]
    }
  ],
  research: [
    {
      id: 'res-1',
      title: 'Adaptive Neural Representation for Volumetric Rendering',
      institution: 'Stanford Vision & Learning Lab',
      role: 'Graduate Research Assistant',
      location: 'Stanford, CA',
      startDate: '2015-01',
      endDate: '2016-06',
      current: false,
      description: 'Conducted pioneer research on coordinate-based neural representations to compress volumetric graphics while maximizing perceptual fidelity.',
      highlights: [
        'Developed a novel loss function that reduced blur on high-frequency visual details by 30%.',
        'Co-authored a peer-reviewed research paper detailing efficiency improvements in distributed neural caches.'
      ]
    }
  ],
  layoutSettings: {
    themeColor: '#0f172a', // Slate-900 / dark charcoal
    textColor: '#1e293b',
    fontFamily: 'Inter',
    fontSize: 'base',
    lineSpacing: 'normal',
    margin: 'normal',
    sectionOrder: [
      'summary',
      'experience',
      'education',
      'projects',
      'research',
      'skills',
      'certifications',
      'achievements',
      'publications',
      'patents',
      'internships',
      'trainings',
      'awards',
      'volunteer',
      'references',
      'customSections'
    ],
    showPhoto: true
  }
};
