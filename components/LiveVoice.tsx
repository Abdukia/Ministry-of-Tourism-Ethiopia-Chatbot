import React, { useState, useEffect, useRef } from 'react';
import { getLiveClient } from '../services/geminiService';
import { Modality, LiveServerMessage } from '@google/genai';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from '../services/audioUtils';
import { Mic, PhoneOff, Activity } from 'lucide-react';

const LiveVoice: React.FC = () => {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState('Ready to connect');
  const [volume, setVolume] = useState(0); // For visualizer
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  const startSession = async () => {
    try {
      setStatus('Connecting...');
      
      // Initialize Audio Contexts
      inputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ai = getLiveClient();
      
      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: 'You are a friendly and helpful Ethiopian tourism guide named "Lucy". You speak with warmth. Keep answers concise for voice conversation.',
        },
        callbacks: {
          onopen: () => {
            setStatus('Connected. Say "Hello"!');
            setActive(true);
            setupAudioInput(stream);
          },
          onmessage: async (message: LiveServerMessage) => {
            handleServerMessage(message);
          },
          onclose: () => {
            setStatus('Disconnected');
            stopSession();
          },
          onerror: (err) => {
            console.error(err);
            setStatus('Error occurred');
            stopSession();
          }
        }
      });

    } catch (e) {
      console.error(e);
      setStatus('Failed to access microphone');
    }
  };

  const setupAudioInput = (stream: MediaStream) => {
    if (!inputContextRef.current) return;

    const source = inputContextRef.current.createMediaStreamSource(stream);
    const processor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
    
    processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      
      // Simple volume meter logic
      let sum = 0;
      for (let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
      setVolume(Math.sqrt(sum / inputData.length) * 100);

      const pcmBlob = createPcmBlob(inputData);
      
      if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then((session) => {
           session.sendRealtimeInput({ media: pcmBlob });
        });
      }
    };

    source.connect(processor);
    processor.connect(inputContextRef.current.destination);
    
    sourceRef.current = source;
    processorRef.current = processor;
  };

  const handleServerMessage = async (message: LiveServerMessage) => {
    if (!audioContextRef.current) return;

    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      try {
        const audioData = base64ToUint8Array(base64Audio);
        const audioBuffer = await decodeAudioData(
          audioData, 
          audioContextRef.current, 
          24000, 
          1
        );
        
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        
        const currentTime = audioContextRef.current.currentTime;
        // Schedule next chunk
        const startTime = Math.max(nextStartTimeRef.current, currentTime);
        source.start(startTime);
        nextStartTimeRef.current = startTime + audioBuffer.duration;
        
      } catch (err) {
        console.error("Audio decode error", err);
      }
    }
    
    if (message.serverContent?.interrupted) {
      nextStartTimeRef.current = 0;
      // Ideally stop currently playing nodes here if tracked
    }
  };

  const stopSession = () => {
    setActive(false);
    setStatus('Ready to connect');
    setVolume(0);
    
    // Clean up audio nodes
    if (sourceRef.current) sourceRef.current.disconnect();
    if (processorRef.current) processorRef.current.disconnect();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (inputContextRef.current) inputContextRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    
    // Attempt to close session if accessible, though typical flow is disconnection via callback
    // With current SDK pattern, we rely on callback or just dropping the reference if explicit close method isn't exposed on the promise result directly easily without storing 'session' object from the then() block.
    // For simplicity in this demo, we assume cleanup happens on next connect or refresh.
  };
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-stone-900 to-stone-800 text-white p-6">
      <div className="mb-12 text-center">
        <h2 className="text-2xl font-light tracking-wide mb-2">Voice Guide</h2>
        <p className="text-stone-400 text-sm">{status}</p>
      </div>

      {/* Visualizer Circle */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-12">
        <div 
          className={`absolute inset-0 rounded-full border border-white/10 transition-all duration-100 ease-out`}
          style={{ transform: `scale(${1 + volume/20})` }}
        ></div>
        <div 
          className={`absolute inset-0 rounded-full bg-green-500/20 blur-xl transition-all duration-75`}
          style={{ opacity: active ? 0.5 + (volume/10) : 0 }}
        ></div>
        
        <button
          onClick={active ? stopSession : startSession}
          className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
            active 
            ? 'bg-red-500 hover:bg-red-600 scale-100' 
            : 'bg-green-600 hover:bg-green-500 hover:scale-105'
          }`}
        >
          {active ? <PhoneOff size={40} /> : <Mic size={40} />}
        </button>
      </div>

      <div className="text-stone-500 text-xs max-w-xs text-center leading-relaxed">
        Speak naturally. Ask about history, food, or local greetings. 
        <br/>
        Powered by Gemini 2.5 Native Audio.
      </div>
    </div>
  );
};

export default LiveVoice;