export const GEMINI_FLASH_MODEL = 'gemini-2.5-flash';
export const GEMINI_PRO_MODEL = 'gemini-3-pro-preview';
export const GEMINI_FLASH_LITE_MODEL = 'gemini-flash-lite-latest';
export const GEMINI_FLASH_IMAGE_MODEL = 'gemini-2.5-flash-image';
export const GEMINI_PRO_IMAGE_MODEL = 'gemini-3-pro-image-preview';
export const GEMINI_NATIVE_AUDIO_MODEL = 'gemini-2.5-flash-native-audio-preview-09-2025';
export const GEMINI_TTS_MODEL = 'gemini-2.5-flash-preview-tts';
export const VEO_FAST_GENERATE_MODEL = 'veo-3.1-fast-generate-preview';
export const VEO_GENERATE_MODEL = 'veo-3.1-generate-preview';

export const ADMIN_USERNAME = 'Lenebeats1'; // Example username only
// IMPORTANT: This password is for frontend simulation ONLY.
// In a real application, backend authentication would securely validate credentials against a secrets manager.
export const ADMIN_PASSWORD_SIMULATION = 'Jibreel18'; 
export const SUPER_ADMIN_SECRET_REFERENCE = '<SECRETS_MANAGER_REFERENCE:mynewz/superadmin/credentials>'; // Placeholder for secrets manager

export const DEFAULT_ASPECT_RATIOS = ['1:1', '3:4', '4:3', '9:16', '16:9'];

export const STORAGE_WARNING_MESSAGE = `
  While we provide 'practically unlimited' storage, please be aware that costs may apply for very large storage
  consumption. Review our billing policies for more details. By proceeding, you accept these terms.
`;

export const BILLING_DOCS_URL = 'https://ai.google.dev/gemini-api/docs/billing';

export const STUDIO_BACKGROUNDS = [
  { id: 'city', name: 'City News', imageUrl: 'https://storage.googleapis.com/gweb-uniblog-publish-prod/images/Google_Search_news_image_1.width-1200.jpg' },
  { id: 'tech', name: 'Tech Hub', imageUrl: 'https://img.freepik.com/premium-photo/futuristic-empty-news-studio-background_928643-162.jpg' },
  { id: 'retro', name: 'Retro Broadcast', imageUrl: 'https://img.freepik.com/premium-photo/news-broadcast-set-retro-style-3d-render_748855-12048.jpg' },
];

export const OPENING_MUSIC_GENRES = [
  'Uplifting',
  'Dramatic',
  'Futuristic',
  'Corporate',
  'Energetic',
];
