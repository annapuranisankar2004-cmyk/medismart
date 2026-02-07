
import React from 'react';
import { AppTab, Language } from '../types';
import { translations } from '../translations';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  hideNav?: boolean;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onVoiceFeedback?: (text: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  onTabChange, 
  hideNav = false, 
  language, 
  onLanguageChange,
  onVoiceFeedback
}) => {
  const t = translations[language];

  const navItems = [
    { id: AppTab.DASHBOARD, label: t.home, icon: '🏠', speak: t.speak_home },
    { id: AppTab.SCHEDULE, label: t.pills, icon: '💊', speak: t.speak_pills },
    { id: AppTab.AI_ASSISTANT, label: t.ai_assistant, icon: '🤖', speak: t.speak_ai_assistant },
    { id: AppTab.INSIGHTS, label: t.insights, icon: '📊', speak: t.speak_insights },
    { id: AppTab.LIVE_CHAT, label: t.voice, icon: '🗣️', speak: t.speak_ai_assistant },
    { id: AppTab.SETTINGS, label: t.setup, icon: '⚙️', speak: t.speak_setup },
  ];

  const handleTabClick = (item: any) => {
    onTabChange(item.id);
    if (onVoiceFeedback && item.speak) {
      onVoiceFeedback(item.speak);
    }
  };

  if (hideNav) return <div className="flex flex-col h-screen max-w-lg mx-auto bg-slate-50 overflow-hidden">{children}</div>;

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-slate-50 shadow-xl overflow-hidden border-x border-slate-200">
      <header className="bg-blue-600 pt-6 pb-8 px-6 text-white text-center shadow-lg relative z-10 rounded-b-[40px]">
        <div className="flex justify-between items-center mb-2">
          <div className="w-10"></div>
          <h1 className="text-2xl font-black tracking-tight">{t.app_title}</h1>
          <select 
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="bg-blue-700 text-[10px] font-black uppercase px-2 py-1 rounded-lg border-none focus:ring-1 focus:ring-blue-300 outline-none"
          >
            <option value={Language.EN}>EN</option>
            <option value={Language.TA}>TA</option>
            <option value={Language.HI}>HI</option>
            <option value={Language.ES}>ES</option>
          </select>
        </div>
        <p className="text-blue-100 text-[10px] font-bold tracking-widest uppercase">{t.active_status}</p>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-32">
        {children}
      </main>

      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[96%] max-w-[480px] bg-white/95 backdrop-blur-2xl border border-slate-100 rounded-[32px] flex justify-between p-1.5 shadow-2xl z-20">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item)}
            className={`flex flex-col items-center justify-center flex-1 py-3 px-0.5 rounded-2xl transition-all duration-300 ${
              activeTab === item.id 
              ? 'text-blue-600 bg-blue-50/80 scale-105' 
              : 'text-slate-400 hover:bg-slate-50'
            }`}
          >
            <span className="text-xl mb-1">{item.icon}</span>
            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-tighter text-center leading-none px-0.5">
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
