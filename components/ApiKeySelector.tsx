import React, { useState, useEffect, useCallback } from 'react';
import { BILLING_DOCS_URL } from '../constants';

interface ApiKeySelectorProps {
  onApiKeyReady: () => void;
  modelName: string;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onApiKeyReady, modelName }) => {
  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkApiKey = useCallback(async () => {
    setLoading(true);
    if (window.aistudio && window.aistudio.hasSelectedApiKey) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setApiKeySelected(hasKey);
      if (hasKey) {
        onApiKeyReady();
      }
    } else {
      // If aistudio is not available, assume API_KEY is set via environment for development
      setApiKeySelected(true);
      onApiKeyReady();
    }
    setLoading(false);
  }, [onApiKeyReady]);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const handleSelectKey = useCallback(async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success and proceed, a race condition may occur here but we proceed.
      setApiKeySelected(true);
      onApiKeyReady();
    }
  }, [onApiKeyReady]);

  if (loading) {
    return (
      <div className="flex justify-center items-center p-4">
        <p className="text-gray-400">Checking API key status...</p>
      </div>
    );
  }

  if (!apiKeySelected) {
    return (
      <div className="p-6 bg-gradient-to-br from-red-800 to-purple-900 rounded-lg shadow-xl text-center">
        <h3 className="text-xl font-bold mb-3 text-red-300">API Key Required!</h3>
        <p className="mb-4 text-gray-200">
          To use the <span className="font-semibold text-white">{modelName}</span> model for advanced features,
          you need to select a paid API key from a Google Cloud Project.
          This ensures access to premium AI capabilities.
        </p>
        <button
          onClick={handleSelectKey}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75"
        >
          Select API Key
        </button>
        <p className="mt-4 text-sm text-gray-300">
          For more information on billing, please visit our{' '}
          <a
            href={BILLING_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            billing documentation
          </a>
          .
        </p>
      </div>
    );
  }

  return null; // Render nothing if API key is ready, parent component will proceed
};