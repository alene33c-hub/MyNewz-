import React, { useState, useEffect, useRef, useCallback } from 'react';
import { connectToLiveSession } from '../services/geminiService';
import { Blob, Modality, LiveServerMessage } from '../types';
import { decodeAudioData, createBlob, decode } from '../services/audioUtils';
import { GEMINI_NATIVE_AUDIO_MODEL } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';

interface LiveSession {
  sendRealtimeInput: (input: { media: Blob }) => Promise<void>;
  close: () => Promise<void>;
}

export const LiveChat: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [currentInputTranscription, setCurrentInputTranscription] = useState('');
  const [currentOutputTranscription, setCurrentOutputTranscription] = useState('');
  const [transcriptionHistory, setTranscriptionHistory] = useState<string[]>([]);
  const [error, setError] = useState('');

  const sessionRef = useRef<Promise<LiveSession> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const initAudioContexts = useCallback(() => {
    if (!audioContextRef.current) {
      // Fix: Use window.AudioContext directly, not webkitAudioContext.
      audioContextRef.current = new (window.AudioContext)({
        sampleRate: 16000, // Input audio sample rate
      });
    }
    if (!outputAudioContextRef.current) {
      // Fix: Use window.AudioContext directly, not webkitAudioContext.
      outputAudioContextRef.current = new (window.AudioContext)({
        sampleRate: 24000, // Output audio sample rate for Gemini TTS
      });
    }
  }, []);

  const resetAudioPlayback = useCallback(() => {
    audioSourcesRef.current.forEach((source) => source.stop());
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const handleLiveMessage = useCallback(async (message: LiveServerMessage) => {
    if (message.serverContent?.outputTranscription) {
      setCurrentOutputTranscription((prev) => prev + message.serverContent?.outputTranscription?.text);
    }
    if (message.serverContent?.inputTranscription) {
      setCurrentInputTranscription((prev) => prev + message.serverContent?.inputTranscription?.text);
    }

    if (message.serverContent?.turnComplete) {
      if (currentInputTranscription.trim() !== '') {
        setTranscriptionHistory((prev) => [...prev, `You: ${currentInputTranscription}`]);
      }
      if (currentOutputTranscription.trim() !== '') {
        setTranscriptionHistory((prev) => [...prev, `AI: ${currentOutputTranscription}`]);
      }
      setCurrentInputTranscription('');
      setCurrentOutputTranscription('');
      // No need to reset playback here, as interruption handles it
    }

    if (message.serverContent?.interrupted) {
      resetAudioPlayback();
    }

    const base64EncodedAudioString = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64EncodedAudioString && outputAudioContextRef.current) {
      try {
        nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
        const audioBuffer = await decodeAudioData(
          decode(base64EncodedAudioString),
          outputAudioContextRef.current,
          24000, // Expected sample rate from Gemini TTS
          1, // Expected number of channels
        );
        const source = outputAudioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputAudioContextRef.current.destination); // Directly connect to destination for simple playback
        source.addEventListener('ended', () => {
          audioSourcesRef.current.delete(source);
        });

        source.start(nextStartTimeRef.current);
        nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
        audioSourcesRef.current.add(source);
      } catch (audioError) {
        console.error("Error decoding or playing audio:", audioError);
        setError("Failed to play audio response.");
      }
    }
  }, [currentInputTranscription, currentOutputTranscription, resetAudioPlayback]);

  const startRecording = useCallback(async () => {
    setError('');
    setIsConnecting(true);
    setIsRecording(false); // Ensure this is false until microphone is ready

    initAudioContexts();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioContextRef.current!.createMediaStreamSource(stream);
      scriptProcessorRef.current = audioContextRef.current!.createScriptProcessor(4096, 1, 1);

      sessionRef.current = connectToLiveSession({
        model: GEMINI_NATIVE_AUDIO_MODEL,
        callbacks: {
          onopen: () => {
            console.log('Live session opened.');
            setIsConnected(true);
            setIsRecording(true);
            setIsConnecting(false);
          },
          onmessage: handleLiveMessage,
          onerror: (e: Event) => {
            console.error('Live session error:', e);
            setError('Live session error. Please try again.');
            stopRecording(); // Automatically stop on error
          },
          onclose: (e: Event) => {
            console.log('Live session closed.', e);
            setIsConnected(false);
            setIsRecording(false);
            setIsConnecting(false);
            sessionRef.current = null;
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // Default voice
          },
        },
      });

      // Once sessionPromise resolves, start streaming audio
      scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData, audioContextRef.current!.sampleRate);
        sessionRef.current?.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob }).catch((e) => {
            console.error("Error sending realtime input:", e);
            setError("Failed to send audio input.");
          });
        });
      };

      source.connect(scriptProcessorRef.current);
      scriptProcessorRef.current.connect(audioContextRef.current!.destination); // Connect to default for monitoring if needed

      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.start(100); // Send data every 100ms
    } catch (e: any) {
      console.error('Error starting live session:', e);
      setError(`Failed to access microphone or connect: ${e.message}`);
      setIsConnecting(false);
      setIsRecording(false);
    }
  }, [initAudioContexts, handleLiveMessage, resetAudioPlayback]);

  const stopRecording = useCallback(() => {
    console.log('Stopping recording...');
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      mediaRecorderRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (sessionRef.current) {
      sessionRef.current.then((session) => session.close()).catch(console.error);
      sessionRef.current = null;
    }
    resetAudioPlayback();
    setIsRecording(false);
    setIsConnected(false);
    setIsConnecting(false);
    setCurrentInputTranscription('');
    setCurrentOutputTranscription('');
  }, [resetAudioPlayback]);

  useEffect(() => {
    // Cleanup on component unmount
    return () => {
      stopRecording();
      if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
        outputAudioContextRef.current.close();
      }
    };
  }, [stopRecording]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-green-400 mb-6">
        Conversational Voice App (Live API)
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
            ${isConnecting ? 'bg-blue-600 animate-pulse' : ''}
            ${isConnected && isRecording ? 'bg-red-600 animate-ping-slow-large-scale' : 'bg-gray-700'}`}
          >
            {isConnecting && <LoadingSpinner />}
            {!isConnecting && isConnected && isRecording && (
              <span className="text-5xl">🔴</span>
            )}
            {!isConnecting && (!isConnected || !isRecording) && (
              <span className="text-5xl text-gray-400">🎤</span>
            )}
          </div>
          {isConnected && isRecording && (
            <div className="absolute inset-0 border-4 border-red-500 rounded-full animate-pulse-border"></div>
          )}
        </div>

        <p className="text-lg font-semibold text-gray-300 mb-4">
          {isConnecting ? 'Connecting...' : (isConnected && isRecording ? 'Listening...' : 'Ready to start')}
        </p>

        <div className="flex space-x-4">
          <button
            onClick={startRecording}
            disabled={isRecording || isConnecting}
            className={`bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 flex items-center`}
          >
            {isConnecting && <LoadingSpinner />}
            <span className="ml-2">{isConnecting ? 'Connecting...' : 'Start Conversation'}</span>
          </button>
          <button
            onClick={stopRecording}
            disabled={!isRecording}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50"
          >
            Stop
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700 overflow-y-auto flex flex-col-reverse">
        <div className="text-gray-300 text-sm break-words whitespace-pre-wrap">
          {transcriptionHistory.map((line, index) => (
            <p key={index} className={line.startsWith('You:') ? 'text-blue-300 mb-1' : 'text-green-300 mb-1'}>
              {line}
            </p>
          ))}
          {currentInputTranscription && (
            <p className="text-blue-200 italic mb-1">You: {currentInputTranscription} (transcribing...)</p>
          )}
          {currentOutputTranscription && (
            <p className="text-green-200 italic mb-1">AI: {currentOutputTranscription} (speaking...)</p>
          )}
          {transcriptionHistory.length === 0 && !currentInputTranscription && !currentOutputTranscription && (
            <p className="text-gray-500 italic text-center">Your conversation will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
};