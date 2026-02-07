
import React, { useState } from 'react';
import { Medication } from '../types';

interface MedicationFormProps {
  initialData?: Partial<Medication>;
  onSave: (med: Omit<Medication, 'id' | 'remainingPills'>) => void;
  onCancel: () => void;
}

const MedicationForm: React.FC<MedicationFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    dosage: initialData?.dosage || '',
    instructions: initialData?.instructions || '',
    category: initialData?.category || 'Other',
    totalPills: initialData?.totalPills || 30,
    frequency: initialData?.frequency || 'Daily',
  });

  const [times, setTimes] = useState<string[]>(initialData?.time || ['09:00']);

  const handleAddTime = () => {
    setTimes([...times, '12:00']);
  };

  const handleRemoveTime = (index: number) => {
    if (times.length > 1) {
      setTimes(times.filter((_, i) => i !== index));
    }
  };

  const handleTimeChange = (index: number, value: string) => {
    const newTimes = [...times];
    newTimes[index] = value;
    setTimes(newTimes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert("Medicine name is required.");
    
    onSave({
      ...formData,
      time: times,
      category: formData.category as Medication['category']
    });
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Medication Details</h2>
        <button onClick={onCancel} className="text-slate-400 font-bold">Cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase mb-2">Medicine Name</label>
          <input
            required
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold"
            placeholder="e.g. Aspirin"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase mb-2">Dosage</label>
            <input
              value={formData.dosage}
              onChange={e => setFormData({ ...formData, dosage: e.target.value })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold"
              placeholder="e.g. 500mg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase mb-2">Total Pills</label>
            <input
              type="number"
              value={formData.totalPills}
              onChange={e => setFormData({ ...formData, totalPills: parseInt(e.target.value) || 0 })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase mb-2">Instructions</label>
          <textarea
            value={formData.instructions}
            onChange={e => setFormData({ ...formData, instructions: e.target.value })}
            className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold h-24 resize-none"
            placeholder="e.g. Take after meal"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase mb-2">When to take?</label>
          <div className="space-y-3">
            {times.map((time, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="time"
                  value={time}
                  onChange={e => handleTimeChange(idx, e.target.value)}
                  className="flex-1 p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold"
                />
                {times.length > 1 && (
                  <button 
                    type="button"
                    onClick={() => handleRemoveTime(idx)}
                    className="p-4 text-red-500 bg-red-50 rounded-2xl font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button 
              type="button"
              onClick={handleAddTime}
              className="w-full py-3 border-2 border-dashed border-slate-200 text-slate-500 font-bold rounded-2xl hover:bg-slate-50 transition-colors"
            >
              + Add Another Time
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase mb-2">Category</label>
          <select
            value={formData.category}
            // Fixed type error by casting e.target.value to Medication['category']
            onChange={e => setFormData({ ...formData, category: e.target.value as Medication['category'] })}
            className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold"
          >
            <option value="Pain">Pain</option>
            <option value="Heart">Heart</option>
            <option value="Diabetes">Diabetes</option>
            <option value="Vitamin">Vitamin</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-bold py-5 rounded-3xl shadow-xl shadow-blue-100 text-xl active:scale-95 transition-all"
        >
          Save Medication
        </button>
      </form>
    </div>
  );
};

export default MedicationForm;
