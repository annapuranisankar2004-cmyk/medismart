
import React, { useState, useRef, useEffect } from 'react';
import { analyzeMedicineImage, getHealthAdvice, speakResponse, decode, decodeAudioData } from '../services/geminiService';
import { ChatMessage, Language } from '../types';
import { translations } from '../translations';

interface AIAssistantProps {
  language: Language;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ language }) => {
  const t = translations[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'assistant', 
      content: language === Language.TA ? 'வணக்கம்! நான் உங்கள் சுகாதார உதவியாளர். உங்கள் மாத்திரைகளைப் பற்றி என்னிடம் கேட்கலாம்.' : 
               language === Language.HI ? 'नमस्ते! मैं आपका स्वास्थ्य सहायक हूँ। आप मुझसे अपनी दवाइयों के बारे में पूछ सकते हैं।' :
               'Hello! I am your health assistant. You can ask me about your pills.', 
      type: 'text' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Improved scrolling with useEffect to capture content height changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (text?: string) => {
    const query = text || input;
    if (!query.trim()) return;

    const userMsg: ChatMessage = { role: 'user', content: query, type: 'text' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const advice = await getHealthAdvice(query, language);
      const assistantMsg: ChatMessage = { 
        role: 'assistant', 
        content: advice || (language === Language.TA ? 'மன்னிக்கவும், பிழை ஏற்பட்டது.' : 'Sorry, an error occurred.'), 
        type: 'text' 
      };
      setMessages(prev => [...prev, assistantMsg]);
      
      if (advice && advice !== "ERROR_QUOTA") {
        const audioBase64 = await speakResponse(advice);
        if (audioBase64 && audioBase64 !== "QUOTA_EXHAUSTED") playAudio(audioBase64);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const imageUrl = reader.result as string;

      const userMsg: ChatMessage = { 
        role: 'user', 
        content: t.analyzing, 
        type: 'image-analysis', 
        imageUrl 
      };
      setMessages(prev => [...prev, userMsg]);
      setLoading(true);

      try {
        const analysis = await analyzeMedicineImage(base64, language);
        const assistantMsg: ChatMessage = { 
          role: 'assistant', 
          content: analysis === "ERROR_QUOTA" ? "Quota exceeded. Please try again later." : (analysis || 'Analysis failed.'), 
          type: 'text' 
        };
        setMessages(prev => [...prev, assistantMsg]);
        
        if (analysis && analysis !== "ERROR_QUOTA") {
          const audioBase64 = await speakResponse(analysis);
          if (audioBase64 && audioBase64 !== "QUOTA_EXHAUSTED") playAudio(audioBase64);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const playAudio = async (base64: string) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioData = decode(base64);
      const audioBuffer = await decodeAudioData(audioData, audioContext, 24000, 1);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start(0);
    } catch (e) {
      console.error("Audio playback error:", e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex-1 overflow-y-auto space-y-4 p-4 scrollbar-hide">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-2 mt-1 shadow-sm border border-blue-200 flex-shrink-0">
                <span className="text-sm">🤖</span>
              </div>
            )}
            <div className={`max-w-[85%] p-4 rounded-[24px] shadow-sm transition-all hover:shadow-md ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
            }`}>
              {msg.imageUrl && (
                <div className="relative overflow-hidden rounded-2xl mb-3 shadow-inner border border-white/20">
                  <img src={msg.imageUrl} alt="Medicine" className="w-full h-40 object-cover" />
                  <div className="absolute inset-0 bg-blue-500/5"></div>
                </div>
              )}
              <div className="text-[16px] leading-[1.5] font-medium whitespace-pre-line">
                {msg.content}
              </div>
              <div className={`text-[9px] mt-2 font-black uppercase tracking-widest opacity-30 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.role === 'user' ? 'You' : 'Smart Assistant'}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mr-2 mt-1 border border-slate-200 flex-shrink-0">
              <span className="text-sm">🤖</span>
            </div>
            <div className="bg-white border border-slate-100 p-4 rounded-[24px] rounded-tl-none flex items-center space-x-2">
              <div className="flex space-x-1.5">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-duration:1s]"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{t.analyzing}</span>
            </div>
          </div>
        )}

        {messages.length === 1 && !loading && (
          <div className="flex flex-col items-center justify-center mt-12 px-4 space-y-8">
             <div className="text-center animate-in zoom-in duration-500">
               <div className="inline-block p-6 bg-blue-50 rounded-[35px] mb-4 shadow-inner">
                 <span className="text-5xl">💊</span>
               </div>
               <h3 className="text-2xl font-black text-slate-800 tracking-tight">How can I help today?</h3>
               <p className="text-slate-400 font-bold max-w-[240px] mx-auto mt-1 leading-tight">Ask about side effects, dosage, or scan a medicine bottle.</p>
             </div>

             <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
               <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white p-5 rounded-[32px] border border-blue-50 shadow-sm flex flex-col items-center justify-center space-y-3 group active:scale-95 transition-all"
               >
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-2xl group-hover:rotate-12 transition-transform">📸</div>
                  <span className="font-black text-slate-700 text-[10px] uppercase tracking-widest">Identify</span>
               </button>
               
               <button 
                  onClick={() => handleSend("What are common side effects of Metformin?")}
                  className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-3 group active:scale-95 transition-all"
               >
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📋</div>
                  <span className="font-black text-slate-700 text-[10px] uppercase tracking-widest">Side Effects</span>
               </button>
             </div>
          </div>
        )}
        <div ref={chatEndRef} className="h-4" />
      </div>

      <div className="bg-white p-4 pb-12 sm:pb-6 rounded-t-[45px] shadow-[0_-15px_50px_rgba(0,0,0,0.05)] border-t border-slate-100 relative z-30">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide px-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex-shrink-0 flex items-center justify-center text-2xl shadow-lg shadow-blue-200 active:scale-90 transition-all"
          >
            📸
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            className="hidden" 
            accept="image/*" 
            capture="environment"
          />
          <div className="flex gap-2">
            <button onClick={() => handleSend("Tell me healthy eating tips.")} className="px-5 py-3 bg-slate-50 rounded-2xl text-[10px] font-black text-slate-500 hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap transition-all border border-slate-100 uppercase tracking-[0.1em]">Nutrition</button>
            <button onClick={() => handleSend("How to store medication?")} className="px-5 py-3 bg-slate-50 rounded-2xl text-[10px] font-black text-slate-500 hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap transition-all border border-slate-100 uppercase tracking-[0.1em]">Storage</button>
          </div>
        </div>
        
        <div className="flex items-center gap-2 px-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your question..."
              className="w-full p-4.5 pl-6 bg-slate-50 border-2 border-slate-50 rounded-[28px] focus:bg-white focus:border-blue-500 outline-none text-[16px] font-medium transition-all placeholder:text-slate-300"
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="w-14 h-14 bg-blue-600 text-white rounded-[24px] shadow-xl active:scale-90 transition-all disabled:bg-slate-200 flex items-center justify-center group"
          >
            <span className="text-2xl group-hover:translate-x-0.5 transition-transform">➔</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
