
import React from 'react';
import { Medication } from '../types';

interface HealthInsightsProps {
  medications: Medication[];
}

const HealthInsights: React.FC<HealthInsightsProps> = ({ medications }) => {
  // Logic to simulate ML prediction results based on the medication list
  const hasInteractions = medications.length > 1;
  const adherenceScore = 85; // Simulated ML score

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="bg-gradient-to-r from-indigo-600 to-blue-500 p-8 rounded-3xl text-white shadow-xl">
        <h2 className="text-3xl font-black mb-2">Smart Insights</h2>
        <p className="opacity-90 font-medium">Predictive analysis powered by our ML model.</p>
      </header>

      <section className="grid grid-cols-1 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Adherence Score</h3>
            <span className="text-2xl">📈</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-black text-blue-600">{adherenceScore}%</span>
            <span className="text-slate-400 font-bold mb-1">Probability</span>
          </div>
          <p className="mt-4 text-sm text-slate-500 font-medium">
            Based on your history, you are likely to stay on track this week. Great job!
          </p>
        </div>

        <div className={`p-6 rounded-3xl border shadow-sm ${hasInteractions ? 'bg-orange-50 border-orange-100' : 'bg-green-50 border-green-100'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Drug Interaction Alert</h3>
            <span className="text-2xl">{hasInteractions ? '⚠️' : '✅'}</span>
          </div>
          <p className={`text-sm font-medium ${hasInteractions ? 'text-orange-700' : 'text-green-700'}`}>
            {hasInteractions 
              ? "Our ML model detected a potential mild interaction between your current medications. Consult your doctor."
              : "No drug-to-drug interactions detected based on our dataset analysis."}
          </p>
        </div>
      </section>

      <section>
        <h3 className="text-xl font-bold text-slate-800 mb-4">Risk Factors</h3>
        <div className="space-y-3">
          {['Dosage Consistency', 'Timing Accuracy', 'Supply Level'].map((factor, i) => (
            <div key={i} className="bg-white p-4 rounded-2xl flex items-center justify-between border border-slate-100">
              <span className="font-bold text-slate-700">{factor}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div key={s} className={`w-2 h-6 rounded-full ${s <= 4 ? 'bg-blue-500' : 'bg-slate-100'}`}></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HealthInsights;
