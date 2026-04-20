import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Lock, User, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import collegeLogo from '@/assets/college-logo.png';
import ownerLoginBg from '@/assets/owner-login-bg.webp';
import AnnouncementPopup from '@/components/AnnouncementPopup';

const OWNER_USERNAME = 'admin';
const OWNER_PASSWORD = 'canteen123';

export default function OwnerLoginScreen() {
  const { setCurrentScreen } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (username === OWNER_USERNAME && password === OWNER_PASSWORD) {
      setCurrentScreen('owner-dashboard');
    } else {
      setError('Invalid credentials. Try admin / canteen123');
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <AnnouncementPopup />
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${ownerLoginBg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />

      {/* Back button */}
      <button
        onClick={() => setCurrentScreen('login')}
        className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
      >
        <ArrowLeft className="w-5 h-5 text-white" />
      </button>

      <div className="relative z-10 flex flex-col items-center pt-16 pb-8 px-6">
        <div className="w-20 h-20 rounded-full bg-white p-1 shadow-header mb-4 overflow-hidden">
          <img src={collegeLogo} alt="Logo" className="w-full h-full object-contain rounded-full" />
        </div>
        <h1 className="text-xl font-bold text-white">CKCET Canteen</h1>
        <p className="text-sky-300 text-sm mt-1">Owner Dashboard</p>
        <div className="mt-3 bg-white/15 rounded-xl px-4 py-1.5">
          <p className="text-white/80 text-xs font-medium">🔐 Restricted Access</p>
        </div>
      </div>

      <div className="relative z-10 flex-1 bg-white rounded-t-3xl px-6 pt-8 pb-10 shadow-2xl">
        <h2 className="text-xl font-bold text-foreground mb-1">Owner Login</h2>
        <p className="text-muted-foreground text-sm mb-6">Manage orders and canteen operations</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-semibold text-foreground mb-1.5">Username</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }}
              placeholder="Enter username"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-foreground mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter password"
              className="w-full pl-10 pr-10 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          onClick={handleLogin}
          className="w-full py-3.5 rounded-xl gradient-primary text-white font-bold text-base shadow-button hover:opacity-90 active:scale-95 transition-all"
        >
          Login as Owner
        </button>

        <div className="mt-4 bg-muted rounded-xl p-3 text-center">
          <p className="text-xs text-muted-foreground">Demo: username <strong>admin</strong> / password <strong>canteen123</strong></p>
        </div>
      </div>
    </div>
  );
}
