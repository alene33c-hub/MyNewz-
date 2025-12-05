import { FunctionDeclaration, GoogleGenAI } from "@google/genai";

export interface User {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
}

export interface Anchor {
  id: string;
  name: string;
  voice: string; // e.g., 'Kore', 'Puck', 'Zephyr'
  avatarUrl: string; // URL to the anchor's 3D model/image
  role: 'anchor' | 'weather' | 'field';
}

export interface Segment {
  id: string;
  title: string;
  script: string;
  mediaUrl?: string; // URL for image or video thumbnail
  duration: number; // in seconds
  anchorId?: string; // ID of the assigned anchor
  videoUrl?: string; // URL for the generated segment video
}

export interface StationLogo {
  id: string;
  prompt: string;
  imageUrl: string;
  color?: string; // e.g., hex code
}

export interface StudioBackground {
  id: string;
  name: string; // e.g., 'City News', 'Tech Hub'
  imageUrl: string;
}

export interface OpeningVideoConfig {
  id: string;
  titleCardText: string;
  announcerVoice: string;
  musicGenre: string;
  videoUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  lastEdited: Date;
  segments: Segment[];
  anchors: Anchor[];
  openingVideoUrl?: string;
  autosaveData?: string; // JSON string of current project state
  stationLogo?: StationLogo;
  studioBackground?: StudioBackground;
  openingVideoConfig?: OpeningVideoConfig;
}

export interface GeminiApiCallConfig {
  model: string;
  contents: string | { parts: Array<any> };
  tools?: Array<{ functionDeclarations: FunctionDeclaration[] } | { googleSearch: {} } | { googleMaps: {} }>;
  toolConfig?: {
    retrievalConfig?: {
      latLng?: {
        latitude: number;
        longitude: number;
      };
    };
  };
  config?: {
    systemInstruction?: string;
    topK?: number;
    topP?: number;
    temperature?: number;
    responseMimeType?: string;
    responseSchema?: any;
    seed?: number;
    maxOutputTokens?: number;
    thinkingConfig?: { thinkingBudget: number };
    imageConfig?: {
      aspectRatio?: string;
      imageSize?: string; // "1K", "2K", "4K"
    };
    speechConfig?: {
      voiceConfig?: {
        prebuiltVoiceConfig: { voiceName: string };
      };
      multiSpeakerVoiceConfig?: {
        speakerVoiceConfigs: Array<{
          speaker: string;
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: string };
          };
        }>;
      };
    };
    responseModalities?: ('AUDIO' | 'TEXT')[];
  };
}

// For Live API
export type Blob = GoogleGenAI.Blob;
export type LiveServerMessage = GoogleGenAI.LiveServerMessage;
export enum Modality {
  AUDIO = 'AUDIO',
  TEXT = 'TEXT',
  VIDEO = 'VIDEO',
  IMAGE = 'IMAGE',
}

export interface MediaInput {
  data: string; // base64 encoded string or raw string
  mimeType: string; // IANA standard MIME type
}

export enum ActivePanel {
  Project = 'Project',
  Anchors = 'Anchors',
  Segments = 'Segments',
  LiveChat = 'LiveChat',
  ImageGen = 'ImageGen',
  VideoGen = 'VideoGen',
  ImageEdit = 'ImageEdit',
  ImageAnalyze = 'ImageAnalyze',
  AudioTranscribe = 'AudioTranscribe',
  MapsSearch = 'MapsSearch',
  Admin = 'Admin',
  HelpGuide = 'HelpGuide',
  StationBranding = 'StationBranding', // Added new panel for Station Branding
}