import React, { useState, useRef, useCallback, useEffect } from 'react';
import { generateContent } from '../services/geminiService';
import { GEMINI_FLASH_MODEL } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';
import { blobToBase64 } from '../services/audioUtils';

export const AudioTranscriber: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Array<globalThis.Blob>>([]);

  const startRecording = useCallback(async () => {
    setError('');
    setTranscription(null);
    setAudioBlob(null);
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const fullBlob = new globalThis.Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(fullBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (e: any) {
      console.error('Error starting recording:', e);
      setError(`Failed to access microphone: ${e.message}`);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const handleTranscribe = useCallback(async () => {
    if (!audioBlob) {
      setError('No audio recorded to transcribe.');
      return;
    }

    setLoading(true);
    setTranscription(null);
    setError('');

    try {
      const base64Data = await blobToBase64(audioBlob);

      const response = await generateContent({
        model: GEMINI_FLASH_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: audioBlob.type,
              },
            },
            {
              text: 'Transcribe the audio accurately.',
            },
          ],
        },
      });

      if (response.text) {
        setTranscription(response.text);
        alert('Audio transcribed successfully!');
      } else {
        setError('Transcription failed or returned no text.');
      }
    } catch (e: any) {
      console.error("Error transcribing audio:", e);
      setError(`Failed to transcribe audio: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [audioBlob]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      mediaRecorderRef.current = null;
    };
  }, []);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-red-400 mb-6">
        Audio Transcriber
      </h2>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
            &times;
          </button>
        </div>
      )}

      <div className="flex flex-col items-center justify-center p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700 mb-6">
        <div className="relative mb-4">
          <div
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out
            ${isRecording ? 'bg-red-600 animate-pulse-fast-large-scale' : 'bg-gray-700'}`}
          >
            <span className="text-5xl text-gray-400">🎤</span>
          </div>
          {isRecording && (
            <div className="absolute inset-0 border-4 border-red-500 rounded-full animate-pulse-border"></div>
          )}
        </div>

        <p className="text-lg font-semibold text-gray-300 mb-4">
          {isRecording ? 'Recording...' : 'Ready to record'}
        </p>

        <div className="flex space-x-4">
          <button
            onClick={startRecording}
            disabled={isRecording || loading}
            className={`bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50`}
          >
            Start Recording
          </button>
          <button
            onClick={stopRecording}
            disabled={!isRecording || loading}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50"
          >
            Stop Recording
          </button>
          <button
            onClick={handleTranscribe}
            disabled={!audioBlob || loading || isRecording}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <LoadingSpinner /> : 'Transcribe Audio'}
          </button>
        </div>
      </div>

      {audioBlob && (
        <div className="mb-6 p-4 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Recorded Audio</h3>
          <audio controls src={URL.createObjectURL(audioBlob)} className="w-full"></audio>
        </div>
      )}

      <div className="flex-1 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700 overflow-y-auto">
        <h3 className="text-xl font-semibold text-gray-300 mb-2">Transcription</h3>
        {loading ? (
          <div className="flex items-center justify-center h-full min-h-[100px]">
            <LoadingSpinner />
          </div>
        ) : transcription ? (
          <p className="text-gray-200 text-sm whitespace-pre-wrap">{transcription}</p>
        ) : (
          <p className="text-gray-500 italic text-center">Your audio transcription will appear here.</p>
        )}
      </div>
    </div>
  );
};