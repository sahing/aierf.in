'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  KeyRound, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Check, 
  AlertCircle,
  LogIn,
  Layers,
  ArrowRight
} from 'lucide-react';
import { saveAdminSession, getCustomAdminUsername, getCustomAdminPassword, isPasswordChanged } from '../lib/authStorage';

interface AdminLoginFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function AdminLoginForm({ onSuccess, onCancel }: AdminLoginFormProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [authMethod, setAuthMethod] = useState<'built-in' | 'clerk'>('built-in');
  
  // Login & Registration state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('angel@admin2026');
  const [role, setRole] = useState('Administrator');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleQuickDemoFill = () => {
    setUsername(getCustomAdminUsername() || 'admin');
    setPassword(getCustomAdminPassword() || 'angel@admin2026');
    setRole('Administrator');
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    if (mode === 'signup') {
      if (!username || !password || !fullName || !email) {
        setErrorMessage('Please fill in all required registration fields.');
        setLoading(false);
        return;
      }

      saveAdminSession({
        token: `clc_staff_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        user: {
          username: username.trim().toLowerCase(),
          role,
          name: fullName,
          email,
          authenticatedAt: new Date().toISOString(),
          mustChangePassword: false,
        },
      });

      setSuccessMessage('Staff account registered successfully! Redirecting...');
      setTimeout(() => {
        onSuccess();
      }, 800);
      return;
    }

    try {
      const customUsername = getCustomAdminUsername();
      const customPassword = getCustomAdminPassword();
      const passwordChanged = isPasswordChanged();
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          customAdminUsername: customUsername,
          customAdminPassword: customPassword,
          passwordChanged,
          role,
        }),
      });

      const data = await res.json();

      if (data.success && data.token) {
        saveAdminSession({
          token: data.token,
          user: {
            ...data.user,
            role,
            mustChangePassword: data.mustChangePassword || data.user?.mustChangePassword || false,
          },
        });
        onSuccess();
      } else {
        setErrorMessage(data.error || 'Invalid credentials. Please verify username and password.');
      }
    } catch (err) {
      setErrorMessage('Server connection error. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl p-6 md:p-8 max-w-md w-full border border-slate-700 shadow-2xl text-white relative">
      <div className="text-center space-y-2 mb-5">
        <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center mx-auto shadow-inner">
          <ShieldCheck className="w-6 h-6 text-slate-300" />
        </div>
        <h2 className="text-xl font-extrabold tracking-tight text-white">
          {mode === 'login' ? 'Admin Portal Login' : 'Register Staff Account'}
        </h2>
        <p className="text-xs text-slate-400">
          Management Portal for Student Inquiries, Leads & Course Listing
        </p>
      </div>

      {/* Login / Signup Segment Toggle */}
      <div className="grid grid-cols-2 gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700 mb-4 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMessage('');
            setSuccessMessage('');
          }}
          className={`py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            mode === 'login'
              ? 'bg-slate-700 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Login</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setErrorMessage('');
            setSuccessMessage('');
          }}
          className={`py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            mode === 'signup'
              ? 'bg-slate-700 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Sign Up</span>
        </button>
      </div>

      {/* Secondary Provider Switch (Built-In / Clerk) */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-4 px-1">
        <span>Auth Mode:</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAuthMethod('built-in')}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              authMethod === 'built-in' ? 'bg-slate-700 text-slate-200' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Built-in Free
          </button>
          <button
            type="button"
            onClick={() => setAuthMethod('clerk')}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              authMethod === 'clerk' ? 'bg-purple-900/60 text-purple-300' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Clerk SSO
          </button>
        </div>
      </div>

      {authMethod === 'built-in' ? (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {errorMessage && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs p-3 rounded-xl flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Dr. Sahin Ahmed"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Official Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="counsellor@aierf.in"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-slate-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Username *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin or staff_counsellor"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-slate-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-10 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-slate-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Access Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-slate-500"
            >
              <option value="Administrator">Administrator (Full Access)</option>
              <option value="Senior Counsellor">Senior Counsellor (Lead Management)</option>
              <option value="Academic Director">Academic Director (Course & Admission Control)</option>
            </select>
          </div>

          {mode === 'login' && (
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-2.5 text-xs text-slate-300 flex items-center justify-between gap-2">
              <div>
                <span className="font-bold block text-slate-200">Default Credentials</span>
                <span className="text-[11px] text-slate-400 font-mono">admin / angel@admin2026</span>
              </div>
              <button
                type="button"
                onClick={handleQuickDemoFill}
                className="bg-slate-700 hover:bg-slate-600 text-white font-medium px-2.5 py-1 rounded-lg text-[11px] transition-colors whitespace-nowrap"
              >
                Auto Fill
              </button>
            </div>
          )}

          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium py-2.5 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-colors border border-slate-700 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-slate-400" />
                  <span>{mode === 'login' ? 'Log In' : 'Create Account'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="bg-purple-900/30 border border-purple-500/30 rounded-xl p-4 text-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-purple-300 font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Clerk Authentication Enabled</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              To use Clerk SaaS Authentication with OAuth (Google, GitHub, SAML) or passwordless magic links, declare <code className="bg-slate-800 px-1 py-0.5 rounded text-amber-300">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> in environment variables.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAuthMethod('built-in')}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 border border-slate-700"
          >
            <span>Switch to Built-in Login / Signup</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <Check className="w-3 h-3 text-emerald-400" />
          Encrypted Admin Portal
        </span>
        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          className="text-slate-400 hover:text-slate-200 underline"
        >
          {mode === 'login' ? 'Need an account? Sign Up' : 'Already registered? Login'}
        </button>
      </div>
    </div>
  );
}
