import React, { useState, useCallback } from 'react';
import { generateContent } from '../services/geminiService';
import { GEMINI_PRO_IMAGE_MODEL, DEFAULT_ASPECT_RATIOS } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';
import { ApiKeySelector } from './ApiKeySelector';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aspectRatio, setAspectRatio] = useState(DEFAULT_ASPECT_RATIOS[0]);
  const [apiKeyReady, setApiKeyReady] = useState(false);

  const handleGenerateImage = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt to generate an image.');
      return;
    }
    setLoading(true);
    setGeneratedImageUrl(null);
    setError('');

    try {
      const response = await generateContent({
        model: GEMINI_PRO_IMAGE_MODEL,
        contents: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: "1K", // Default to 1K resolution
          },
        },
      });

      const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

      if (imagePart?.inlineData) {
        setGeneratedImageUrl(`data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`);
        alert('Image generated successfully!');
      } else {
        setError('Image generation failed or returned no image. Ensure your prompt is descriptive.');
      }
    } catch (e: any) {
      console.error("Error generating image:", e);
      setError(`Failed to generate image: ${e.message}`);
      // Special handling for API key issues
      if (e.message && e.message.includes("Requested entity was not found.")) {
        setApiKeyReady(false); // Trigger re-selection
      }
    } finally {
      setLoading(false);
    }
  }, [prompt, aspectRatio]);

  if (!apiKeyReady) {
    return (
      <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex items-center justify-center">
        <ApiKeySelector onApiKeyReady={() => setApiKeyReady(true)} modelName={GEMINI_PRO_IMAGE_MODEL} />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-red-400 mb-6">
        AI Image Generator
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
            <label htmlFor="imagePrompt" className="block text-sm font-medium text-gray-300 mb-1">
              Image Prompt
            </label>
            <textarea
              id="imagePrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to generate (e.g., 'A futuristic city at sunset, cyberpunk style')"
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-red-500 focus:border-red-500 resize-y"
              disabled={loading}
            ></textarea>
          </div>
          <div>
            <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-300 mb-1">
              Aspect Ratio
            </label>
            <select
              id="aspectRatio"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-red-500 focus:border-red-500"
              disabled={loading}
            >
              {DEFAULT_ASPECT_RATIOS.map((ratio) => (
                <option key={ratio} value={ratio}>
                  {ratio}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleGenerateImage}
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <LoadingSpinner /> : 'Generate Image'}
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px]">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Generated Image Preview</h3>
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[150px]">
              <LoadingSpinner />
            </div>
          ) : generatedImageUrl ? (
            <img
              src={generatedImageUrl}
              alt="Generated by AI"
              className="max-w-full h-auto max-h-96 object-contain rounded-md shadow-md"
            />
          ) : (
            <p className="text-gray-500 italic">Your generated image will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
};