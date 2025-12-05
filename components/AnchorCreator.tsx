import React, { useState, useCallback } from 'react';
import { Project, Anchor } from '../types';
import { GEMINI_TTS_MODEL } from '../constants';
import { generateContent } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';

interface AnchorCreatorProps {
  project: Project;
  onUpdateProject: (project: Project) => void;
}

// Pre-built voices for Gemini TTS
const PREBUILT_VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

export const AnchorCreator: React.FC<AnchorCreatorProps> = ({ project, onUpdateProject }) => {
  const [newAnchorName, setNewAnchorName] = useState('');
  const [newAnchorVoice, setNewAnchorVoice] = useState(PREBUILT_VOICES[0]);
  const [newAnchorAvatar, setNewAnchorAvatar] = useState('https://picsum.photos/200/200'); // Placeholder
  const [newAnchorRole, setNewAnchorRole] = useState<'anchor' | 'weather' | 'field'>('anchor');
  const [selectedAnchorId, setSelectedAnchorId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [error, setError] = useState('');

  const handleAddAnchor = useCallback(() => {
    if (!newAnchorName.trim()) {
      setError("Anchor name cannot be empty.");
      return;
    }
    const newAnchor: Anchor = {
      id: `anchor-${Date.now()}`,
      name: newAnchorName,
      voice: newAnchorVoice,
      avatarUrl: newAnchorAvatar,
      role: newAnchorRole,
    };
    onUpdateProject({ ...project, anchors: [...project.anchors, newAnchor] });
    setNewAnchorName('');
    setNewAnchorAvatar('https://picsum.photos/200/200');
    setError('');
  }, [newAnchorName, newAnchorVoice, newAnchorAvatar, newAnchorRole, onUpdateProject, project]);

  const handleUpdateAnchor = useCallback((anchor: Anchor) => {
    onUpdateProject({
      ...project,
      anchors: project.anchors.map((a) => (a.id === anchor.id ? anchor : a)),
    });
  }, [project, onUpdateProject]);

  const handleDeleteAnchor = useCallback((id: string) => {
    onUpdateProject({
      ...project,
      anchors: project.anchors.filter((a) => a.id !== id),
    });
  }, [project, onUpdateProject]);

  const handleTestVoice = useCallback(async (voiceName: string) => {
    setLoadingAudio(true);
    setError('');
    setIsSpeaking(true);
    try {
      const response = await generateContent({
        model: GEMINI_TTS_MODEL,
        // Fix: contents should be an object with a 'parts' array, not an array of objects.
        contents: { parts: [{ text: `Hello, I am ${voiceName}, your new anchor!` }] },
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName },
            },
          },
        },
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (audioBase64) {
        // Fix: Use window.AudioContext directly, not webkitAudioContext.
        const audioContext = new (window.AudioContext)({ sampleRate: 24000 });
        const source = audioContext.createBufferSource();
        const outputNode = audioContext.createGain();

        // Decode base64 to ArrayBuffer
        const binaryString = atob(audioBase64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        // Gemini TTS returns raw PCM. We need to manually convert it to AudioBuffer.
        // Assuming 1 channel, 24000Hz, 16-bit PCM for prebuilt voices.
        const dataInt16 = new Int16Array(bytes.buffer);
        const frameCount = dataInt16.length; // 1 channel
        const audioBuffer = audioContext.createBuffer(1, frameCount, 24000);
        const channelData = audioBuffer.getChannelData(0);
        for (let i = 0; i < frameCount; i++) {
          channelData[i] = dataInt16[i] / 32768.0; // Normalize to [-1, 1]
        }

        source.buffer = audioBuffer;
        source.connect(outputNode);
        outputNode.connect(audioContext.destination);
        source.start();

        source.onended = () => {
          setIsSpeaking(false);
          setLoadingAudio(false);
        };
      } else {
        setError('No audio data received.');
        setIsSpeaking(false);
        setLoadingAudio(false);
      }
    } catch (e: any) {
      setError(`Failed to generate audio: ${e.message}`);
      setIsSpeaking(false);
      setLoadingAudio(false);
    }
  }, []);

  const selectedAnchor = selectedAnchorId ? project.anchors.find(a => a.id === selectedAnchorId) : null;

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-teal-400 mb-6">
        Create & Manage Anchors
      </h2>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
            &times;
          </button>
        </div>
      )}

      {/* Anchor Creation Form */}
      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="newAnchorName" className="block text-sm font-medium text-gray-300 mb-1">Anchor Name</label>
          <input
            type="text"
            id="newAnchorName"
            value={newAnchorName}
            onChange={(e) => setNewAnchorName(e.target.value)}
            placeholder="e.g., Jane Doe"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="newAnchorVoice" className="block text-sm font-medium text-gray-300 mb-1">Voice</label>
          <div className="flex items-center space-x-2">
            <select
              id="newAnchorVoice"
              value={newAnchorVoice}
              onChange={(e) => setNewAnchorVoice(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
            >
              {PREBUILT_VOICES.map((voice) => (
                <option key={voice} value={voice}>
                  {voice}
                </option>
              ))}
            </select>
            <button
              onClick={() => handleTestVoice(newAnchorVoice)}
              className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-md transition-transform transform hover:scale-105 disabled:opacity-50"
              disabled={isSpeaking || loadingAudio}
              title="Test Voice"
            >
              {loadingAudio ? <LoadingSpinner /> : (isSpeaking ? '🗣️' : '🔊')}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="newAnchorAvatar" className="block text-sm font-medium text-gray-300 mb-1">Avatar Image URL (Placeholder)</label>
          <input
            type="text"
            id="newAnchorAvatar"
            value={newAnchorAvatar}
            onChange={(e) => setNewAnchorAvatar(e.target.value)}
            placeholder="https://picsum.photos/200/200"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="newAnchorRole" className="block text-sm font-medium text-gray-300 mb-1">Role</label>
          <select
            id="newAnchorRole"
            value={newAnchorRole}
            onChange={(e) => setNewAnchorRole(e.target.value as 'anchor' | 'weather' | 'field')}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="anchor">Anchor</option>
            <option value="weather">Weather Reporter</option>
            <option value="field">Field Reporter</option>
          </select>
        </div>
        <div className="md:col-span-2 text-center">
          <button
            onClick={handleAddAnchor}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 disabled:opacity-50"
            disabled={loadingAudio}
          >
            Add New Anchor
          </button>
        </div>
      </div>

      {/* Existing Anchors List */}
      <div className="flex-1 mt-8 overflow-y-auto pr-2">
        <h3 className="text-2xl font-semibold text-gray-200 mb-4">Your Anchors</h3>
        {project.anchors.length === 0 ? (
          <p className="text-gray-400 italic">No anchors created yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {project.anchors.map((anchor) => (
              <div
                key={anchor.id}
                className={`bg-gray-700 p-5 rounded-lg shadow-md border ${selectedAnchorId === anchor.id ? 'border-blue-500' : 'border-gray-600'} flex flex-col items-center text-center relative`}
              >
                <img
                  src={anchor.avatarUrl}
                  alt={anchor.name}
                  className="w-24 h-24 rounded-full object-cover mb-4 ring-2 ring-blue-500"
                />
                <h4 className="font-bold text-xl text-white mb-1">{anchor.name}</h4>
                <p className="text-sm text-gray-300">Voice: {anchor.voice}</p>
                <p className="text-xs text-gray-400">Role: {anchor.role}</p>
                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={() => setSelectedAnchorId(anchor.id)}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110"
                    title="Edit Anchor"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDeleteAnchor(anchor.id)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110"
                    title="Delete Anchor"
                  >
                    🗑️
                  </button>
                  <button
                    onClick={() => handleTestVoice(anchor.voice)}
                    className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110 disabled:opacity-50"
                    disabled={isSpeaking || loadingAudio}
                    title="Test Voice"
                  >
                    {loadingAudio ? <LoadingSpinner /> : (isSpeaking ? '🗣️' : '🔊')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Anchor Edit Modal/Form (simplified: inline edit form) */}
      {selectedAnchor && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-blue-500 w-full max-w-md">
            <h3 className="text-2xl font-bold text-blue-300 mb-4">Edit Anchor: {selectedAnchor.name}</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="editAnchorName" className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                <input
                  type="text"
                  id="editAnchorName"
                  value={selectedAnchor.name}
                  onChange={(e) => handleUpdateAnchor({ ...selectedAnchor, name: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="editAnchorVoice" className="block text-sm font-medium text-gray-300 mb-1">Voice</label>
                <select
                  id="editAnchorVoice"
                  value={selectedAnchor.voice}
                  onChange={(e) => handleUpdateAnchor({ ...selectedAnchor, voice: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                >
                  {PREBUILT_VOICES.map((voice) => (
                    <option key={voice} value={voice}>
                      {voice}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="editAnchorAvatar" className="block text-sm font-medium text-gray-300 mb-1">Avatar URL</label>
                <input
                  type="text"
                  id="editAnchorAvatar"
                  value={selectedAnchor.avatarUrl}
                  onChange={(e) => handleUpdateAnchor({ ...selectedAnchor, avatarUrl: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="editAnchorRole" className="block text-sm font-medium text-gray-300 mb-1">Role</label>
                <select
                  id="editAnchorRole"
                  value={selectedAnchor.role}
                  onChange={(e) => handleUpdateAnchor({ ...selectedAnchor, role: e.target.value as 'anchor' | 'weather' | 'field' })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="anchor">Anchor</option>
                  <option value="weather">Weather Reporter</option>
                  <option value="field">Field Reporter</option>
                </select>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setSelectedAnchorId(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};