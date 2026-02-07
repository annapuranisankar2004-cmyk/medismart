
import React, { useState } from 'react';
import { Medication, Language } from '../types';
import { translations } from '../translations';

interface MedicationCardProps {
  med: Medication;
  onTake: (id: string) => void;
  onDelete?: (id: string) => void;
  language: Language;
}

const MedicationCard: React.FC<MedicationCardProps> = ({ med, onTake, onDelete, language }) => {
  const t = translations[language];
  const [taking, setTaking] = useState(false);
  const isLow = med.remainingPills <= 5;

  const handleTake = () => {
    setTaking(true);
    setTimeout(() => {
      onTake(med.id);
      setTaking(false);
    }, 600);
  };

  return (
    <div className={`bg-white rounded-[32px] p-6 mb-4 shadow-sm border border-slate-100 transition-all ${taking ? 'scale-95 opacity-50' : 'hover:shadow-md'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">{med.name}</h3>
            {onDelete && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(med.id);
                }}
                className="w-10 h-10 bg-slate-50 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full flex items-center justify-center transition-all"
              >
                🗑️
              </button>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-bold text-sm uppercase tracking-wider">{med.dosage}</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter ${
              med.category === 'Heart' ? 'bg-red-100 text-red-600' :
              med.category === 'Diabetes' ? 'bg-blue-100 text-blue-600' :
              med.category === 'Pain' ? 'bg-orange-100 text-orange-600' :
              'bg-green-100 text-green-600'
            }`}>
              {med.category}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
          <div className="flex items-center text-slate-400 text-[10px] font-black uppercase mb-1">
            <span className="mr-1">⏰</span> Times
          </div>
          <div className="text-slate-700 font-bold text-sm">{med.time.join(', ')}</div>
        </div>
        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
          <div className="flex items-center text-slate-400 text-[10px] font-black uppercase mb-1">
            <span className="mr-1">💊</span> {t.stock}
          </div>
          <div className={`text-sm font-bold ${isLow ? 'text-orange-600' : 'text-slate-700'}`}>
            {med.remainingPills} / {med.totalPills} {t.remaining}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center mb-2">
          <div className="flex-1 bg-slate-100 h-3 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${isLow ? 'bg-orange-500' : 'bg-blue-600'}`} 
              style={{ width: `${(med.remainingPills / (med.totalPills || 30)) * 100}%` }}
            ></div>
          </div>
        </div>
        <p className="text-slate-500 text-sm font-medium leading-tight">
          <span className="font-black text-slate-800 mr-1">Note:</span> {med.instructions}
        </p>
      </div>

      <button
        onClick={handleTake}
        disabled={med.remainingPills <= 0 || taking}
        className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 active:scale-95 disabled:bg-slate-200 transition-all flex items-center justify-center space-x-2 relative"
      >
        {taking ? (
          <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        ) : (
          <>
            <span className="text-xl">🥛</span>
            <span>{t.mark_taken}</span>
          </>
        )}
      </button>
    </div>
  );
};

export default MedicationCard;
