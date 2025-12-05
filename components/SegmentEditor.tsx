import React, { useState, useCallback, useRef } from 'react';
import { Project, Segment } from '../types';
import { GEMINI_FLASH_IMAGE_MODEL, GEMINI_PRO_MODEL } from '../constants';
import { generateContent } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { blobToBase64 } from '../services/audioUtils';

interface SegmentEditorProps {
  project: Project;
  onUpdateProject: (project: Project) => void;
}

export const SegmentEditor: React.FC<SegmentEditorProps> = ({ project, onUpdateProject }) => {
  const [newSegmentTitle, setNewSegmentTitle] = useState('');
  const [newSegmentScript, setNewSegmentScript] = useState('');
  const [newSegmentMedia, setNewSegmentMedia] = useState<File | null>(null);
  const [newSegmentMediaUrl, setNewSegmentMediaUrl] = useState<string | null>(null);
  const [editingSegment, setEditingSegment] = useState<Segment | null>(null);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string | null>(null);
  const [isComedicMode, setIsComedicMode] = useState(false); // New state for comedic mode
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddSegment = useCallback(() => {
    if (!newSegmentTitle.trim() || !newSegmentScript.trim()) {
      setError("Segment title and script cannot be empty.");
      return;
    }
    const newSegment: Segment = {
      id: `segment-${Date.now()}`,
      title: newSegmentTitle,
      script: newSegmentScript,
      mediaUrl: newSegmentMediaUrl || undefined,
      duration: Math.ceil(newSegmentScript.length / 15), // Estimate 15 chars/sec speech
      anchorId: selectedAnchorId || undefined,
    };
    onUpdateProject({ ...project, segments: [...project.segments, newSegment] });
    setNewSegmentTitle('');
    setNewSegmentScript('');
    setNewSegmentMedia(null);
    setNewSegmentMediaUrl(null);
    setSelectedAnchorId(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [newSegmentTitle, newSegmentScript, newSegmentMediaUrl, selectedAnchorId, onUpdateProject, project]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setNewSegmentMedia(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewSegmentMediaUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setNewSegmentMedia(null);
      setNewSegmentMediaUrl(null);
    }
  }, []);

  const handleEditSegment = useCallback((segment: Segment) => {
    setEditingSegment(segment);
    setNewSegmentTitle(segment.title);
    setNewSegmentScript(segment.script);
    setNewSegmentMediaUrl(segment.mediaUrl || null);
    setSelectedAnchorId(segment.anchorId || null);
  }, []);

  const handleUpdateSegment = useCallback(() => {
    if (!editingSegment || !newSegmentTitle.trim() || !newSegmentScript.trim()) {
      setError("Segment title and script cannot be empty.");
      return;
    }
    const updatedSegment: Segment = {
      ...editingSegment,
      title: newSegmentTitle,
      script: newSegmentScript,
      mediaUrl: newSegmentMediaUrl || undefined,
      duration: Math.ceil(newSegmentScript.length / 15),
      anchorId: selectedAnchorId || undefined,
    };
    onUpdateProject({
      ...project,
      segments: project.segments.map((s) => (s.id === updatedSegment.id ? updatedSegment : s)),
    });
    setEditingSegment(null);
    setNewSegmentTitle('');
    setNewSegmentScript('');
    setNewSegmentMedia(null);
    setNewSegmentMediaUrl(null);
    setSelectedAnchorId(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [editingSegment, newSegmentTitle, newSegmentScript, newSegmentMediaUrl, selectedAnchorId, onUpdateProject, project]);

  const handleDeleteSegment = useCallback((id: string) => {
    onUpdateProject({
      ...project,
      segments: project.segments.filter((s) => s.id !== id),
    });
  }, [project, onUpdateProject]);

  const handleDuplicateSegment = useCallback((segmentToDuplicate: Segment) => {
    const newSegment: Segment = {
      ...segmentToDuplicate,
      id: `segment-${Date.now()}-copy`, // Generate a new unique ID
      title: `${segmentToDuplicate.title} (Copy)`,
      videoUrl: undefined, // Clear video URL for the copy
    };
    onUpdateProject({
      ...project,
      segments: [...project.segments, newSegment],
    });
    alert(`Segment "${newSegment.title}" duplicated!`);
  }, [project, onUpdateProject]);

  const handleTrimSegment = useCallback((segmentToTrim: Segment) => {
    const newDurationStr = prompt(`Enter new duration in seconds for "${segmentToTrim.title}" (current: ${segmentToTrim.duration}s):`);
    if (newDurationStr === null) return; // User cancelled

    const newDuration = parseInt(newDurationStr, 10);
    if (isNaN(newDuration) || newDuration <= 0) {
      setError('Please enter a valid positive number for duration.');
      return;
    }

    const updatedSegment: Segment = {
      ...segmentToTrim,
      duration: newDuration,
    };
    onUpdateProject({
      ...project,
      segments: project.segments.map((s) => (s.id === updatedSegment.id ? updatedSegment : s)),
    });
    alert(`Segment "${segmentToTrim.title}" trimmed to ${newDuration} seconds.`);
  }, [project, onUpdateProject]);


  const handleAnalyzeScript = useCallback(async () => {
    if (!newSegmentScript.trim()) {
      setError("Script is empty, nothing to analyze.");
      return;
    }
    setLoading(true);
    setError('');
    try {
      let systemInstruction = `You are an AI assistant specialized in news script analysis. Analyze the following script for tone, readability, and suggest improvements. Provide feedback concisely, optimized for social media trending formats, tone, length, and engagement structure. Ensure the content is SEO-friendly and platform-safe.`;
      if (isComedicMode) {
        systemInstruction += ` Apply Gen Z comedic language patterns when suggesting improvements, including slang, light sarcasm, trending phrasing, and relatable humor, while maintaining professionalism for a news context.`;
      }

      const prompt = `Analyze this news script: "${newSegmentScript}"`;

      const response = await generateContent({
        model: GEMINI_PRO_MODEL,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: isComedicMode ? 0.9 : 0.7, // Slightly higher temperature for comedic mode
        },
      });
      alert(`Script Analysis:\n\n${response.text}`);
    } catch (e: any) {
      setError(`Failed to analyze script: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [newSegmentScript, isComedicMode]); // Added isComedicMode to dependencies

  const handleEditImageWithAI = useCallback(async (currentMediaUrl: string | null) => {
    if (!currentMediaUrl) {
      setError("No image selected to edit.");
      return;
    }

    const promptText = prompt("Enter your prompt for image editing (e.g., 'Add a retro filter', 'Remove the person in the background'):");
    if (!promptText) return;

    setLoading(true);
    setError('');

    try {
      const mimeType = newSegmentMedia?.type || 'image/jpeg'; // Assume jpeg if not available

      // Convert data URL to base64 string
      const base64Data = currentMediaUrl.split(',')[1];

      const response = await generateContent({
        model: GEMINI_FLASH_IMAGE_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: promptText,
            },
          ],
        },
      });

      const editedImagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

      if (editedImagePart?.inlineData) {
        const newImageUrl = `data:${editedImagePart.inlineData.mimeType};base64,${editedImagePart.inlineData.data}`;
        if (editingSegment) {
          onUpdateProject({
            ...project,
            segments: project.segments.map((s) =>
              s.id === editingSegment.id ? { ...s, mediaUrl: newImageUrl } : s
            ),
          });
          setNewSegmentMediaUrl(newImageUrl); // Update local state for the form
        } else {
          setNewSegmentMediaUrl(newImageUrl);
        }
        alert("Image successfully edited by AI!");
      } else {
        setError('AI image editing failed or returned no image. Ensure your prompt is descriptive.');
      }
    } catch (e: any) {
      setError(`Failed to edit image with AI: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [editingSegment, newSegmentMedia, onUpdateProject, project]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400 mb-6">
        {editingSegment ? 'Edit Segment' : 'Create New Segment'}
      </h2>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
            &times;
          </button>
        </div>
      )}

      {/* Segment Form */}
      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="segmentTitle" className="block text-sm font-medium text-gray-300 mb-1">Segment Title</label>
          <input
            type="text"
            id="segmentTitle"
            value={newSegmentTitle}
            onChange={(e) => setNewSegmentTitle(e.target.value)}
            placeholder="e.g., Breaking News: Mars Colony Update"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="assignAnchor" className="block text-sm font-medium text-gray-300 mb-1">Assign Anchor</label>
          <select
            id="assignAnchor"
            value={selectedAnchorId || ''}
            onChange={(e) => setSelectedAnchorId(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Unassigned</option>
            {project.anchors.map((anchor) => (
              <option key={anchor.id} value={anchor.id}>
                {anchor.name} ({anchor.role})
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="segmentScript" className="block text-sm font-medium text-gray-300 mb-1">Segment Script</label>
          <textarea
            id="segmentScript"
            value={newSegmentScript}
            onChange={(e) => setNewSegmentScript(e.target.value)}
            placeholder="Write your news report here..."
            rows={6}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500 resize-y"
          ></textarea>
          <div className="flex items-center mt-2 justify-between">
            <label htmlFor="comedicModeToggle" className="flex items-center cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  id="comedicModeToggle"
                  className="sr-only"
                  checked={isComedicMode}
                  onChange={() => setIsComedicMode(!isComedicMode)}
                  disabled={loading}
                />
                <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
                <div
                  className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${isComedicMode ? 'translate-x-full bg-pink-500' : ''}`}
                ></div>
              </div>
              <span className="ml-3 text-gray-300 text-sm">Comedic Spin</span>
            </label>
            <button
              onClick={handleAnalyzeScript}
              disabled={loading || !newSegmentScript.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center"
            >
              {loading ? <LoadingSpinner /> : 'Analyze Script with AI'}
            </button>
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="segmentMedia" className="block text-sm font-medium text-gray-300 mb-1">Upload Media (Image/Video Thumbnail)</label>
          <input
            type="file"
            id="segmentMedia"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,video/mp4,video/quicktime"
            className="w-full text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
          />
          {newSegmentMediaUrl && (
            <div className="mt-4 p-4 border border-gray-600 rounded-md bg-gray-700 relative group">
              {newSegmentMedia?.type?.startsWith('image/') ? (
                <img src={newSegmentMediaUrl} alt="Segment Preview" className="max-w-full h-auto rounded-md object-contain max-h-48 mx-auto" />
              ) : (
                <video src={newSegmentMediaUrl} controls className="max-w-full h-auto rounded-md object-contain max-h-48 mx-auto"></video>
              )}
              <p className="text-xs text-gray-400 text-center mt-2">
                File: {newSegmentMedia?.name} ({(newSegmentMedia?.size / 1024 / 1024).toFixed(2)} MB)
              </p>
              {newSegmentMedia?.type?.startsWith('image/') && (
                <button
                  onClick={() => handleEditImageWithAI(newSegmentMediaUrl)}
                  disabled={loading}
                  className="absolute bottom-4 right-4 bg-yellow-600 hover:bg-yellow-700 text-white p-2 rounded-full shadow-lg transition-transform transform hover:scale-110 opacity-0 group-hover:opacity-100 disabled:opacity-50"
                  title="Edit Image with AI"
                >
                  {loading ? <LoadingSpinner /> : '✨'}
                </button>
              )}
            </div>
          )}
        </div>
        <div className="md:col-span-2 text-center mt-4 flex justify-center space-x-4">
          <button
            onClick={editingSegment ? handleUpdateSegment : handleAddSegment}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 disabled:opacity-50"
          >
            {loading ? <LoadingSpinner /> : (editingSegment ? 'Update Segment' : 'Add Segment')}
          </button>
          {editingSegment && (
            <button
              onClick={() => {
                setEditingSegment(null);
                setNewSegmentTitle('');
                setNewSegmentScript('');
                setNewSegmentMedia(null);
                setNewSegmentMediaUrl(null);
                setSelectedAnchorId(null);
                setError('');
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </div>

      {/* Existing Segments List */}
      <div className="flex-1 mt-8 overflow-y-auto pr-2">
        <h3 className="text-2xl font-semibold text-gray-200 mb-4">Your Segments</h3>
        {project.segments.length === 0 ? (
          <p className="text-gray-400 italic">No segments added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {project.segments.map((segment) => (
              <div key={segment.id} className="bg-gray-700 p-5 rounded-lg shadow-md border border-gray-600 flex flex-col items-center text-center relative">
                <div className="w-full h-32 bg-gray-600 rounded-md overflow-hidden mb-4 flex items-center justify-center">
                  {segment.mediaUrl ? (
                    segment.mediaUrl.startsWith('data:image') ? (
                      <img src={segment.mediaUrl} alt="Segment Media" className="object-cover w-full h-full" />
                    ) : (
                      <video src={segment.mediaUrl} controls className="object-cover w-full h-full"></video>
                    )
                  ) : (
                    <span className="text-gray-400 text-sm">No Media</span>
                  )}
                </div>
                <h4 className="font-bold text-xl text-white mb-1">{segment.title}</h4>
                <p className="text-sm text-gray-300 line-clamp-2">{segment.script}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Duration: {segment.duration}s | Anchor: {project.anchors.find(a => a.id === segment.anchorId)?.name || 'Unassigned'}
                </p>
                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={() => handleEditSegment(segment)}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110"
                    title="Edit Segment"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDuplicateSegment(segment)}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110"
                    title="Duplicate Segment"
                  >
                    ➕
                  </button>
                  <button
                    onClick={() => handleTrimSegment(segment)}
                    className="bg-orange-600 hover:bg-orange-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110"
                    title="Trim Segment"
                  >
                    ✂️
                  </button>
                  <button
                    onClick={() => handleDeleteSegment(segment.id)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full text-lg transition-transform transform hover:scale-110"
                    title="Delete Segment"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};