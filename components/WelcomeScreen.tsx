
import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
  onDemoStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, onDemoStart }) => {
  const features = [
    { 
      icon: '⏰', 
      title: 'Smart Reminders', 
      desc: 'Intelligent alerts that adapt to your schedule.',
      color: 'bg-blue-500',
      shadow: 'shadow-blue-100'
    },
    { 
      icon: '🗣️', 
      title: 'Voice Help', 
      desc: 'Natural AI conversations to guide your health.',
      color: 'bg-indigo-500',
      shadow: 'shadow-indigo-100'
    },
    { 
      icon: '🔐', 
      title: 'Family Sync', 
      desc: 'Securely notify loved ones about your doses.',
      color: 'bg-teal-500',
      shadow: 'shadow-teal-100'
    },
  ];

  return (
    <div className="relative flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-blue-400/20 rounded-full blur-[80px] animate-pulse"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-indigo-400/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      <div className="absolute top-[40%] right-[10%] w-40 h-40 bg-teal-400/10 rounded-full blur-[60px] animate-pulse" style={{ animationDelay: '1s' }}></div>

      <div className="relative z-10 flex-1 flex flex-col items-center px-6 pt-16 overflow-y-auto pb-32">
        {/* Hero Section */}
        <div className="relative mb-10 flex items-center justify-center">
          <div className="absolute inset-0 bg-blue-600/10 rounded-full scale-150 blur-2xl animate-pulse"></div>
          <div className="w-28 h-28 bg-white rounded-[32px] shadow-2xl shadow-blue-200 flex items-center justify-center text-6xl transform rotate-12 hover:rotate-0 transition-transform duration-500">
            💊
          </div>
        </div>
        
        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter leading-none text-center">
          Smart<span className="text-blue-600">Med</span>
        </h1>
        <p className="text-lg text-slate-500 font-bold mb-12 max-w-[280px] text-center leading-tight">
          AI-Powered Care for Independent Living.
        </p>

        {/* Bento Grid Features */}
        <div className="grid grid-cols-1 gap-4 w-full">
          {features.map((f, i) => (
            <div 
              key={i} 
              className={`group flex items-center p-5 bg-white rounded-3xl border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 active:scale-95`}
              style={{ animationDelay: `${i * 150}ms` }}
            >
              <div className={`w-14 h-14 ${f.color} ${f.shadow} rounded-2xl flex items-center justify-center text-2xl shadow-lg mr-5 flex-shrink-0 group-hover:scale-110 transition-transform`}>
                {f.icon}
              </div>
              <div className="text-left">
                <h3 className="font-black text-slate-800 text-lg leading-tight">{f.title}</h3>
                <p className="text-sm text-slate-400 font-bold leading-tight mt-1">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats / Trust Banner */}
        <div className="mt-10 flex items-center gap-6 opacity-60">
            <div className="text-center">
                <div className="text-xl font-black text-slate-800">99%</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Reliability</div>
            </div>
            <div className="w-px h-8 bg-slate-200"></div>
            <div className="text-center">
                <div className="text-xl font-black text-slate-800">24/7</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Support</div>
            </div>
            <div className="w-px h-8 bg-slate-200"></div>
            <div className="text-center">
                <div className="text-xl font-black text-slate-800">AI</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Native</div>
            </div>
        </div>
      </div>
      
      {/* Fixed Action Area */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent z-20">
        <div className="max-w-lg mx-auto space-y-4">
          <button 
            onClick={onStart}
            className="w-full bg-blue-600 text-white font-black py-6 rounded-[30px] shadow-2xl shadow-blue-300 text-2xl active:scale-[0.98] transition-all flex items-center justify-center space-x-3 group relative overflow-hidden"
          >
            <span className="relative z-10">Get Started Now</span>
            <span className="relative z-10 text-xl group-hover:translate-x-2 transition-transform">→</span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 transition-opacity"></div>
          </button>

          <button 
            onClick={onDemoStart}
            className="w-full bg-white/80 backdrop-blur-md text-slate-700 border-2 border-slate-100 font-black py-4 rounded-[26px] text-lg active:scale-[0.98] transition-all flex items-center justify-center space-x-2 hover:bg-white hover:border-blue-100"
          >
            <span>👤 Try Demo Mode</span>
          </button>
          
          <p className="text-center text-slate-400 font-black text-[10px] uppercase tracking-[0.2em]">
            Trusted by 500+ Healthcare Providers
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
