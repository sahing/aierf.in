'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle,
  LogIn,
  Check
} from 'lucide-react';
import { saveAdminSession, getCustomAdminUsername, getCustomAdminPassword, isPasswordChanged } from '../lib/authStorage';

interface AdminLoginFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function AdminLoginForm({ onSuccess, onCancel }: AdminLoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleQuickDemoFill = () => {
    setUsername(getCustomAdminUsername() || 'admin');
    setPassword(getCustomAdminPassword() || 'angel@admin2026');
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    if (!username.trim() || !password) {
      setErrorMessage('Please enter both username and password.');
      setLoading(false);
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
          username: username.trim(),
          password,
          customAdminUsername: customUsername,
          customAdminPassword: customPassword,
          passwordChanged,
        }),
      });

      const data = await res.json();

      if (data.success && data.token) {
        saveAdminSession({
          token: data.token,
          user: {
            ...data.user,
            mustChangePassword: data.mustChangePassword || data.user?.mustChangePassword || false,
          },
        });
        setSuccessMessage('Authentication successful! Opening Admin Panel...');
        setTimeout(() => {
          onSuccess();
        }, 500);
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
    <div className="bg-slate-900/95 backdrop-blur-md rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-700 shadow-2xl text-white relative">
      <div className="text-center space-y-2 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center mx-auto shadow-md">
          <ShieldCheck className="w-7 h-7 text-slate-950" />
        </div>
        <h2 className="text-xl font-extrabold tracking-tight text-white">
          Admin & Staff Portal Login
        </h2>
        <p className="text-xs text-slate-400">
          Management Portal for Student Inquiries, Leads & Course Listings
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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

        <div>
          <label className="block text-[11px] font-semibold text-slate-300 mb-1">
            Username *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin or counsellor_username"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-400 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-300 mb-1">
            Password *
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 pl-9 pr-10 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-400 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-300 flex items-center justify-between gap-2">
          <div>
            <span className="font-bold block text-slate-200">Default Demo Credentials</span>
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

        <div className="pt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium py-3 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-slate-950" />
                <span>Log In to Admin</span>
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <Check className="w-3 h-3 text-emerald-400" />
          Encrypted Admin Portal
        </span>
        <span className="text-slate-500 italic">
          Staff & Roles added strictly by Lead Admin
        </span>
      </div>
    </div>
  );
}
