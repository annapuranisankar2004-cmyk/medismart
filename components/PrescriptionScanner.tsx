
import React, { useState, useRef } from 'react';
import { extractPrescriptionDetails, extractMedicationFromAudio } from '../services/geminiService';
import { Medication } from '../types';
import SamplePrescription from './SamplePrescription';

interface PrescriptionScannerProps {
  onResult: (med: Partial<Medication>) => void;
  onCancel: () => void;
  patientName?: string;
}

const PrescriptionScanner: React.FC<PrescriptionScannerProps> = ({ onResult, onCancel, patientName }) => {
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showSampleDoc, setShowSampleDoc] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleTrySample = () => {
    setLoading(true);
    setLoadingText("AI Vision Engine: Initializing...");
    setPreview("https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400");
    
    setTimeout(() => {
      setLoadingText("Extracting text layers and doctor's handwriting...");
      setTimeout(() => {
        setLoadingText("Validating drug safety & dosage intervals...");
        setTimeout(() => {
          const sampleMed: Partial<Medication> = {
            name: "Atorvastatin",
            dosage: "20mg",
            frequency: "Daily",
            instructions: "Take 1 tablet daily at bedtime. DO NOT consume grapefruit juice while on this medication.",
            time: ["21:00"],
            category: "Heart",
            totalPills: 30
          };
          onResult(sampleMed);
        }, 800);
      }, 800);
    }, 1000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setPreview(reader.result as string);
      setLoading(true);
      setLoadingText("Gemini AI: Deep scanning prescription...");

      try {
        const data = await extractPrescriptionDetails(base64);
        if (data && data.name) {
          onResult(data);
        } else {
          alert("Could not extract details. Please try a clearer photo.");
          setLoading(false);
          setPreview(null);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setLoading(true);
          setLoadingText("Speech Intelligence: Decoding audio...");
          
          try {
            const data = await extractMedicationFromAudio(base64Audio);
            if (data && data.name) {
              onResult(data);
            } else {
              alert("Could not understand the medication details. Please try again or take a photo.");
              setLoading(false);
            }
          } catch (err) {
            console.error(err);
            setLoading(false);
          }
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error:", err);
      alert("Microphone access is required for voice input.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white p-6 rounded-3xl relative overflow-hidden">
      {showSampleDoc && <SamplePrescription patientName={patientName} onClose={() => setShowSampleDoc(false)} />}
      
      <div className="flex items-center justify-between mb-8 z-10">
        <button 
          onClick={onCancel}
          className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center text-2xl transition-all active:scale-90"
        >
          ←
        </button>
        <div className="flex flex-col items-center">
           <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Project Demo</span>
           <span className="font-black text-blue-400 uppercase tracking-[0.2em] text-[12px]">AI SCAN ENGINE</span>
        </div>
        <div className="w-12 h-12 invisible"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {!preview && !isRecording ? (
          <div className="text-center space-y-6 w-full max-w-xs animate-in fade-in zoom-in duration-300">
            <div className="space-y-2">
              <h2 className="text-4xl font-black">Digital Entry</h2>
              <p className="text-slate-400 font-medium px-4">Bridge the gap between paper prescriptions and digital reminders.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="group flex items-center bg-white/10 hover:bg-white/20 p-5 rounded-3xl border-2 border-dashed border-white/10 transition-all active:scale-95"
              >
                <div className="text-4xl mr-4 bg-white/5 p-3 rounded-2xl group-hover:scale-110 transition-transform">📸</div>
                <div className="text-left">
                  <div className="font-bold text-lg text-white">Vision Scan</div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">OCR + Image Analysis</div>
                </div>
              </button>

              <button 
                onClick={startRecording}
                className="group flex items-center bg-blue-600 hover:bg-blue-500 p-5 rounded-3xl transition-all active:scale-95 shadow-xl shadow-blue-900/30"
              >
                <div className="text-4xl mr-4 bg-white/20 p-3 rounded-2xl group-hover:scale-110 transition-transform">🎙️</div>
                <div className="text-left">
                  <div className="font-bold text-lg text-white">Voice Entry</div>
                  <div className="text-xs text-blue-200 font-bold uppercase tracking-wider">NLP Extraction</div>
                </div>
              </button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-slate-900 px-4 text-slate-500 font-black tracking-[0.3em] text-[9px]">Presentation Kit</span></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setShowSampleDoc(true)}
                  className="bg-slate-800 text-slate-300 border border-slate-700 font-bold py-5 rounded-2xl active:scale-95 transition-all text-[10px] uppercase tracking-widest flex flex-col items-center justify-center"
                >
                  <span className="text-xl mb-1">📋</span>
                  <span>View Doc</span>
                </button>
                <button 
                  onClick={handleTrySample}
                  className="bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 font-bold py-5 rounded-2xl active:scale-95 transition-all text-[10px] uppercase tracking-widest flex flex-col items-center justify-center"
                >
                  <span className="text-xl mb-1">✨</span>
                  <span>Run Demo</span>
                </button>
              </div>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*" 
              capture="environment" 
            />
          </div>
        ) : isRecording ? (
          <div className="text-center space-y-8 animate-in fade-in duration-300">
            <div className="relative">
              <div className="w-40 h-40 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
                <div className="w-32 h-32 bg-red-500 rounded-full flex items-center justify-center animate-pulse shadow-2xl shadow-red-500/40">
                  <span className="text-5xl">🎙️</span>
                </div>
              </div>
              <div className="absolute inset-0 border-4 border-red-500/30 rounded-full animate-ping"></div>
            </div>
            
            <div className="space-y-3">
              <h3 className="text-3xl font-black text-white">Listening...</h3>
              <p className="text-slate-400 px-4 font-medium max-w-xs mx-auto italic">
                "Take Paracetamol 500mg twice a day after lunch and dinner"
              </p>
            </div>

            <button 
              onClick={stopRecording}
              className="w-full bg-white text-slate-900 font-black py-6 rounded-3xl text-xl shadow-2xl active:scale-95 transition-all"
            >
              Finish Recording
            </button>
          </div>
        ) : (
          <div className="w-full max-w-sm relative animate-in fade-in zoom-in text-center">
            <div className="relative inline-block group">
               <img src={preview!} alt="Prescription" className="w-full h-96 object-cover rounded-[40px] border-4 border-white/20 shadow-2xl" />
               <div className="absolute inset-0 border-4 border-blue-500/50 rounded-[40px] animate-pulse"></div>
               <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500 shadow-[0_0_30px_blue] animate-[scan_2.5s_ease-in-out_infinite]"></div>
               
               <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-blue-600/90 backdrop-blur-md px-6 py-2 rounded-full border border-blue-400/50 flex items-center space-x-2">
                 <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-white">AI Vision Engine Processing</span>
               </div>
            </div>
            <p className="mt-8 text-blue-400 font-black text-xl animate-pulse uppercase tracking-[0.2em]">{loadingText || 'Analyzing...'}</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-slate-900/95 z-50 flex flex-col items-center justify-center space-y-8">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-blue-500/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-4 border-4 border-indigo-500/20 border-b-indigo-500 rounded-full animate-spin-slow"></div>
            </div>
            <div className="text-center px-10">
              <p className="font-black text-2xl text-blue-400 mb-2 uppercase tracking-tight">
                {loadingText}
              </p>
              <div className="w-48 h-1 bg-slate-800 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-blue-500 animate-[loading-bar_2s_infinite]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0%, 100% { top: 5% }
          50% { top: 95% }
        }
        @keyframes loading-bar {
          0% { width: 0%; transform: translateX(-100%) }
          100% { width: 100%; transform: translateX(100%) }
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
      `}} />

      <div className="h-12"></div>
    </div>
  );
};

export default PrescriptionScanner;
