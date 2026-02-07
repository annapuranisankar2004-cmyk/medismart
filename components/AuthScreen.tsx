
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types.ts';

interface AuthScreenProps {
  onLogin: (data: UserProfile) => void;
  onDemoLogin: () => void;
  onBackToWelcome?: () => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onDemoLogin, onBackToWelcome }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    phone: '',
    email: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/health', { 
          method: 'GET',
          signal: AbortSignal.timeout(1000)
        });
        if (res.ok) setServerStatus('online');
        else setServerStatus('offline');
      } catch (err) {
        setServerStatus('offline');
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleSendOtp = async () => {
    const { name, age, phone, email } = formData;
    if (!name || !age || !phone || !email) {
      setError("Please fill in all fields.");
      return;
    }
    
    // If offline, bypass server and go to dashboard
    if (serverStatus === 'offline') {
      onLogin({
        ...formData,
        timestamp: new Date().toISOString()
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          age: parseInt(formData.age, 10)
        }),
        signal: AbortSignal.timeout(3000)
      });
      
      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        setUserId(data.user_id);
        setOtpSent(true);
      } else {
        setError(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setError("Backend unreachable. Entering Offline Mode...");
      setTimeout(() => {
        onLogin({ ...formData, timestamp: new Date().toISOString() });
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otp.length < 4) return;
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, otp }),
        signal: AbortSignal.timeout(3000)
      });
      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        onLogin({ 
          ...data.user, 
          timestamp: new Date().toISOString() 
        });
      } else {
        setError(data.message || "Invalid code. Please check your SMS.");
      }
    } catch (err) {
      setError("Connection lost. Switching to Local Mode.");
      onLogin({ ...formData, timestamp: new Date().toISOString() });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      <div className="bg-white px-6 pt-12 pb-6 border-b border-slate-100 relative">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            {onBackToWelcome && (
              <button 
                onClick={onBackToWelcome}
                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 transition-all active:scale-90"
              >
                ←
              </button>
            )}
            <span className="text-xs font-black uppercase tracking-widest text-blue-600">
              {serverStatus === 'offline' ? 'Local Mode Active' : (otpSent ? 'Step 2 of 2' : 'Step 1 of 2')}
            </span>
          </div>
          <div className="flex gap-1">
            <div className={`h-1.5 w-8 rounded-full ${!otpSent ? 'bg-blue-600' : 'bg-green-500'}`}></div>
            <div className={`h-1.5 w-8 rounded-full ${otpSent ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
          </div>
        </div>
        <h2 className="text-3xl font-black text-slate-900 mt-2">
          {otpSent ? 'Verify Phone' : 'Profile Setup'}
        </h2>
        
        <div className="absolute top-4 right-6 flex items-center space-x-2">
          <div className={`w-2.5 h-2.5 rounded-full ${
            serverStatus === 'online' ? 'bg-green-500 animate-pulse' : 
            serverStatus === 'offline' ? 'bg-orange-400' : 'bg-slate-300'
          }`}></div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            {serverStatus === 'offline' ? 'Browser Only' : serverStatus}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {serverStatus === 'offline' && !error && (
          <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl text-orange-700 text-xs font-bold">
            Note: Flask Backend (app.py) is not running. 
            The app will save your data to the browser instead.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm font-bold flex items-center space-x-3 animate-in fade-in slide-in-from-top-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {!otpSent ? (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-5">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">👤</span>
                <input name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold" />
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🎂</span>
                <input name="age" type="number" value={formData.age} onChange={handleChange} placeholder="Age" className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold" />
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">📱</span>
                <input name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="+91 XXXX XXX XXX" className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold" />
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">✉️</span>
                <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email" className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none text-lg font-bold" />
              </div>
            </div>
            
            <button 
              disabled={loading} 
              onClick={handleSendOtp} 
              className={`w-full ${serverStatus === 'offline' ? 'bg-orange-500' : 'bg-blue-600'} text-white font-bold py-5 rounded-3xl text-xl shadow-lg active:scale-95 transition-all disabled:bg-slate-300 flex items-center justify-center space-x-2`}
            >
              {loading ? (
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>{serverStatus === 'offline' ? 'Start in Local Mode' : 'Verify via SMS'}</span>
                  <span>➔</span>
                </>
              )}
            </button>
            <button onClick={onDemoLogin} className="w-full py-4 text-slate-400 font-bold hover:text-blue-600 transition-colors underline decoration-slate-200">Skip to Demo Dashboard</button>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center">
              <div className="inline-flex p-4 bg-blue-100 rounded-full text-4xl mb-4">💬</div>
              <p className="text-slate-600">Enter the code sent to <strong className="text-slate-900">{formData.phone}</strong></p>
            </div>
            <div className="flex gap-4 justify-center">
              {[0, 1, 2, 3].map((i) => (
                <input 
                  key={i} 
                  type="text" 
                  maxLength={1} 
                  className="w-16 h-20 text-center text-4xl font-black bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-600 outline-none shadow-sm" 
                  value={otp[i] || ''} 
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    const newOtp = otp.split('');
                    newOtp[i] = val;
                    const final = newOtp.join('');
                    setOtp(final);
                    if (val && i < 3) {
                      const next = e.target.nextElementSibling as HTMLInputElement;
                      next?.focus();
                    }
                  }} 
                />
              ))}
            </div>
            <div className="space-y-4">
              <button disabled={loading || otp.length < 4} onClick={handleVerify} className="w-full bg-blue-600 text-white font-bold py-5 rounded-3xl text-xl shadow-lg shadow-blue-200 active:scale-95 transition-all disabled:bg-slate-200">
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
              <button onClick={() => { setOtpSent(false); setOtp(''); }} className="w-full text-slate-500 font-bold py-2 hover:text-blue-600 flex items-center justify-center space-x-2">
                <span>←</span><span>Incorrect Number?</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;
