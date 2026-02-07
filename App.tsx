
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout.tsx';
import MedicationCard from './components/MedicationCard.tsx';
import AIAssistant from './components/AIAssistant.tsx';
import LiveAssistant from './components/LiveAssistant.tsx';
import WelcomeScreen from './components/WelcomeScreen.tsx';
import AuthScreen from './components/AuthScreen.tsx';
import PrescriptionScanner from './components/PrescriptionScanner.tsx';
import MedicationForm from './components/MedicationForm.tsx';
import HealthInsights from './components/HealthInsights.tsx';
import DatabaseInspector from './components/DatabaseInspector.tsx';
import { Medication, AppTab, UserProfile, Language } from './types.ts';
import { translations } from './translations.ts';
import { speakResponse, decode, decodeAudioData } from './services/geminiService.ts';
import { storageService } from './services/storageService.ts';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.WELCOME);
  const [language, setLanguage] = useState<Language>(Language.EN);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [editingMed, setEditingMed] = useState<Partial<Medication> | null>(null);
  const [loading, setLoading] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [quotaWarning, setQuotaWarning] = useState(false);
  const [hasPaidKey, setHasPaidKey] = useState(false);

  const t = translations[language];

  useEffect(() => {
    if (isLoggedIn) {
      loadMeds();
      checkKeyStatus();
    }
  }, [isLoggedIn, isDemo]);

  const checkKeyStatus = async () => {
    try {
      // @ts-ignore
      const selected = await window.aistudio?.hasSelectedApiKey();
      setHasPaidKey(!!selected);
    } catch (e) {
      console.warn("Key status check not available");
    }
  };

  const handleOpenKeyDialog = async () => {
    try {
      // @ts-ignore
      await window.aistudio?.openSelectKey();
      setHasPaidKey(true);
      setQuotaWarning(false);
    } catch (e) {
      console.error("Failed to open key dialog", e);
    }
  };

  const loadMeds = async () => {
    setLoading(true);
    const data = await storageService.getAllMedications();
    setMeds(data);
    setLoading(false);
  };

  const playVoice = async (text: string) => {
    if (!isVoiceEnabled) return;
    try {
      const audioBase64 = await speakResponse(text);
      if (audioBase64 === "QUOTA_EXHAUSTED") {
        setQuotaWarning(true);
        return;
      }
      if (audioBase64) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const audioData = decode(audioBase64);
        const audioBuffer = await decodeAudioData(audioData, audioContext, 24000, 1);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start(0);
      }
    } catch (e) {
      console.error("Voice playback error:", e);
    }
  };

  const handleVoiceAction = (type: 'scan' | 'ai' | 'manual' | 'sample') => {
    if (type === 'scan') {
      playVoice(t.speak_new_scan);
      setIsScanning(true);
    } else if (type === 'manual') {
      playVoice(t.speak_manual_add);
      setEditingMed({});
    } else if (type === 'sample') {
      const sampleMed: Omit<Medication, 'id' | 'remainingPills'> = {
        name: 'Atorvastatin',
        dosage: '20mg',
        time: ['22:00'],
        frequency: 'Daily',
        instructions: 'Take one tablet daily at bedtime.',
        totalPills: 30,
        category: 'Heart'
      };
      handleAddMedication(sampleMed);
      playVoice("Sample medicine Atorvastatin added.");
    } else {
      playVoice(t.speak_ai_assistant);
      setActiveTab(AppTab.AI_ASSISTANT);
    }
  };

  const handleTakeMed = async (id: string) => {
    const updatedMeds = meds.map(m => {
      if (m.id === id) {
        const updated = { ...m, remainingPills: Math.max(0, m.remainingPills - 1), lastTaken: new Date().toISOString() };
        storageService.updateLocalCache(updated);
        return updated;
      }
      return m;
    });
    setMeds(updatedMeds);
    playVoice("Medication taken.");
  };

  const handleAddMedication = async (newMed: Omit<Medication, 'id' | 'remainingPills'>) => {
    setLoading(true);
    const saved = await storageService.saveMedication({ ...newMed, remainingPills: newMed.totalPills });
    if (saved) setMeds(prev => [...prev, saved]);
    setLoading(false);
    setEditingMed(null);
  };

  const handleDeleteMed = async (id: string) => {
    if (confirm("Remove this medication?")) {
      await storageService.deleteMedication(id);
      setMeds(prev => prev.filter(m => m.id !== id));
      playVoice("Medication removed.");
    }
  };

  const stats = useMemo(() => {
    const lowStockCount = meds.filter(m => m.remainingPills <= 5).length;
    const dosesTodayCount = meds.reduce((acc, m) => acc + m.time.length, 0);
    return {
      total: meds.length,
      lowStock: lowStockCount,
      today: dosesTodayCount
    };
  }, [meds]);

  const renderContent = () => {
    if (!isLoggedIn) {
      return activeTab === AppTab.AUTH 
        ? <AuthScreen 
            onLogin={(d) => { setUser(d); setIsLoggedIn(true); setActiveTab(AppTab.DASHBOARD); }} 
            onDemoLogin={() => { setIsDemo(true); setIsLoggedIn(true); setActiveTab(AppTab.DASHBOARD); }} 
            onBackToWelcome={() => setActiveTab(AppTab.WELCOME)}
          />
        : <WelcomeScreen 
            onStart={() => setActiveTab(AppTab.AUTH)} 
            onDemoStart={() => { setIsDemo(true); setIsLoggedIn(true); setActiveTab(AppTab.DASHBOARD); }} 
          />;
    }

    if (isScanning) return <PrescriptionScanner onResult={(d) => { setIsScanning(false); setEditingMed(d); }} onCancel={() => setIsScanning(false)} patientName={user?.name} />;
    if (editingMed) return <MedicationForm initialData={editingMed} onSave={handleAddMedication} onCancel={() => setEditingMed(null)} />;

    switch (activeTab) {
      case AppTab.DASHBOARD:
        return (
          <div className="space-y-6">
            <section className="bg-white p-8 rounded-[40px] shadow-xl border border-blue-50">
               <h2 className="text-3xl font-black text-slate-900 mb-1">{t.welcome}, {user?.name.split(' ')[0] || 'User'}!</h2>
               <p className="text-slate-500 font-medium">{t.health_motto}</p>
            </section>
            
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white p-4 rounded-[30px] border border-blue-100 flex flex-col items-center text-center shadow-sm">
                <span className="text-2xl font-black text-blue-600">{stats.total}</span>
                <span className="text-[9px] font-black uppercase text-slate-400 mt-1">{t.total_meds}</span>
              </div>
              <div className={`p-4 rounded-[30px] border flex flex-col items-center text-center shadow-sm ${stats.lowStock > 0 ? 'bg-orange-50 border-orange-200' : 'bg-white border-slate-100'}`}>
                <span className={`text-2xl font-black ${stats.lowStock > 0 ? 'text-orange-600' : 'text-slate-400'}`}>{stats.lowStock}</span>
                <span className="text-[9px] font-black uppercase text-slate-400 mt-1">{t.low_stock_alert}</span>
              </div>
              <div className="bg-white p-4 rounded-[30px] border border-blue-100 flex flex-col items-center text-center shadow-sm">
                <span className="text-2xl font-black text-emerald-600">{stats.today}</span>
                <span className="text-[9px] font-black uppercase text-slate-400 mt-1">{t.doses_today}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button onClick={() => handleVoiceAction('scan')} className="w-full bg-blue-600 text-white p-6 rounded-[35px] shadow-2xl text-xl font-bold flex items-center justify-between group active:scale-95 transition-all">
                <span>📸 {t.new_scan}</span>
                <span className="group-hover:translate-x-1 transition-transform">➔</span>
              </button>
            </div>
            
            <section>
              <h2 className="text-xl font-bold text-slate-800 mb-4 px-2">{t.next_dose}</h2>
              {meds.length > 0 ? <MedicationCard med={meds[meds.length - 1]} onTake={handleTakeMed} language={language} onDelete={handleDeleteMed} /> : (
                <div className="bg-white/50 p-10 rounded-[35px] border border-dashed border-slate-200 text-center">
                  <span className="text-4xl block mb-2 opacity-30">💊</span>
                  <p className="text-slate-400 font-bold">{t.no_meds}</p>
                </div>
              )}
            </section>
          </div>
        );

      case AppTab.SCHEDULE:
        return (
          <div className="space-y-6">
            <header className="px-2">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">{t.my_cabinet}</h2>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Manage All Medications</p>
            </header>
            <div className="space-y-4">
              {meds.length > 0 ? meds.map(m => (
                <MedicationCard key={m.id} med={m} onTake={handleTakeMed} language={language} onDelete={handleDeleteMed} />
              )) : (
                <div className="bg-white/50 p-16 rounded-[40px] border border-dashed border-slate-200 text-center">
                   <p className="text-slate-400 font-bold mb-4">{t.no_meds}</p>
                   <button onClick={() => handleVoiceAction('manual')} className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold">Add One Now</button>
                </div>
              )}
            </div>
            <div className="h-20" />
          </div>
        );

      case AppTab.INSIGHTS:
        return <HealthInsights medications={meds} />;

      case AppTab.AI_ASSISTANT: return <AIAssistant language={language} />;
      case AppTab.LIVE_CHAT: return <LiveAssistant language={language} />;
      
      case AppTab.SETTINGS:
        return (
          <div className="space-y-6 p-4">
            <h2 className="text-2xl font-black text-slate-800">{t.setup}</h2>
            
            <div className="bg-orange-50 p-6 rounded-3xl border border-orange-200">
              <p className="text-xs font-black uppercase text-orange-600 mb-4">Connection & Quota</p>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700">API Account</span>
                  <span className={`text-[10px] font-black px-2 py-1 rounded ${hasPaidKey ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                    {hasPaidKey ? 'PAID KEY ACTIVE' : 'FREE TIER (LOW QUOTA)'}
                  </span>
                </div>
                {!hasPaidKey && (
                  <button onClick={handleOpenKeyDialog} className="w-full bg-orange-500 text-white font-bold py-3 rounded-2xl shadow-lg active:scale-95 transition-all">
                    Upgrade to Paid API Key
                  </button>
                )}
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="block text-center text-[10px] text-blue-500 font-bold uppercase tracking-widest">
                  How to setup billing ↗
                </a>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <p className="text-xs font-black uppercase text-slate-400 mb-4">Accessibility</p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Voice Feedback</span>
                <button onClick={() => setIsVoiceEnabled(!isVoiceEnabled)} className={`w-14 h-8 rounded-full relative transition-colors ${isVoiceEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}>
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${isVoiceEnabled ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <p className="text-xs font-black uppercase text-slate-400 mb-4">System</p>
              <button onClick={() => setShowInspector(true)} className="w-full text-left font-bold text-slate-700 flex justify-between items-center py-2">
                <span>View Raw Database Records</span>
                <span>➔</span>
              </button>
            </div>

            <button onClick={() => { setIsLoggedIn(false); setIsDemo(false); setUser(null); setActiveTab(AppTab.WELCOME); }} className="w-full bg-red-50 text-red-600 font-bold py-4 rounded-2xl">Logout</button>
          </div>
        );
      default: return null;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} hideNav={!isLoggedIn} language={language} onLanguageChange={setLanguage} onVoiceFeedback={playVoice}>
      {quotaWarning && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[120] bg-red-600 text-white p-5 rounded-3xl shadow-2xl animate-in slide-in-from-top flex flex-col items-center text-center space-y-3 w-[90%] max-w-sm">
          <span className="text-3xl">⚠️</span>
          <div>
            <p className="font-black text-sm">GEMINI QUOTA EXCEEDED</p>
            <p className="text-xs opacity-80 leading-tight">You've hit the rate limit for the free tier. Switch to your own API key to continue.</p>
          </div>
          <div className="flex gap-2 w-full">
            <button onClick={() => setQuotaWarning(false)} className="flex-1 bg-white/20 py-2 rounded-xl text-xs font-bold">Later</button>
            <button onClick={handleOpenKeyDialog} className="flex-2 bg-white text-red-600 py-2 px-4 rounded-xl text-xs font-black">Upgrade Now</button>
          </div>
        </div>
      )}
      {showInspector && <DatabaseInspector medications={meds} onClose={() => setShowInspector(false)} />}
      {renderContent()}
    </Layout>
  );
};

export default App;
