import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { User, Year, Department, UserRole } from '@/types';
import collegeLogo from '@/assets/college-logo.png';
import loginBg from '@/assets/login-bg.jpeg';
import { Mail, Lock, LogIn, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import AnnouncementPopup from '@/components/AnnouncementPopup';

const inputClass =
  'w-full pl-10 pr-4 py-3.5 rounded-xl bg-white/10 backdrop-blur-sm text-white text-sm placeholder:text-white/50 border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary transition-all';

export default function LoginScreen() {
  const { setUser, setCurrentScreen } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Seed default users on first load
  useEffect(() => {
    const seedOnce = async () => {
      const seeded = localStorage.getItem('ckcet_seeded');
      if (seeded) return;
      setSeeding(true);
      try {
        await supabase.functions.invoke('student-login', {
          body: { action: 'seed' },
        });
        localStorage.setItem('ckcet_seeded', '1');
      } catch (e) {
        console.error('Seed failed:', e);
      }
      setSeeding(false);
    };
    seedOnce();
  }, []);

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('student-login', {
        body: { action: 'login', email: email.trim(), password: password.trim() },
      });

      if (fnError || !data?.success) {
        setError(data?.error || 'Invalid Email or Password');
        setLoading(false);
        return;
      }

      const u = data.user;
      setUser({
        id: u.id,
        fullName: u.name,
        email: u.email,
        year: u.year as Year,
        department: u.department as Department,
        role: u.role as UserRole,
      });
      setCurrentScreen('menu');
    } catch (e: any) {
      setError('Connection error. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <AnnouncementPopup />
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${loginBg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <div className="flex flex-col items-center pt-12 pb-6 px-6">
          <div className="w-20 h-20 rounded-full bg-white p-1 shadow-lg mb-4 overflow-hidden">
            <img src={collegeLogo} alt="CKCET Logo" className="w-full h-full object-contain rounded-full" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome Back! 👋</h1>
          <p className="text-primary text-sm mt-1 font-medium">Sign in to order your meals</p>
        </div>

        {/* Form */}
        <div className="flex-1 px-6 pb-8 space-y-5 max-w-md mx-auto w-full">
          {error && (
            <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm px-4 py-3 rounded-xl text-center">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={inputClass}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputClass}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading || seeding}
            className="w-full py-3.5 rounded-xl gradient-primary text-white font-bold text-base shadow-button hover:opacity-90 active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
            {loading ? 'Verifying...' : seeding ? 'Setting up...' : 'Login'}
          </button>

          {/* QR Scan */}
          <div className="text-center pt-2">
            <button
              onClick={() => setCurrentScreen('qr-scan')}
              className="w-full py-3 rounded-xl border-2 border-white/30 text-white font-bold text-sm hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center gap-2 backdrop-blur-sm"
            >
              📷 Scan QR to Login
            </button>
          </div>

          <div className="text-center">
            <button onClick={() => setCurrentScreen('owner-login')} className="text-sm text-white/60 hover:text-primary transition-colors">
              Owner Login →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
