
import React from 'react';
import { Medication } from '../types';

interface DatabaseInspectorProps {
  medications: Medication[];
  onClose: () => void;
}

const DatabaseInspector: React.FC<DatabaseInspectorProps> = ({ medications, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col animate-in slide-in-from-bottom duration-500">
      <header className="p-6 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
        <div>
          <h2 className="text-white font-black text-xl flex items-center">
            <span className="mr-2">🗄️</span> DB Storage Explorer
          </h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Raw System Records</p>
        </div>
        <button onClick={onClose} className="w-12 h-12 bg-slate-700 text-white rounded-full flex items-center justify-center font-bold">✕</button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4 font-mono">
        <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">Active Database: SQLite + LocalStorage</span>
            <span className="text-slate-500 text-xs">{medications.length} Records found</span>
          </div>
          
          <div className="space-y-4">
            {medications.length === 0 ? (
              <div className="text-slate-500 italic text-center py-10">No records found in storage.</div>
            ) : (
              medications.map(med => (
                <div key={med.id} className="bg-slate-900 p-4 rounded-xl border border-slate-700 text-xs">
                  <pre className="text-emerald-500 overflow-x-auto">
                    {JSON.stringify(med, null, 2)}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-indigo-900/20 p-6 rounded-2xl border border-indigo-500/20">
          <h3 className="text-indigo-400 font-bold mb-2">Storage Documentation</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            This system uses an asynchronous synchronization pattern. Medications are stored as relational rows in SQLite on the Flask server, and cached as JSON blobs in the browser's LocalStorage for offline resilience.
          </p>
        </div>
      </main>

      <footer className="p-6 bg-slate-800 border-t border-slate-700">
        <button 
          onClick={onClose}
          className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl"
        >
          Return to Dashboard
        </button>
      </footer>
    </div>
  );
};

export default DatabaseInspector;
