export const PROFILE = {
  name: 'Trishita Acharjee',
  title: 'Creative Developer & 3D Web Explorer',
  tagline: 'Welcome to my dreamy floating universe.',
};

export const TANI_DIALOGUES = {
  welcome: {
    id: 'welcome',
    speaker: 'Tani',
    text: "Hey, stranger! Welcome to my little universe! I'm Tani, your guide to Trishita Acharjee's world.",
    audio: ['/audio/tani-welcome.mp3', '/audio/tani-welcome.wav'],
  },
};

// Recruiter quick-jump destinations (Phase 1 points the camera around Welcome Island)
export const NAV_SECTIONS = [
  {
    id: 'about',
    label: 'About',
    hint: 'Meet Trishita & Tani',
    cameraPos: [0, 3.4, 9.8],
    targetPos: [0, 1.5, 0],
    status: 'Welcome Island',
  },
  {
    id: 'skills',
    label: 'Skills',
    hint: 'Tech & creative stack',
    cameraPos: [7.8, 3.6, 5.2],
    targetPos: [0, 1.6, 0],
    status: 'Island arriving in Phase 2',
  },
  {
    id: 'projects',
    label: 'Projects',
    hint: 'Featured interactive work',
    cameraPos: [-7.8, 3.8, 5.5],
    targetPos: [0, 1.6, 0],
    status: 'Island arriving in Phase 2',
  },
  {
    id: 'education',
    label: 'Education',
    hint: 'Academic milestones',
    cameraPos: [6.2, 4.6, -6.4],
    targetPos: [0, 1.8, 0],
    status: 'Island arriving in Phase 2',
  },
  {
    id: 'career',
    label: 'Career',
    hint: 'Experience & journey',
    cameraPos: [-6.4, 4.5, -6.0],
    targetPos: [0, 1.8, 0],
    status: 'Island arriving in Phase 2',
  },
  {
    id: 'contact',
    label: 'Contact',
    hint: 'Say hello through the portal',
    cameraPos: [0.6, 2.8, 6.2],
    targetPos: [0, 2.0, -1.6],
    status: 'Central Portal',
  },
];

export const AMBIENT_AUDIO_SOURCES = [
  '/audio/ambient-loop.mp3',
  '/audio/ambient-loop.wav',
];
