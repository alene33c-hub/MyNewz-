import React, { useState, useCallback, useRef } from 'react';
import { generateContent } from '../services/geminiService';
import { GEMINI_PRO_MODEL } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';
import { blobToBase64 } from '../services/audioUtils';

export const ImageAnalyzer: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file.');
        setImageFile(null);
        setImagePreviewUrl(null);
        setAnalysisResult(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
        setAnalysisResult(null); // Clear previous analysis
      };
      reader.readAsDataURL(file);
      setError('');
    } else {
      setImageFile(null);
      setImagePreviewUrl(null);
      setAnalysisResult(null);
    }
  }, []);

  const handleAnalyzeImage = useCallback(async () => {
    if (!imageFile || !imagePreviewUrl) {
      setError('Please upload an image first.');
      return;
    }

    setLoading(true);
    setAnalysisResult(null);
    setError('');

    try {
      const base64Data = await blobToBase64(imageFile);

      const contents = {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: imageFile.type,
            },
          },
          {
            text: prompt.trim() || 'Describe this image in detail and identify any key objects or subjects.',
          },
        ],
      };

      const response = await generateContent({
        model: GEMINI_PRO_MODEL,
        contents: contents,
      });

      if (response.text) {
        setAnalysisResult(response.text);
        alert('Image analyzed successfully!');
      } else {
        setError('Image analysis failed or returned no text.');
      }
    } catch (e: any) {
      console.error("Error analyzing image:", e);
      setError(`Failed to analyze image: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [imageFile, imagePreviewUrl, prompt]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-indigo-400 mb-6">
        AI Image Analyzer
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
            <label htmlFor="imageUploadAnalyze" className="block text-sm font-medium text-gray-300 mb-1">
              Upload Image
            </label>
            <input
              type="file"
              id="imageUploadAnalyze"
              ref={fileInputRef}
              onChange={handleImageFileChange}
              accept="image/*"
              className="w-full text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500 file:text-white hover:file:bg-indigo-600"
              disabled={loading}
            />
            {imagePreviewUrl && (
              <div className="mt-4 p-2 border border-gray-600 rounded-md bg-gray-700">
                <img src={imagePreviewUrl} alt="Image to Analyze" className="max-w-full h-auto rounded-md object-contain max-h-48 mx-auto" />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="analysisPrompt" className="block text-sm font-medium text-gray-300 mb-1">
              Analysis Prompt (Optional)
            </label>
            <textarea
              id="analysisPrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'What is the main subject?', 'Describe the mood of the image.', 'Identify any brands.'"
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
              disabled={loading}
            ></textarea>
          </div>
          <button
            onClick={handleAnalyzeImage}
            disabled={loading || !imageFile}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <LoadingSpinner /> : 'Analyze Image with AI'}
          </button>
        </div>

        <div className="flex-1 flex flex-col bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px] overflow-y-auto">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Analysis Result</h3>
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[150px]">
              <LoadingSpinner />
            </div>
          ) : analysisResult ? (
            <div className="text-gray-200 text-sm whitespace-pre-wrap">{analysisResult}</div>
          ) : (
            <p className="text-gray-500 italic text-center">Your image analysis will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
};