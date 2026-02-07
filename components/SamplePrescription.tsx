
import React from 'react';

interface SamplePrescriptionProps {
  onClose: () => void;
  patientName?: string;
}

const SamplePrescription: React.FC<SamplePrescriptionProps> = ({ onClose, patientName }) => {
  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in duration-300">
        <div className="bg-blue-600 p-5 text-white flex justify-between items-center">
          <div>
            <h3 className="font-black uppercase tracking-widest text-sm">Demo Asset</h3>
            <p className="text-[10px] font-bold opacity-80 uppercase">Official Medical Record Template</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-xl transition-colors">✕</button>
        </div>
        
        <div className="p-10 bg-white text-slate-800 font-serif leading-relaxed relative overflow-hidden">
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
            <span className="text-[200px] font-black rotate-12">SMARTMED</span>
          </div>

          {/* Header */}
          <div className="border-b-4 border-blue-600 pb-6 mb-8 flex justify-between items-start relative z-10">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">H</div>
                <h1 className="text-2xl font-black text-blue-900 tracking-tighter">CITY CARE GENERAL HOSPITAL</h1>
              </div>
              <p className="text-[11px] font-sans font-bold text-slate-500 uppercase tracking-widest">Department of Internal Medicine • Cardiology Wing</p>
              <div className="mt-2 text-[10px] font-sans text-slate-400 font-bold uppercase">
                <p>Clinic ID: CCGH-2024-9981 • Reg: 88273-A</p>
              </div>
            </div>
            <div className="text-right text-[11px] font-sans text-slate-500 font-bold">
              <p>122nd Avenue, Mount Road</p>
              <p>Chennai, TN - 600002</p>
              <p className="text-blue-600 mt-1">Ph: +91 44 2828 0000</p>
            </div>
          </div>

          {/* Patient Info Bar */}
          <div className="mb-8 p-4 bg-slate-50 rounded-xl font-sans text-sm flex justify-between border border-slate-100">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase">Patient Name</p>
              <p className="text-slate-900 font-bold text-lg">{patientName || 'Shri. Ramesh Kumar'}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-400 text-[10px] font-black uppercase">Prescribed Date</p>
              <p className="text-slate-900 font-bold">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>

          <div className="text-6xl font-black text-blue-600 mb-6 italic opacity-20">Rx</div>

          {/* Medication Table Look */}
          <div className="space-y-8 mb-16 relative z-10">
            <div className="border-l-8 border-blue-600 pl-6">
              <h2 className="text-xl font-bold text-slate-900">1. Tab. Atorvastatin 20mg</h2>
              <p className="text-xs text-slate-500 font-sans font-bold uppercase mt-1">Dosage: 1-0-0 (Morning)</p>
              <p className="text-sm font-medium text-slate-600 font-sans mt-2 italic">Take one tablet daily at bedtime. Do not consume grapefruit juice with this medication.</p>
              <div className="flex items-center mt-3 space-x-4">
                 <span className="bg-blue-50 text-blue-600 text-[10px] px-2 py-1 rounded font-black uppercase">Qty: 30 Tablets</span>
                 <span className="bg-slate-50 text-slate-500 text-[10px] px-2 py-1 rounded font-black uppercase">Route: Oral</span>
              </div>
            </div>

            <div className="border-l-8 border-indigo-600 pl-6">
              <h2 className="text-xl font-bold text-slate-900">2. Tab. Metformin 500mg (SR)</h2>
              <p className="text-xs text-slate-500 font-sans font-bold uppercase mt-1">Dosage: 1-0-1 (Morning / Night)</p>
              <p className="text-sm font-medium text-slate-600 font-sans mt-2 italic">Take after meals with a full glass of water. Monitor blood sugar levels regularly.</p>
              <div className="flex items-center mt-3 space-x-4">
                 <span className="bg-indigo-50 text-indigo-600 text-[10px] px-2 py-1 rounded font-black uppercase">Qty: 60 Tablets</span>
                 <span className="bg-slate-50 text-slate-500 text-[10px] px-2 py-1 rounded font-black uppercase">Route: Oral</span>
              </div>
            </div>
          </div>

          {/* Footer with Seal and QR */}
          <div className="flex justify-between items-end border-t-2 border-slate-100 pt-8 mt-12 relative">
            {/* Fake QR Code */}
            <div className="w-20 h-20 bg-slate-50 border border-slate-200 p-1 flex flex-wrap gap-0.5 opacity-50">
              {Array.from({ length: 64 }).map((_, i) => (
                <div key={i} className={`w-1.5 h-1.5 ${Math.random() > 0.5 ? 'bg-slate-800' : 'bg-transparent'}`}></div>
              ))}
            </div>

            {/* Official Stamp Overlay */}
            <div className="absolute right-32 bottom-20 w-32 h-32 border-4 border-red-500/30 rounded-full flex items-center justify-center -rotate-12 pointer-events-none">
              <div className="text-center text-red-500/40 font-black uppercase leading-tight">
                <div className="text-[10px]">Verified By</div>
                <div className="text-lg">SMARTMED</div>
                <div className="text-[8px] tracking-widest">AI SCAN ENGINE</div>
              </div>
            </div>

            <div className="text-center">
              <div className="italic font-serif text-blue-900 text-xl mb-1 px-4 border-b border-slate-400 inline-block min-w-[150px]">
                Dr. Aruna Krishnan
              </div>
              <p className="text-[9px] font-sans font-black text-slate-400 uppercase tracking-widest">MD (Cardio), DNB, FACC</p>
              <p className="text-[9px] font-sans font-bold text-slate-300 uppercase tracking-tighter">Electronic Signature Certified</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-6 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 bg-white border-2 border-slate-200 py-4 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-colors active:scale-95"
          >
            Close
          </button>
          <button 
            onClick={() => window.print()}
            className="flex-1 bg-blue-600 py-4 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 active:scale-95"
          >
            Print for Guide 🖨️
          </button>
        </div>
      </div>
    </div>
  );
};

export default SamplePrescription;
