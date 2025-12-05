import React, { useState, useCallback, useEffect } from 'react';
import { Project, StationLogo, StudioBackground, OpeningVideoConfig } from '../types';
import { GEMINI_PRO_IMAGE_MODEL, VEO_FAST_GENERATE_MODEL, GEMINI_TTS_MODEL, STUDIO_BACKGROUNDS, OPENING_MUSIC_GENRES } from '../constants';
import { generateContent, generateVideos } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { decodeAudioData, decode } from '../services/audioUtils';

interface StationBrandingProps {
  project: Project;
  onUpdateProject: (project: Project) => void;
}

// Pre-built voices for Gemini TTS
const PREBUILT_VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

export const StationBranding: React.FC<StationBrandingProps> = ({ project, onUpdateProject }) => {
  // Logo State
  const [logoConcept, setLogoConcept] = useState(project.stationLogo?.prompt || '');
  const [logoColor, setLogoColor] = useState(project.stationLogo?.color || '#FF00FF');
  const [generatedLogoUrl, setGeneratedLogoUrl] = useState(project.stationLogo?.imageUrl || null);
  const [logoLoading, setLogoLoading] = useState(false);
  const [logoError, setLogoError] = useState('');

  // Background State
  const [selectedBackgroundId, setSelectedBackgroundId] = useState(project.studioBackground?.id || STUDIO_BACKGROUNDS[0].id);

  // Opening Video State
  const [titleCardText, setTitleCardText] = useState(project.openingVideoConfig?.titleCardText || '');
  const [announcerVoice, setAnnouncerVoice] = useState(project.openingVideoConfig?.announcerVoice || PREBUILT_VOICES[0]);
  const [openingMusic, setOpeningMusic] = useState(project.openingVideoConfig?.musicGenre || OPENING_MUSIC_GENRES[0]);
  const [generatedOpeningVideoUrl, setGeneratedOpeningVideoUrl] = useState(project.openingVideoConfig?.videoUrl || null);
  const [openingVideoLoading, setOpeningVideoLoading] = useState(false);
  const [openingVideoError, setOpeningVideoError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState('');

  // Sync initial state from project
  useEffect(() => {
    if (project.stationLogo) {
      setLogoConcept(project.stationLogo.prompt);
      setLogoColor(project.stationLogo.color || '#FF00FF');
      setGeneratedLogoUrl(project.stationLogo.imageUrl);
    }
    if (project.studioBackground) {
      setSelectedBackgroundId(project.studioBackground.id);
    }
    if (project.openingVideoConfig) {
      setTitleCardText(project.openingVideoConfig.titleCardText);
      setAnnouncerVoice(project.openingVideoConfig.announcerVoice);
      setOpeningMusic(project.openingVideoConfig.musicGenre);
      setGeneratedOpeningVideoUrl(project.openingVideoConfig.videoUrl);
    }
  }, [project]);

  const handleGenerateLogo = useCallback(async () => {
    if (!logoConcept.trim()) {
      setLogoError('Please enter a concept for your logo.');
      return;
    }
    setLogoLoading(true);
    setGeneratedLogoUrl(null);
    setLogoError('');

    try {
      const prompt = `Design a news station logo based on the concept: "${logoConcept}". Incorporate the color ${logoColor}. Provide a simple, modern design suitable for a digital news studio.`;
      const response = await generateContent({
        model: GEMINI_PRO_IMAGE_MODEL,
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: { aspectRatio: '1:1', imageSize: '1K' },
        },
      });

      const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      if (imagePart?.inlineData) {
        setGeneratedLogoUrl(`data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`);
        alert('Logo generated successfully!');
      } else {
        setLogoError('Logo generation failed or returned no image.');
      }
    } catch (e: any) {
      console.error("Error generating logo:", e);
      setLogoError(`Failed to generate logo: ${e.message}`);
    } finally {
      setLogoLoading(false);
    }
  }, [logoConcept, logoColor]);

  const handleTestAnnouncerVoice = useCallback(async (voiceName: string) => {
    setTtsLoading(true);
    setTtsError('');
    setIsSpeaking(true);
    try {
      const response = await generateContent({
        model: GEMINI_TTS_MODEL,
        contents: { parts: [{ text: `Hello, this is your news announcer for My Newz!` }] },
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } },
          },
        },
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioBase64) {
        const audioContext = new (window.AudioContext)({ sampleRate: 24000 });
        const source = audioContext.createBufferSource();
        const outputNode = audioContext.createGain();

        const binaryString = atob(audioBase64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const dataInt16 = new Int16Array(bytes.buffer);
        const frameCount = dataInt16.length;
        const audioBuffer = audioContext.createBuffer(1, frameCount, 24000);
        const channelData = audioBuffer.getChannelData(0);
        for (let i = 0; i < frameCount; i++) {
          channelData[i] = dataInt16[i] / 32768.0;
        }

        source.buffer = audioBuffer;
        source.connect(outputNode);
        outputNode.connect(audioContext.destination);
        source.start();

        source.onended = () => {
          setIsSpeaking(false);
          setTtsLoading(false);
        };
      } else {
        setTtsError('No audio data received.');
        setIsSpeaking(false);
        setTtsLoading(false);
      }
    } catch (e: any) {
      setTtsError(`Failed to generate audio: ${e.message}`);
      setIsSpeaking(false);
      setTtsLoading(false);
    }
  }, []);

  const handleGenerateOpeningVideo = useCallback(async () => {
    if (!titleCardText.trim()) {
      setOpeningVideoError('Please enter text for the title card.');
      return;
    }
    setOpeningVideoLoading(true);
    setGeneratedOpeningVideoUrl(null);
    setOpeningVideoError('');

    try {
      const prompt = `Generate a dynamic news opening video. The title card should display "${titleCardText}". Use an announcer with a ${announcerVoice} voice. The background music should be ${openingMusic} in mood. Include camera pans and transitions suitable for a modern news broadcast.`;

      const videoDownloadUrl = await generateVideos({
        model: VEO_FAST_GENERATE_MODEL,
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9', // Default landscape for opening
        },
      });

      if (videoDownloadUrl) {
        setGeneratedOpeningVideoUrl(videoDownloadUrl);
        alert('Opening video generated successfully!');
      } else {
        setOpeningVideoError('Opening video generation failed.');
      }
    } catch (e: any) {
      console.error("Error generating opening video:", e);
      setOpeningVideoError(`Failed to generate opening video: ${e.message}`);
    } finally {
      setOpeningVideoLoading(false);
    }
  }, [titleCardText, announcerVoice, openingMusic]);

  const handleSaveBrandingToProject = useCallback(() => {
    const newStationLogo: StationLogo | undefined = generatedLogoUrl
      ? { id: `logo-${Date.now()}`, prompt: logoConcept, imageUrl: generatedLogoUrl, color: logoColor }
      : undefined;

    const newStudioBackground: StudioBackground | undefined = STUDIO_BACKGROUNDS.find(bg => bg.id === selectedBackgroundId);

    const newOpeningVideoConfig: OpeningVideoConfig | undefined = generatedOpeningVideoUrl
      ? {
          id: `opening-${Date.now()}`,
          titleCardText: titleCardText,
          announcerVoice: announcerVoice,
          musicGenre: openingMusic,
          videoUrl: generatedOpeningVideoUrl,
        }
      : undefined;

    onUpdateProject({
      ...project,
      stationLogo: newStationLogo,
      studioBackground: newStudioBackground,
      openingVideoConfig: newOpeningVideoConfig,
    });
    alert('Station branding saved to project!');
  }, [project, onUpdateProject, generatedLogoUrl, logoConcept, logoColor, selectedBackgroundId, generatedOpeningVideoUrl, titleCardText, announcerVoice, openingMusic]);

  const selectedBackground = STUDIO_BACKGROUNDS.find(bg => bg.id === selectedBackgroundId);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-purple-700 h-full flex flex-col overflow-y-auto">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-400 mb-6">
        Station Branding & Opening Sequence
      </h2>

      {/* Station Logo */}
      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <h3 className="text-2xl font-semibold text-yellow-300 mb-4">Station Logo</h3>
        {logoError && (
          <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
            <span>{logoError}</span>
            <button onClick={() => setLogoError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
              &times;
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="logoConcept" className="block text-sm font-medium text-gray-300 mb-1">Logo Concept (AI Prompt)</label>
              <textarea
                id="logoConcept"
                value={logoConcept}
                onChange={(e) => setLogoConcept(e.target.value)}
                placeholder="e.g., A modern news logo with a globe and a bolt of lightning, representing global reach and breaking news."
                rows={3}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-yellow-500 focus:border-yellow-500 resize-y"
                disabled={logoLoading}
              ></textarea>
            </div>
            <div>
              <label htmlFor="logoColor" className="block text-sm font-medium text-gray-300 mb-1">Primary Color</label>
              <input
                type="color"
                id="logoColor"
                value={logoColor}
                onChange={(e) => setLogoColor(e.target.value)}
                className="w-full h-10 px-1 py-1 bg-gray-700 border border-gray-600 rounded-md"
                disabled={logoLoading}
              />
            </div>
            <button
              onClick={handleGenerateLogo}
              disabled={logoLoading || !logoConcept.trim()}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
            >
              {logoLoading ? <LoadingSpinner /> : 'Generate Logo with AI'}
            </button>
          </div>
          <div className="flex flex-col items-center justify-center bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px]">
            <h4 className="text-lg font-semibold text-gray-300 mb-2">Generated Logo Preview</h4>
            {logoLoading ? (
              <LoadingSpinner />
            ) : generatedLogoUrl ? (
              <>
                <img src={generatedLogoUrl} alt="Generated Logo" className="max-w-full h-auto max-h-48 object-contain rounded-md shadow-md" />
                <button
                  onClick={() => alert('Download simulated!')}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-4 rounded-lg"
                >
                  Download Logo
                </button>
              </>
            ) : (
              <p className="text-gray-500 italic text-center">Your generated logo will appear here.</p>
            )}
          </div>
        </div>
      </div>

      {/* Studio Background */}
      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <h3 className="text-2xl font-semibold text-green-300 mb-4">Studio Background</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STUDIO_BACKGROUNDS.map((bg) => (
            <div
              key={bg.id}
              className={`relative bg-gray-700 rounded-lg shadow-md overflow-hidden cursor-pointer transition-all duration-200
                ${selectedBackgroundId === bg.id ? 'border-2 border-green-500 ring-2 ring-green-400' : 'border border-gray-600 hover:border-green-400'}`}
              onClick={() => setSelectedBackgroundId(bg.id)}
            >
              <img src={bg.imageUrl} alt={bg.name} className="w-full h-32 object-cover" />
              <div className="p-3 text-center">
                <p className="font-semibold text-white text-lg">{bg.name}</p>
                {selectedBackgroundId === bg.id && (
                  <span className="absolute top-2 right-2 text-green-400 text-xl">✅</span>
                )}
              </div>
            </div>
          ))}
        </div>
        {selectedBackground && (
          <div className="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600 text-center">
            <h4 className="text-xl font-semibold text-gray-200 mb-2">Selected Background Preview</h4>
            <img src={selectedBackground.imageUrl} alt={selectedBackground.name} className="max-w-full h-auto max-h-64 object-contain mx-auto rounded-md shadow-md" />
            <p className="text-gray-400 mt-2">{selectedBackground.name}</p>
          </div>
        )}
      </div>

      {/* Opening Video Sequence */}
      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <h3 className="text-2xl font-semibold text-blue-300 mb-4">Opening Video Sequence</h3>
        {openingVideoError && (
          <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
            <span>{openingVideoError}</span>
            <button onClick={() => setOpeningVideoError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
              &times;
            </button>
          </div>
        )}
        {ttsError && (
          <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
            <span>{ttsError}</span>
            <button onClick={() => setTtsError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
              &times;
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="titleCardText" className="block text-sm font-medium text-gray-300 mb-1">Title Card Text</label>
              <input
                type="text"
                id="titleCardText"
                value={titleCardText}
                onChange={(e) => setTitleCardText(e.target.value)}
                placeholder="e.g., My Newz Live"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
                disabled={openingVideoLoading}
              />
            </div>
            <div>
              <label htmlFor="announcerVoice" className="block text-sm font-medium text-gray-300 mb-1">Announcer Voice</label>
              <div className="flex items-center space-x-2">
                <select
                  id="announcerVoice"
                  value={announcerVoice}
                  onChange={(e) => setAnnouncerVoice(e.target.value)}
                  className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                  disabled={openingVideoLoading || ttsLoading}
                >
                  {PREBUILT_VOICES.map((voice) => (
                    <option key={voice} value={voice}>
                      {voice}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleTestAnnouncerVoice(announcerVoice)}
                  className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-md transition-transform transform hover:scale-105 disabled:opacity-50"
                  disabled={isSpeaking || ttsLoading}
                  title="Test Voice"
                >
                  {ttsLoading ? <LoadingSpinner /> : (isSpeaking ? '🗣️' : '🔊')}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="openingMusic" className="block text-sm font-medium text-gray-300 mb-1">Opening Music Genre</label>
              <select
                id="openingMusic"
                value={openingMusic}
                onChange={(e) => setOpeningMusic(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                disabled={openingVideoLoading}
              >
                {OPENING_MUSIC_GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleGenerateOpeningVideo}
              disabled={openingVideoLoading || !titleCardText.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
            >
              {openingVideoLoading ? <LoadingSpinner /> : 'Generate Opening Video'}
            </button>
          </div>
          <div className="flex flex-col items-center justify-center bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px]">
            <h4 className="text-lg font-semibold text-gray-300 mb-2">Generated Video Preview</h4>
            {openingVideoLoading ? (
              <div className="flex flex-col items-center justify-center h-full">
                <LoadingSpinner />
                <p className="mt-2 text-gray-400 text-sm">Video generation can take a few minutes...</p>
              </div>
            ) : generatedOpeningVideoUrl ? (
              <video src={generatedOpeningVideoUrl} controls className="max-w-full h-auto max-h-48 object-contain rounded-md shadow-md bg-black"></video>
            ) : (
              <p className="text-gray-500 italic text-center">Your generated opening video will appear here.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 text-center">
        <button
          onClick={handleSaveBrandingToProject}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-75"
        >
          Save Branding to Project
        </button>
      </div>
    </div>
  );
};