import type {
  ContactProfile,
  EducationItem,
  ExperienceItem,
  IslandId,
  IslandMeta,
  ProjectItem,
  SkillNode,
} from '../types/world';

/**
 * Editable portfolio content for Trishita Acharjee.
 * NOTE: Unknown qualifications, metrics, URLs, dates, and details are clearly
 * marked as editable placeholders — update them with verified info before publishing.
 */
export const PROFILE = {
  name: 'Trishita Acharjee',
  title: 'Technology Enthusiast · Developer · Explorer',
  shortBio:
    "She's a technology enthusiast who loves exploring, learning, and building interesting things across software engineering, AI/ML, and interactive web experiences.",
  tagline: 'Welcome to my dreamy floating universe.',
  aboutSummary:
    '[Editable placeholder — add your personal story, core motivations, and what excites you most about building technology.]',
  interests: [
    'Medical Image Analysis & AI Research',
    'Cloud & Cost-Aware Systems',
    'Interactive 3D Web Experiences',
    'Creative Problem Solving',
  ],
  personalityTraits: [
    'Curious Learner',
    'Thoughtful Builder',
    'Detail-Oriented Explorer',
    'Collaborative Teammate',
  ],
  aspirations:
    '[Editable placeholder — describe the roles, impact, or technical directions you are excited to pursue next.]',
};

export const ISLANDS: Record<IslandId, IslandMeta> = {
  welcome: {
    id: 'welcome',
    label: 'Welcome',
    subtitle: 'Heart of the universe',
    center: [0, 0, 0],
    radius: 5.5,
    accentColor: '#7be4ff',
    cameraPos: [0.6, 3.6, 9.8],
    cameraTarget: [0.2, 1.4, 0.2],
    taniSpot: [1.55, 1.45, 1.65],
  },
  about: {
    id: 'about',
    label: 'About Me',
    subtitle: 'Story & passions',
    center: [-14.5, 0.7, -8.5],
    radius: 4.3,
    accentColor: '#d7a6ff',
    cameraPos: [-11.5, 4.1, -1.6],
    cameraTarget: [-14.5, 1.6, -8.5],
    taniSpot: [-12.7, 2.0, -7.2],
  },
  skills: {
    id: 'skills',
    label: 'Skills',
    subtitle: 'Interactive tech orbs',
    center: [14.5, 0.8, -8.5],
    radius: 4.4,
    accentColor: '#8be8ff',
    cameraPos: [11.5, 4.2, -1.4],
    cameraTarget: [14.5, 2.2, -8.5],
    taniSpot: [12.7, 2.1, -7.1],
  },
  projects: {
    id: 'projects',
    label: 'Projects',
    subtitle: 'Featured builds',
    center: [0, 1.35, -19.8],
    radius: 5.4,
    accentColor: '#ffaae0',
    cameraPos: [0, 5.1, -10.8],
    cameraTarget: [0, 2.6, -19.8],
    taniSpot: [2.2, 2.75, -17.3],
  },
  education: {
    id: 'education',
    label: 'Education',
    subtitle: 'B.Tech & M.Tech',
    center: [-15.2, 1.1, 8.2],
    radius: 4.2,
    accentColor: '#ffe39a',
    cameraPos: [-11.0, 4.5, 14.4],
    cameraTarget: [-15.2, 2.1, 8.2],
    taniSpot: [-13.4, 2.4, 7.0],
  },
  career: {
    id: 'career',
    label: 'Career',
    subtitle: 'Internships & journey',
    center: [15.2, 1.0, 8.2],
    radius: 4.3,
    accentColor: '#9cf5d8',
    cameraPos: [11.2, 4.4, 14.5],
    cameraTarget: [15.2, 2.0, 8.2],
    taniSpot: [13.4, 2.3, 7.0],
  },
  contact: {
    id: 'contact',
    label: 'Contact',
    subtitle: 'Send a message',
    center: [0, -0.35, 15.8],
    radius: 4.3,
    accentColor: '#c3c8ff',
    cameraPos: [0, 3.3, 23.6],
    cameraTarget: [0, 1.0, 15.8],
    taniSpot: [1.75, 1.1, 14.1],
  },
};

export const ISLAND_LIST: IslandMeta[] = [
  ISLANDS.welcome,
  ISLANDS.about,
  ISLANDS.skills,
  ISLANDS.projects,
  ISLANDS.education,
  ISLANDS.career,
  ISLANDS.contact,
];

export const BRIDGES: Array<{ from: IslandId; to: IslandId; color: string }> = [
  { from: 'welcome', to: 'about', color: '#dcb8ff' },
  { from: 'welcome', to: 'skills', color: '#9ee8ff' },
  { from: 'welcome', to: 'projects', color: '#ffb8e4' },
  { from: 'welcome', to: 'education', color: '#ffe8a8' },
  { from: 'welcome', to: 'career', color: '#a8f2d8' },
  { from: 'welcome', to: 'contact', color: '#c4cbff' },
];

export const SKILLS: SkillNode[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'Languages',
    levelLabel: '[Editable Level]',
    note: 'Used across ML workflows, automation, and backend experiments.',
    color: '#7cc7ff',
  },
  {
    id: 'ts',
    name: 'TypeScript / JS',
    category: 'Languages',
    levelLabel: '[Editable Level]',
    note: 'Building modular, responsive web interfaces and interactive apps.',
    color: '#a79dff',
  },
  {
    id: 'ai-ml',
    name: 'Medical AI & Segmentation',
    category: 'AI / ML',
    levelLabel: '[Editable Level]',
    note: 'Exploring zero-shot segmentation and evidence-based arbitration concepts.',
    color: '#ff9fd8',
  },
  {
    id: 'react',
    name: 'React & Three.js',
    category: 'Web & 3D',
    levelLabel: '[Editable Level]',
    note: 'Creating interactive 3D worlds with React Three Fiber and Drei.',
    color: '#88f0e4',
  },
  {
    id: 'cloud',
    name: 'Cloud & Cost Optimization',
    category: 'Cloud & Tools',
    levelLabel: '[Editable Level]',
    note: 'Building cost-aware tooling and cloud infrastructure workflows.',
    color: '#ffd98e',
  },
  {
    id: 'git',
    name: 'Git & Tooling',
    category: 'Cloud & Tools',
    levelLabel: '[Editable Level]',
    note: 'Version control, CI workflows, and collaborative engineering.',
    color: '#c7b8ff',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'zero-shot-med-seg',
    title: 'Zero-Shot Medical Image Segmentation',
    tagline: 'Segmenting medical imagery with zero-shot adaptation',
    description:
      '[Editable placeholder — summarize your approach, target imaging modalities, and core workflow.]',
    problemStatement:
      '[Editable placeholder — describe the annotation scarcity and clinical generalization challenge addressed.]',
    technologies: ['Python', 'Deep Learning', 'Computer Vision', '[Add Libraries]'],
    contribution:
      '[Editable placeholder — detail your specific research, modeling, evaluation, and engineering contributions.]',
    visualNote: '[Add project screenshot or visual demo in public/images/]',
    githubUrl: '',
    liveUrl: '',
    accentColor: '#98e4ff',
  },
  {
    id: 'autozeromedseg',
    title: 'AutoZeroMedSeg / Evidence-Based Arbitration Framework',
    tagline: 'Evidence-driven arbitration for automated zero-shot segmentation',
    description:
      '[Editable placeholder — describe how the arbitration framework evaluates, compares, or selects candidate segmentations.]',
    problemStatement:
      '[Editable placeholder — describe the reliability/consistency problem in automated zero-shot medical segmentation.]',
    technologies: ['Python', 'Segmentation Pipelines', 'Evaluation Frameworks', '[Add Tools]'],
    contribution:
      '[Editable placeholder — highlight your architecture design, arbitration logic, and experimentation work.]',
    visualNote: '[Add architecture diagram or demo preview]',
    githubUrl: '',
    liveUrl: '',
    accentColor: '#dca9ff',
  },
  {
    id: 'cloud-costsense',
    title: 'Cloud CostSense',
    tagline: 'Visibility and cost-awareness for cloud workloads',
    description:
      '[Editable placeholder — summarize how Cloud CostSense tracks, analyzes, or surfaces cloud cost insights.]',
    problemStatement:
      '[Editable placeholder — explain the cloud spend visibility or optimization problem solved.]',
    technologies: ['Cloud Services', '[Add Frontend Stack]', '[Add Backend Stack]'],
    contribution:
      '[Editable placeholder — detail the modules, dashboards, analytics, or integrations you built.]',
    visualNote: '[Add dashboard screenshot or walkthrough link]',
    githubUrl: '',
    liveUrl: '',
    accentColor: '#9bf5d7',
  },
  {
    id: 'additional-project',
    title: 'Additional Software Engineering Project',
    tagline: 'Editable slot for another project highlight',
    description:
      '[Editable placeholder — replace this slot with another software development, web, or systems project.]',
    problemStatement: '[Editable placeholder — state the problem this project tackles.]',
    technologies: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
    contribution: '[Editable placeholder — describe your role and key deliverables.]',
    visualNote: '[Optional visual preview]',
    githubUrl: '',
    liveUrl: '',
    accentColor: '#ffc0e4',
    isPlaceholder: true,
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'mtech',
    degree: 'M.Tech',
    institution: '[Editable — University / Institute Name]',
    period: '[Start Year – End Year]',
    focus: '[Editable — Specialization / Research Area]',
    highlights: [
      '[Add thesis or capstone focus]',
      '[Add relevant coursework or lab work]',
    ],
  },
  {
    id: 'btech',
    degree: 'B.Tech',
    institution: '[Editable — University / Institute Name]',
    period: '[Start Year – End Year]',
    focus: '[Editable — Branch / Discipline]',
    highlights: [
      '[Add core technical foundations]',
      '[Add notable undergraduate project or activity]',
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'caze-labs',
    organization: 'Caze Labs',
    role: '[Editable — Internship / Role Title]',
    period: '[Start Date – End Date]',
    location: '[Editable — Location / Remote]',
    summary:
      '[Editable placeholder — describe your team, domain, and main focus during your time at Caze Labs.]',
    highlights: [
      '[Add key project, feature, or engineering contribution]',
      '[Add tools, frameworks, or workflows used]',
    ],
    accentColor: '#9af5d8',
  },
  {
    id: 'majestic',
    organization: 'Majestic Computational Solution',
    role: '[Editable — Internship / Role Title]',
    period: '[Start Date – End Date]',
    location: '[Editable — Location / Remote]',
    summary:
      '[Editable placeholder — describe your responsibilities and learning highlights at Majestic Computational Solution.]',
    highlights: [
      '[Add key deliverable or technical contribution]',
      '[Add technologies or collaborative practices]',
    ],
    accentColor: '#b9c9ff',
  },
];

export const CONTACT: ContactProfile = {
  email: 'trishita.placeholder@example.com', // Replace with your real email
  linkedinUrl: '', // e.g., https://www.linkedin.com/in/your-handle
  githubUrl: 'https://github.com/trishitaacharjee',
  resumeUrl: '', // e.g., /resume/Trishita_Acharjee_Resume.pdf
  formEndpoint: '', // Optional free Web3Forms / Formspree endpoint URL (never put secret keys in client code)
};
