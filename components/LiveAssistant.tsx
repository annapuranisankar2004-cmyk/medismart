
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { decode, encode, decodeAudioData } from '../services/geminiService';
import { Language } from '../types';

interface LiveAssistantProps {
  language: Language;
}

const LiveAssistant: React.FC<LiveAssistantProps> = ({ language }) => {
  const [isActive, setIsActive] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const inputContextRef = useRef<AudioContext | null>(null);

  const startSession = async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const outputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    
    audioContextRef.current = outputContext;
    inputContextRef.current = inputContext;

    await outputContext.resume();
    await inputContext.resume();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            console.debug('Live session opened');
            setIsActive(true);
            const source = inputContext.createMediaStreamSource(stream);
            const processor = inputContext.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                const s = Math.max(-1, Math.min(1, inputData[i]));
                int16[i] = s * 32768;
              }
              
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(s => {
                if (s && typeof s.sendRealtimeInput === 'function') {
                  try {
                    s.sendRealtimeInput({ media: pcmBlob });
                  } catch (err) {
                    console.debug("Failed to send audio chunk (likely session closed)");
                  }
                }
              });
            };
            
            source.connect(processor);
            processor.connect(inputContext.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts) {
              for (const part of message.serverContent.modelTurn.parts) {
                if (part.inlineData?.data) {
                  const base64 = part.inlineData.data;
                  const ctx = audioContextRef.current;
                  if (!ctx || ctx.state === 'closed') continue;

                  nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                  const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
                  const source = ctx.createBufferSource();
                  source.buffer = buffer;
                  source.connect(ctx.destination);
                  
                  source.addEventListener('ended', () => {
                    sourcesRef.current.delete(source);
                  });
                  
                  source.start(nextStartTimeRef.current);
                  nextStartTimeRef.current += buffer.duration;
                  sourcesRef.current.add(source);
                }
              }
            }

            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                try { source.stop(); } catch(e) {}
                sourcesRef.current.delete(source);
              }
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              if (text) {
                setTranscript(prev => {
                  const last = prev[prev.length - 1];
                  if (last?.startsWith('AI: ')) {
                    const newArr = [...prev];
                    newArr[newArr.length - 1] = last + text;
                    return newArr;
                  }
                  return [...prev, `AI: ${text}`];
                });
              }
            }
          },
          onclose: (e) => {
            console.debug('Live session closed');
            setIsActive(false);
          },
          onerror: (e) => {
            console.error("Live API Error:", e);
            setIsActive(false);
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { 
            voiceConfig: { 
              prebuiltVoiceConfig: { voiceName: 'Zephyr' } 
            } 
          },
          systemInstruction: `You are a warm, helpful medical assistant for elderly patients. Speak clearly and use simple terms. You MUST respond in ${language}.`,
          outputAudioTranscription: {},
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to start Live session:", err);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch(e) {}
      sessionRef.current = null;
    }
    
    for (const source of sourcesRef.current.values()) {
      try { source.stop(); } catch(e) {}
      sourcesRef.current.delete(source);
    }
    
    // SAFE IDEMPOTENT CLOSURE
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try { audioContextRef.current.close(); } catch(e) {}
    }
    if (inputContextRef.current && inputContextRef.current.state !== 'closed') {
      try { inputContextRef.current.close(); } catch(e) {}
    }
    
    setIsActive(false);
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl relative ${isActive ? 'bg-blue-600 scale-110' : 'bg-slate-200'}`}>
        <span className="text-6xl z-10">{isActive ? '🔊' : '💤'}</span>
        {isActive && (
          <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20"></div>
        )}
      </div>
      
      <h2 className="mt-8 text-2xl font-bold text-slate-800">
        {isActive ? 'I am listening...' : 'Ready to talk?'}
      </h2>
      
      <p className="text-slate-500 text-center mt-2 max-w-xs font-medium">
        {isActive 
          ? 'Speak naturally. I can help with your medications or health questions.' 
          : 'Click below to start a friendly voice conversation.'}
      </p>

      <div className="mt-10 space-y-4 w-full max-w-sm">
        {!isActive ? (
          <button 
            onClick={startSession}
            className="w-full bg-blue-600 text-white font-bold py-5 rounded-3xl shadow-xl shadow-blue-200 text-xl active:scale-95 transition-all hover:bg-blue-700"
          >
            Start Live Call
          </button>
        ) : (
          <button 
            onClick={stopSession}
            className="w-full bg-red-500 text-white font-bold py-5 rounded-3xl shadow-xl shadow-red-200 text-xl active:scale-95 transition-all hover:bg-red-600"
          >
            End Call
          </button>
        )}
      </div>

      <div className="mt-8 w-full max-w-md bg-white rounded-3xl p-6 h-48 overflow-y-auto border border-slate-100 shadow-inner">
        <h4 className="text-[10px] font-black uppercase text-slate-300 tracking-widest mb-2">Conversation Log</h4>
        <div className="space-y-2">
          {transcript.length === 0 ? (
            <p className="text-slate-300 italic text-sm text-center mt-8">Transcriptions will appear here...</p>
          ) : (
            transcript.map((t, i) => (
              <p key={i} className="text-sm font-medium text-slate-600 animate-in fade-in slide-in-from-bottom-1">{t}</p>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveAssistant;
