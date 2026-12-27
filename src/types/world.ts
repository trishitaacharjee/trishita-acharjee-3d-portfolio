export type Vec3 = [number, number, number];

export type AppPhase = 'loading' | 'welcome' | 'entered';

export type GraphicsQuality = 'high' | 'low';

export type IslandId =
  | 'welcome'
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'career'
  | 'contact';

export type TaniAnimationState =
  | 'idle'
  | 'blink'
  | 'wave'
  | 'happy'
  | 'curiousTilt'
  | 'thinking'
  | 'excitedSpin'
  | 'speaking'
  | 'following'
  | 'sleeping'
  | 'react';

export type VoiceSlot =
  | 'welcome'
  | 'intro'
  | 'intro2'
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'experience'
  | 'contact'
  | 'reactionHappy';

export interface IslandMeta {
  id: IslandId;
  label: string;
  subtitle: string;
  center: Vec3;
  radius: number;
  accentColor: string;
  cameraPos: Vec3;
  cameraTarget: Vec3;
  taniSpot: Vec3;
}

export interface DialogueLine {
  id: string;
  speaker: string;
  text: string;
  voiceSlot: VoiceSlot;
  animation: TaniAnimationState;
}

export interface PromptChip {
  id: string;
  label: string;
  dialogueId: string;
  targetIsland?: IslandId;
  openPanel?: Exclude<IslandId, 'welcome'>;
}

export interface SkillNode {
  id: string;
  name: string;
  category: 'Languages' | 'AI / ML' | 'Web & 3D' | 'Cloud & Tools';
  levelLabel: string;
  note: string;
  color: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  problemStatement: string;
  technologies: string[];
  contribution: string;
  visualNote: string;
  githubUrl: string;
  liveUrl: string;
  accentColor: string;
  isPlaceholder?: boolean;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  focus: string;
  highlights: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  accentColor: string;
}

export interface ContactProfile {
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  resumeUrl: string;
  formEndpoint: string; // Optional Web3Forms / Formspree free-tier endpoint (no secret keys!)
}

export interface ModalSelection {
  type: 'about' | 'skills' | 'projects' | 'education' | 'career' | 'contact' | 'project-detail';
  projectId?: string;
}
