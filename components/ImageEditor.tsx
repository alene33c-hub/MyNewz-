import React, { useState, useCallback, useRef } from 'react';
import { generateContent } from '../services/geminiService';
import { GEMINI_FLASH_IMAGE_MODEL } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';
import { blobToBase64 } from '../services/audioUtils';

export const ImageEditor: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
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
        setEditedImageUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
        setEditedImageUrl(null); // Clear previous edited image
      };
      reader.readAsDataURL(file);
      setError('');
    } else {
      setImageFile(null);
      setImagePreviewUrl(null);
      setEditedImageUrl(null);
    }
  }, []);

  const handleEditImage = useCallback(async () => {
    if (!imageFile || !imagePreviewUrl) {
      setError('Please upload an image first.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please enter a prompt for editing.');
      return;
    }

    setLoading(true);
    setEditedImageUrl(null);
    setError('');

    try {
      const base64Data = await blobToBase64(imageFile);

      const response = await generateContent({
        model: GEMINI_FLASH_IMAGE_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: imageFile.type,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      const editedImagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

      if (editedImagePart?.inlineData) {
        setEditedImageUrl(`data:${editedImagePart.inlineData.mimeType};base64,${editedImagePart.inlineData.data}`);
        alert('Image successfully edited by AI!');
      } else {
        setError('AI image editing failed or returned no image. Try a different prompt.');
      }
    } catch (e: any) {
      console.error("Error editing image:", e);
      setError(`Failed to edit image: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [imageFile, imagePreviewUrl, prompt]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-emerald-400 mb-6">
        AI Image Editor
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
            <label htmlFor="imageUploadEdit" className="block text-sm font-medium text-gray-300 mb-1">
              Upload Image
            </label>
            <input
              type="file"
              id="imageUploadEdit"
              ref={fileInputRef}
              onChange={handleImageFileChange}
              accept="image/*"
              className="w-full text-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-500 file:text-white hover:file:bg-emerald-600"
              disabled={loading}
            />
            {imagePreviewUrl && (
              <div className="mt-4 p-2 border border-gray-600 rounded-md bg-gray-700">
                <img src={imagePreviewUrl} alt="Original Image" className="max-w-full h-auto rounded-md object-contain max-h-48 mx-auto" />
                <p className="text-xs text-gray-400 text-center mt-2">Original Image</p>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="editPrompt" className="block text-sm font-medium text-gray-300 mb-1">
              Editing Prompt
            </label>
            <textarea
              id="editPrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'Add a retro filter', 'Remove the person in the background', 'Change the sky to a sunset'"
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-emerald-500 focus:border-emerald-500 resize-y"
              disabled={loading}
            ></textarea>
          </div>
          <button
            onClick={handleEditImage}
            disabled={loading || !imageFile || !prompt.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <LoadingSpinner /> : 'Edit Image with AI'}
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px]">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Edited Image Preview</h3>
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[150px]">
              <LoadingSpinner />
            </div>
          ) : editedImageUrl ? (
            <img
              src={editedImageUrl}
              alt="Edited by AI"
              className="max-w-full h-auto max-h-96 object-contain rounded-md shadow-md"
            />
          ) : (
            <p className="text-gray-500 italic">Your edited image will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
};