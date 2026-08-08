'use client';

import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Sparkles, 
  LayoutDashboard, 
  GraduationCap, 
  Menu, 
  X, 
  ShieldCheck,
  MessageSquare,
  Lock,
  Sun,
  Moon
} from 'lucide-react';

import { SiteSettings } from '../lib/storage';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAdmin: () => void;
  onOpenCounselingModal: () => void;
  newQueriesCount: number;
  siteSettings?: SiteSettings;
  onToggleTheme?: () => void;
  themeMode?: 'light' | 'dark';
}

export default function Header({
  activeTab,
  setActiveTab,
  onOpenAdmin,
  onOpenCounselingModal,
  newQueriesCount,
  siteSettings,
  onToggleTheme,
  themeMode = 'light',
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const phone = siteSettings?.helplinePhone || '+91 81161 31986';
  const email = siteSettings?.helplineEmail || 'info@aierf.in';
  const announcement = siteSettings?.announcementBar || 'Govt Registered Welfare Org • Estd. 2012';
  const instituteName = siteSettings?.instituteName || 'Angel Institute (AIERF)';
  const instituteTagline = siteSettings?.instituteTagline || 'Educational Research & Foundation';

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'services', label: 'Services & Loans' },
    { id: 'courses', label: 'Courses & Careers' },
    { id: 'gallery', label: 'Campus Gallery', badge: 'HD Media' },
    { id: 'contact', label: 'Contact Us' },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs border-b border-slate-100">
      {/* Top Bar for Contact & Trust Info */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <a href={`tel:${phone.split('/')[0].trim()}`} className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-amber-400 transition-colors hidden md:flex">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>{email}</span>
            </a>
            <div className="flex items-center gap-1.5 text-slate-300 hidden lg:flex">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Mon - Sat: 10:00 AM - 6:00 PM</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-medium px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 max-w-xs truncate">
              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{announcement}</span>
            </span>

            {/* Theme Toggle Button Top Bar */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 transition-colors shrink-0"
                title={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle Theme"
              >
                {themeMode === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline text-amber-300">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-300" />
                    <span className="hidden sm:inline text-slate-300">Dark</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={onOpenAdmin}
              className="bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700/60 text-[11px] font-normal px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
              title="Sign In or Register Staff Account"
            >
              <Lock className="w-3 h-3 text-slate-400" />
              <span className="text-slate-300">Sign In</span>
              <span className="text-slate-500 text-[10px]">/</span>
              <span className="text-slate-400 font-normal">Sign Up</span>
              {newQueriesCount > 0 && (
                <span className="bg-slate-700 text-slate-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full border border-slate-600">
                  {newQueriesCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Navigation */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white shadow-md shadow-blue-900/10 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-slate-900 tracking-tight leading-none group-hover:text-blue-700 transition-colors">
                {instituteName}
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 tracking-normal mt-0.5">
              {instituteTagline}
            </p>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-50/80 p-1.5 rounded-xl border border-slate-200/60">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
                {item.badge && (
                  <span className="ml-1.5 text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Header Action CTAs */}
        <div className="hidden lg:flex items-center gap-2.5">
          <a
            href="https://wa.me/918116131986?text=Hello%20Angel%20Institute,%20I%20need%20educational%20counselling%20and%20loan/scholarship%20guidance."
            target="_blank"
            rel="noopener noreferrer"
            className="border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp</span>
          </a>

          <button
            onClick={onOpenCounselingModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>Apply for Counselling</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={onOpenAdmin}
            className="bg-slate-800/90 text-slate-300 border border-slate-700/70 text-[11px] font-normal px-2.5 py-1.5 rounded-lg flex items-center gap-1 hover:bg-slate-700 transition-colors"
          >
            <Lock className="w-3 h-3 text-slate-400" />
            <span>Login / Signup</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 text-white border-t border-slate-800 px-4 py-4 space-y-3">
          <div className="grid grid-cols-1 gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between ${
                  activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            {onToggleTheme && (
              <button
                onClick={() => {
                  onToggleTheme();
                }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold py-2 px-3 rounded-xl flex items-center justify-between border border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-2">
                  {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-400" />}
                  <span>Appearance Theme</span>
                </div>
                <span className="text-xs bg-slate-900 px-2.5 py-1 rounded-lg text-amber-300 font-bold uppercase tracking-wider">
                  {themeMode === 'dark' ? 'Dark Mode 🌙' : 'Light Mode ☀️'}
                </span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCounselingModal();
              }}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold py-2.5 rounded-xl flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply for Counselling</span>
            </button>

            <a
              href="https://wa.me/918116131986?text=Hello%20Angel%20Institute,%20I%20need%20counselling."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold py-2 rounded-xl flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Support (+91 81161 31986)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
