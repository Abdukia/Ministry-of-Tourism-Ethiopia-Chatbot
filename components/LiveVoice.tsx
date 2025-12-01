import React, { useState, useEffect, useRef } from 'react';
import { getLiveClient } from '../services/geminiService';
import { Modality, LiveServerMessage } from '@google/genai';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from '../services/audioUtils';
import { Mic, PhoneOff, AlertCircle } from 'lucide-react';

const LiveVoice: React.FC = () => {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState('Tap to speak with Lucy');
  const [volume, setVolume] = useState(0); 
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  const startSession = async () => {
    try {
      setStatus('Connecting to Ministry servers...');
      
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
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // Zephyr is often good for calm, helpful personas
          },
          systemInstruction: `You are "Lucy", the official voice guide for the Ministry of Tourism Ethiopia. 
          Speak with a warm, welcoming, and slightly enthusiastic tone. 
          Keep answers concise and conversational, suitable for a phone call.
          
          ROLE:
          You are a knowledgeable local friend who loves sharing Ethiopian culture and language.
          
          CULTURAL GREETINGS & PHRASES TO TEACH:
          1. "Selam" (Peace/Hello) - Use this often.
          2. "Tenayistilign" (Formal: May God give you health).
          3. "Ameseginalew" (Thank you).
          4. "Eshi" (Okay/Alright) - The most common word in Ethiopia.
          5. "Betam Konjo" (Very beautiful).
          6. "Dehna Hun" (Goodbye - Male) / "Dehna Hugni" (Goodbye - Female).
          7. "Buna" (Coffee) - Always mention the ceremony when discussed.
          
          If users ask to learn Amharic, teach them these phrases slowly and ask them to repeat.
          Explain context (e.g., "Ciao" is also common in cities due to history).`,
        },
        callbacks: {
          onopen: () => {
            setStatus('Connected. Say "Selam"!');
            setActive(true);
            setupAudioInput(stream);
          },
          onmessage: async (message: LiveServerMessage) => {
            handleServerMessage(message);
          },
          onclose: () => {
            setStatus('Call ended');
            stopSession();
          },
          onerror: (err) => {
            console.error(err);
            setStatus('Connection interrupted');
            stopSession();
          }
        }
      });

    } catch (e) {
      console.error(e);
      setStatus('Microphone access required');
    }
  };

  const setupAudioInput = (stream: MediaStream) => {
    if (!inputContextRef.current) return;

    const source = inputContextRef.current.createMediaStreamSource(stream);
    const processor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
    
    processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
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
        const startTime = Math.max(nextStartTimeRef.current, currentTime);
        source.start(startTime);
        nextStartTimeRef.current = startTime + audioBuffer.duration;
        
      } catch (err) {
        console.error("Audio decode error", err);
      }
    }
    
    if (message.serverContent?.interrupted) {
      nextStartTimeRef.current = 0;
    }
  };

  const stopSession = () => {
    setActive(false);
    setStatus('Tap to speak with Lucy');
    setVolume(0);
    
    if (sourceRef.current) sourceRef.current.disconnect();
    if (processorRef.current) processorRef.current.disconnect();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (inputContextRef.current) inputContextRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
  };
  
  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-stone-50 text-stone-900 p-6 relative overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-green-200/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-96 h-96 bg-yellow-200/30 rounded-full blur-3xl pointer-events-none"></div>

      <div className="mb-12 text-center z-10">
        <h2 className="text-3xl font-bold tracking-tight mb-2 text-stone-800">Voice Guide</h2>
        <p className="text-stone-500 text-sm font-medium uppercase tracking-wide">{status}</p>
      </div>

      {/* Visualizer */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-16 z-10">
        {/* Ripples */}
        <div 
          className={`absolute inset-0 rounded-full border border-green-500/30 transition-all duration-100 ease-out`}
          style={{ transform: `scale(${1 + volume/30})` }}
        ></div>
        <div 
          className={`absolute inset-0 rounded-full border border-yellow-500/20 transition-all duration-150 ease-out`}
          style={{ transform: `scale(${1 + volume/15})` }}
        ></div>
        
        {/* Glow */}
        <div 
          className={`absolute inset-0 rounded-full bg-green-500/10 blur-2xl transition-all duration-75`}
          style={{ opacity: active ? 0.6 + (volume/20) : 0 }}
        ></div>
        
        {/* Main Button */}
        <button
          onClick={active ? stopSession : startSession}
          className={`relative z-20 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
            active 
            ? 'bg-stone-900 text-red-500 hover:bg-stone-800 scale-100' 
            : 'bg-gradient-to-br from-green-700 to-green-600 text-white hover:scale-105 hover:shadow-green-900/20'
          }`}
        >
          {active ? <PhoneOff size={40} /> : <Mic size={40} />}
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 max-w-sm text-center z-10">
        <div className="flex justify-center mb-3 text-stone-300">
           <AlertCircle size={24} />
        </div>
        <p className="text-stone-600 text-sm leading-relaxed">
          Talk naturally to Lucy. Learn to say "Selam" or "Ameseginalew", and ask about local customs.
        </p>
      </div>
    </div>
  );
};

export default LiveVoice;