import type { DialogueLine, PromptChip, VoiceSlot } from '../types/world';

/**
 * Modular voice line paths inside /public/audio/.
 * Place your recorded .mp3 or .wav files in /public/audio/ using these names.
 */
export const VOICE_ASSET_MAP: Record<VoiceSlot, string[]> = {
  welcome: ['/audio/welcome.mp3', '/audio/welcome.wav'],
  intro: ['/audio/intro.mp3', '/audio/intro.wav'],
  intro2: ['/audio/intro-2.mp3', '/audio/intro-2.wav'],
  about: ['/audio/about.mp3', '/audio/about.wav'],
  skills: ['/audio/skills.mp3', '/audio/skills.wav'],
  projects: ['/audio/projects.mp3', '/audio/projects.wav'],
  education: ['/audio/education.mp3', '/audio/education.wav'],
  experience: ['/audio/experience.mp3', '/audio/experience.wav'],
  contact: ['/audio/contact.mp3', '/audio/contact.wav'],
  reactionHappy: ['/audio/reaction-happy.mp3', '/audio/reaction-happy.wav'],
};

export const BGM_SOURCES = ['/audio/ambient-bgm.mp3', '/audio/ambient-bgm.wav'];
export const WIND_SOURCES = ['/audio/ambient-wind.mp3', '/audio/ambient-wind.wav'];

/**
 * Opening 3-part welcome dialogue sequence.
 */
export const OPENING_SEQUENCE: DialogueLine[] = [
  {
    id: 'open-1',
    speaker: 'Tani',
    text: "Hey, stranger! Welcome to my little universe! I'm Tani, and I'll be your little guide today!",
    voiceSlot: 'welcome',
    animation: 'wave',
  },
  {
    id: 'open-2',
    speaker: 'Tani',
    text: "Oh! I almost forgot. There's someone I'd love you to meet. Her name is Trishita Acharjee!",
    voiceSlot: 'intro',
    animation: 'happy',
  },
  {
    id: 'open-3',
    speaker: 'Tani',
    text: "She's a technology enthusiast who loves exploring, learning, and building interesting things. Come on! Let me show you her world.",
    voiceSlot: 'intro2',
    animation: 'excitedSpin',
  },
];

/**
 * Reusable interactive conversations triggered by prompt chips or islands.
 */
export const DIALOGUE_LIBRARY: Record<string, DialogueLine> = {
  about: {
    id: 'about',
    speaker: 'Tani',
    text: "Let's float over to About Me Island! You can discover Trishita's background, interests, and aspirations there.",
    voiceSlot: 'about',
    animation: 'curiousTilt',
  },
  projects: {
    id: 'projects',
    speaker: 'Tani',
    text: "Ooh, Projects Island is glowing bright! Check out Zero-Shot Medical Image Segmentation, AutoZeroMedSeg, and Cloud CostSense.",
    voiceSlot: 'projects',
    animation: 'excitedSpin',
  },
  skills: {
    id: 'skills',
    speaker: 'Tani',
    text: "Welcome to Skills Island! Click any floating crystal orb to inspect the tools and technologies Trishita works with.",
    voiceSlot: 'skills',
    animation: 'thinking',
  },
  education: {
    id: 'education',
    speaker: 'Tani',
    text: "Here's Education Island — where Trishita's B.Tech and M.Tech milestones shine among the floating tomes.",
    voiceSlot: 'education',
    animation: 'happy',
  },
  experience: {
    id: 'experience',
    speaker: 'Tani',
    text: "Let's visit Career Island to explore her journey and internships at Caze Labs and Majestic Computational Solution.",
    voiceSlot: 'experience',
    animation: 'wave',
  },
  contact: {
    id: 'contact',
    speaker: 'Tani',
    text: "Ready to say hello? Contact Island has links, resume access, and a safe message portal straight to Trishita!",
    voiceSlot: 'contact',
    animation: 'happy',
  },
  taniClick: {
    id: 'tani-click',
    speaker: 'Tani',
    text: "Hehe, hi again! Pick a glowing island or tap one of the prompts below and I'll lead the way!",
    voiceSlot: 'reactionHappy',
    animation: 'excitedSpin',
  },
};

export const PROMPT_CHIPS: PromptChip[] = [
  {
    id: 'chip-about',
    label: 'Tell me about Trishita',
    dialogueId: 'about',
    targetIsland: 'about',
    openPanel: 'about',
  },
  {
    id: 'chip-projects',
    label: 'Show me her projects',
    dialogueId: 'projects',
    targetIsland: 'projects',
    openPanel: 'projects',
  },
  {
    id: 'chip-skills',
    label: 'What are her technical skills?',
    dialogueId: 'skills',
    targetIsland: 'skills',
    openPanel: 'skills',
  },
  {
    id: 'chip-education',
    label: 'Tell me about her education',
    dialogueId: 'education',
    targetIsland: 'education',
    openPanel: 'education',
  },
  {
    id: 'chip-career',
    label: 'Show me her experience',
    dialogueId: 'experience',
    targetIsland: 'career',
    openPanel: 'career',
  },
  {
    id: 'chip-contact',
    label: 'How can I contact her?',
    dialogueId: 'contact',
    targetIsland: 'contact',
    openPanel: 'contact',
  },
];
