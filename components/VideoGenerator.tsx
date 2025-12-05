import React, { useState, useCallback, useRef } from 'react';
import { generateVideos } from '../services/geminiService';
import { VEO_FAST_GENERATE_MODEL, DEFAULT_ASPECT_RATIOS } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';
import { ApiKeySelector } from './ApiKeySelector';
import { blobToBase64 } from '../services/audioUtils';
import { ExportModal } from './ExportModal';

export const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9'); // For video generation
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showExportModal, setShowExportModal] = useState(false);


  const handleImageFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file.');
        setImageFile(null);
        setImagePreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError('');
    } else {
      setImageFile(null);
      setImagePreviewUrl(null);
    }
  }, []);

  const handleGenerateVideo = useCallback(async () => {
    if (!prompt.trim() && !imageFile) {
      setError('Please enter a prompt or upload an image to generate a video.');
      return;
    }
    setLoading(true);
    setGeneratedVideoUrl(null);
    setError('');

    let imageBase64: string | undefined;
    if (imageFile) {
      try {
        const base64String = await blobToBase64(imageFile);
        imageBase64 = base64String;
      } catch (e: any) {
        setError(`Failed to process image: ${e.message}`);
        setLoading(false);
        return;
      }
    }

    try {
      const videoDownloadUrl = await generateVideos({
        model: VEO_FAST_GENERATE_MODEL,
        prompt: prompt.trim() || undefined,
        image: imageBase64 ? { imageBytes: imageBase64, mimeType: imageFile!.type } : undefined,
        config: {
          numberOfVideos: 1,
          resolution: '720p', // Default to 720p
          aspectRatio: aspectRatio,
        },
      });

      if (videoDownloadUrl) {
        setGeneratedVideoUrl(videoDownloadUrl);
        setShowExportModal(true);
        alert('Video generation successful!');
      } else {
        setError('Video generation failed or returned no video.');
      }
    } catch (e: any) {
      console.error("Error generating video:", e);
      setError(`Failed to generate video: ${e.message}`);
       // Special handling for API key issues
       if (e.message && e.message.includes("Requested entity was not found.")) {
        setApiKeyReady(false); // Trigger re-selection
      }
    } finally {
      setLoading(false);
    }
  }, [prompt, imageFile, aspectRatio]);

  if (!apiKeyReady) {
    return (
      <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex items-center justify-center">
        <ApiKeySelector onApiKeyReady={() => setApiKeyReady(true)} modelName={VEO_FAST_GENERATE_MODEL} />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-400 mb-6">
        AI Video Generator (Veo)
      </h2>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
            &times;
          </button>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6 mb-6 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <div className="flex-1 space-y-4">
          <div>
            <label htmlFor="videoPrompt" className="block text-sm font-medium text-gray-300 mb-1">
              Video Prompt (Optional if image uploaded)
            </label>
            <textarea
              id="videoPrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to generate (e.g., 'A robot skateboarding through a neon city')"
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
              disabled={loading}
            ></textarea>
          </div>

          <div className="relative border border-gray-600 rounded-md p-4 pt-8">
            <span className="absolute top-0 left-4 -translate-y-1/2 bg-gray-900 px-2 text-gray-400 text-sm">Or Animate an Image</span>
            <label htmlFor="imageUpload" className="block text-sm font-medium text-gray-300 mb-2">
              Upload Image (Optional)
            </label>
            <input
              type="file"
              id="imageUpload"
              ref={fileInputRef}
              onChange={handleImageFileChange}
              accept="image/*"
              className="w-full text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500 file:text-white hover:file:bg-indigo-600"
              disabled={loading}
            />
            {imagePreviewUrl && (
              <div className="mt-4 p-2 border border-gray-600 rounded-md bg-gray-700">
                <img src={imagePreviewUrl} alt="Image Preview" className="max-w-full h-auto rounded-md object-contain max-h-48 mx-auto" />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="aspectRatioVideo" className="block text-sm font-medium text-gray-300 mb-1">
              Aspect Ratio
            </label>
            <select
              id="aspectRatioVideo"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as '16:9' | '9:16')}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-indigo-500 focus:border-indigo-500"
              disabled={loading}
            >
              <option value="16:9">16:9 (Landscape)</option>
              <option value="9:16">9:16 (Portrait)</option>
            </select>
          </div>

          <button
            onClick={handleGenerateVideo}
            disabled={loading || (!prompt.trim() && !imageFile)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <LoadingSpinner /> : 'Generate Video'}
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px]">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Generated Video Preview</h3>
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[150px]">
              <LoadingSpinner />
              <p className="ml-4 text-gray-400">Video generation can take a few minutes...</p>
            </div>
          ) : generatedVideoUrl ? (
            <video
              src={generatedVideoUrl}
              controls
              className="max-w-full h-auto max-h-96 object-contain rounded-md shadow-md bg-black"
            ></video>
          ) : (
            <p className="text-gray-500 italic">Your generated video will appear here.</p>
          )}
        </div>
      </div>

      {showExportModal && generatedVideoUrl && (
        <ExportModal onClose={() => setShowExportModal(false)} videoUrl={generatedVideoUrl} />
      )}
    </div>
  );
};