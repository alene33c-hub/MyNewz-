import { GoogleGenAI, GenerateContentResponse, FunctionDeclaration } from "@google/genai";
import { GeminiApiCallConfig, Blob, LiveServerMessage, Modality } from "../types";
import { BILLING_DOCS_URL } from "../constants";

// Helper function to initialize GoogleGenAI.
// This is called right before an API call to ensure the latest API key is used.
const getGenAI = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export async function generateContent(
  config: GeminiApiCallConfig,
): Promise<GenerateContentResponse> {
  try {
    const ai = getGenAI();
    const response = await ai.models.generateContent(config);
    return response;
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
}

export async function generateContentStream(
  config: GeminiApiCallConfig,
): Promise<AsyncIterable<GenerateContentResponse>> {
  try {
    const ai = getGenAI();
    const response = await ai.models.generateContentStream(config);
    return response;
  } catch (error) {
    console.error("Error generating content stream:", error);
    throw error;
  }
}

interface VeoGenerateVideosConfig {
  prompt?: string;
  image?: {
    imageBytes: string; // base64 encoded string
    mimeType: string;
  };
  lastFrame?: {
    imageBytes: string; // base64 encoded string
    mimeType: string;
  };
  video?: {
    uri: string;
    aspectRatio?: string;
  };
  config: {
    numberOfVideos: 1;
    resolution: '720p' | '1080p';
    aspectRatio: '16:9' | '9:16';
  };
  model: string;
}

export async function generateVideos(veoConfig: VeoGenerateVideosConfig): Promise<string | null> {
  const model = veoConfig.model;

  try {
    // API key is assumed to be ready and valid, no UI selection or checks here.
    const ai = getGenAI(); // Re-initialize to ensure latest API key
    let operation = await ai.models.generateVideos(veoConfig);

    let loadingMessage = "Starting video generation...";
    if (veoConfig.image && veoConfig.prompt) {
      loadingMessage = "Animating image and generating video...";
    } else if (veoConfig.image) {
      loadingMessage = "Generating video from image...";
    } else if (veoConfig.prompt) {
      loadingMessage = "Generating video from prompt...";
    }

    // You would typically show this message in the UI
    console.log(loadingMessage);

    // Poll for operation completion
    while (!operation.done) {
      // Simulate UI update or loading state
      console.log(`Video generation in progress... (status: ${operation.metadata?.state})`);
      await new Promise((resolve) => setTimeout(resolve, 5000)); // Poll every 5 seconds
      try {
        operation = await ai.operations.getVideosOperation({ operation: operation });
      } catch (pollError: any) {
        // If an error occurs during polling, it might indicate an issue with the operation itself
        // or a transient network problem. For now, we assume unlocked API key means
        // no "Requested entity was not found." due to key issues.
        console.error("Video generation polling error:", pollError);
        throw pollError; // Re-throw any other errors
      }
    }

    if (operation.response?.generatedVideos?.[0]?.video?.uri) {
      const downloadLink = operation.response.generatedVideos[0].video.uri;
      // Append API key for direct download as it's required by the API
      return `${downloadLink}&key=${process.env.API_KEY}`;
    } else {
      console.error("Video generation failed or no video URI returned.");
      return null;
    }
  } catch (error) {
    console.error("Error generating video:", error);
    throw error;
  }
}


interface LiveConnectCallbacks {
  onopen: () => void;
  onmessage: (message: LiveServerMessage) => void;
  onerror: (e: Event) => void;
  onclose: (e: Event) => void;
}

interface LiveConnectConfig {
  model: string;
  callbacks: LiveConnectCallbacks;
  config: {
    responseModalities: [Modality.AUDIO];
    speechConfig?: {
      voiceConfig?: { prebuiltVoiceConfig: { voiceName: string } };
      multiSpeakerVoiceConfig?: {
        speakerVoiceConfigs: Array<{
          speaker: string;
          voiceConfig: { prebuiltVoiceConfig: { voiceName: string } };
        }>;
      };
    };
    systemInstruction?: string;
    inputAudioTranscription?: {};
    outputAudioTranscription?: {};
    tools?: Array<{ functionDeclarations: FunctionDeclaration[] } | { googleSearch: {} } | { googleMaps: {} }>;
  };
}

interface LiveSession {
  sendRealtimeInput: (input: { media: Blob }) => Promise<void>;
  sendToolResponse: (toolResponse: { functionResponses: { id: string; name: string; response: { result: string } } }) => Promise<void>;
  close: () => Promise<void>;
}

export async function connectToLiveSession(
  config: LiveConnectConfig,
): Promise<LiveSession> {
  try {
    const ai = getGenAI();
    const sessionPromise = ai.live.connect(config);
    return sessionPromise;
  } catch (error) {
    console.error("Error connecting to Live session:", error);
    throw error;
  }
}