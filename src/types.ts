export interface Character {
  id: string;
  name: string;
  avatar: string; // Base64 or local image URL
  personality: string; // e.g., "Hài hước", "Nghiêm túc", "Nhiệt huyết", "Lịch lãm"
  gender: 'Male' | 'Female';
  visualStyle: string; // e.g., "3D Disney Style", "Cyberpunk", "Anime", "Realistic"
  voiceType: string; // TTS voice name
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  destination: 'Reel' | 'Tiktok' | 'Youtube';
  description: string;
  schedulerActive: boolean;
  schedulerTime: string; // e.g., "08:00"
  schedulerDays: string[]; // e.g., ["T2", "T4", "T6"]
  characterId: string; // ID of the character for this project
  createdAt: string;
}

export interface Scene {
  id: string;
  projectId: string;
  sceneNumber: number;
  timestampStart: string; // e.g., "00:00"
  timestampEnd: string; // e.g., "00:05"
  duration: number; // in seconds
  cameraAngle: string; // e.g., "Close-up", "Wide Shot", "Over-the-shoulder"
  visualDescription: string; // Detailed prompt for image generation
  dialogue: string; // Script voiceover / dialogue
  transition: string; // e.g., "Fade In", "Pan Left", "Zoom In"
  characterId?: string; // Speaking character id (optional)
  status: 'draft' | 'approved';
  imageUrl?: string; // Generated image URL
  videoUrl?: string; // Generated 10s video URL
}

export interface VideoScript {
  id: string;
  projectId: string;
  topic: string;
  scenes: Scene[];
  createdAt: string;
  finalVideoUrl?: string; // Merged video URL
}

export interface AppSettings {
  geminiApiKey: string;
  isMockMode: boolean;
  defaultVoice: string;
  gcpProjectId?: string;
  gcpAccessToken?: string;
  imageModel?: string;
  textModel?: string;
  videoModel?: string;
  googleLinked?: boolean;
  googleEmail?: string;
  googleName?: string;
  googleAvatar?: string;
}

