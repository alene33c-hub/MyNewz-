import React, { useState, useCallback, useEffect } from 'react';
import { generateContent } from '../services/geminiService';
import { GEMINI_FLASH_MODEL } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';

interface LatLng {
  latitude: number;
  longitude: number;
}

export const MapsSearch: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [groundingUrls, setGroundingUrls] = useState<Array<{ uri: string; title?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [locationError, setLocationError] = useState('');

  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationError('');
      },
      (geoError) => {
        console.error('Error getting geolocation:', geoError);
        setLocationError(`Geolocation error: ${geoError.message}. Please enable location services.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, []);

  useEffect(() => {
    getUserLocation();
  }, [getUserLocation]);

  const handleMapsSearch = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a search query.');
      return;
    }
    if (!userLocation) {
      setError('Cannot perform search without user location. Please enable geolocation.');
      // Attempt to get location again if it failed previously
      getUserLocation();
      return;
    }

    setLoading(true);
    setSearchResult(null);
    setGroundingUrls([]);
    setError('');

    try {
      const response = await generateContent({
        model: GEMINI_FLASH_MODEL,
        contents: prompt,
        // Fix: `tools` and `toolConfig` should be top-level properties, not nested inside `config`.
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: userLocation,
          },
        },
      });

      if (response.text) {
        setSearchResult(response.text);
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks && Array.isArray(chunks)) {
          const mapsUrls = chunks
            .filter((chunk: any) => chunk.maps && chunk.maps.uri)
            .map((chunk: any) => ({ uri: chunk.maps.uri, title: chunk.maps.title || 'Google Maps Result' }));
          setGroundingUrls(mapsUrls);
        }
        alert('Maps search completed!');
      } else {
        setError('Maps search failed or returned no text.');
      }
    } catch (e: any) {
      console.error("Error performing Maps search:", e);
      setError(`Failed to perform Maps search: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [prompt, userLocation, getUserLocation]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-blue-400 mb-6">
        Google Maps Grounding
      </h2>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
            &times;
          </button>
        </div>
      )}

      {locationError && (
        <div className="bg-orange-900 bg-opacity-30 border border-orange-700 text-orange-300 p-3 rounded-md mb-4">
          <p>{locationError}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6 mb-6 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <div className="flex-1 space-y-4">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-gray-300 mb-2">Your Location</h3>
            {userLocation ? (
              <p className="text-gray-200">
                Latitude: {userLocation.latitude.toFixed(4)}, Longitude: {userLocation.longitude.toFixed(4)}
              </p>
            ) : (
              <p className="text-gray-400 italic">Attempting to get your location...</p>
            )}
          </div>

          <div>
            <label htmlFor="mapsPrompt" className="block text-sm font-medium text-gray-300 mb-1">
              Search Query
            </label>
            <textarea
              id="mapsPrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'What good Italian restaurants are nearby?', 'Find a highly-rated coffee shop'"
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500 resize-y"
              disabled={loading}
            ></textarea>
          </div>
          <button
            onClick={handleMapsSearch}
            disabled={loading || !prompt.trim() || !userLocation}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <LoadingSpinner /> : 'Search Maps with AI'}
          </button>
        </div>

        <div className="flex-1 flex flex-col bg-gray-700 rounded-lg p-4 border border-gray-600 min-h-[200px] overflow-y-auto">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Search Result</h3>
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[150px]">
              <LoadingSpinner />
            </div>
          ) : searchResult ? (
            <>
              <p className="text-gray-200 text-sm whitespace-pre-wrap mb-4">{searchResult}</p>
              {groundingUrls.length > 0 && (
                <div className="mt-2">
                  <h4 className="font-semibold text-gray-300 mb-2">Sources:</h4>
                  <ul className="list-disc list-inside text-sm text-blue-400">
                    {groundingUrls.map((url, index) => (
                      <li key={index}>
                        <a href={url.uri} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {url.title || url.uri}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-500 italic text-center">Your Maps search results will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
};