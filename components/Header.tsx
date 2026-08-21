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
  Moon,
  Megaphone
} from 'lucide-react';

import { SiteSettings } from '../lib/storage';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAdmin: () => void;
  onOpenStudentPortal?: () => void;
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
  onOpenStudentPortal,
  onOpenCounselingModal,
  newQueriesCount,
  siteSettings,
  onToggleTheme,
  themeMode = 'light',
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const phone = siteSettings?.helplinePhone || '+91 77974 30255';
  const email = siteSettings?.helplineEmail || 'careerliftplacement@gmail.com';
  const rawWa = siteSettings?.whatsappNumber || siteSettings?.helplinePhone || '917797430255';
  const waPhone = rawWa.replace(/[^0-9]/g, '');
  const announcement = siteSettings?.announcementBar || 'Career Lift Consultancy • Lifting Careers, Empowering Future';
  const instituteName = siteSettings?.instituteName || 'Career Lift Consultancy';
  const instituteTagline = siteSettings?.instituteTagline || 'LIFTING CAREERS, EMPOWERING FUTURE';

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'jobs', label: 'Job Openings', badge: 'Hiring' },
    { id: 'courses', label: 'Courses & Admissions' },
    { id: 'services', label: 'Services & Loans' },
    { id: 'about', label: 'About Us' },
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
    <header className={`sticky top-0 z-40 shadow-xs transition-colors ${
      themeMode === 'dark' ? 'bg-slate-900 text-white border-b border-slate-800' : 'bg-white text-slate-900 border-b border-slate-100'
    }`}>
      {/* Top Bar for Contact & Dynamic Scrolling Marquee Notice */}
      <div className="bg-slate-950 text-slate-200 text-xs py-1.5 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 shrink-0">
            <a href={`tel:${phone.split('/')[0].trim()}`} className="flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-amber-400 transition-colors hidden md:flex">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>{email}</span>
            </a>
          </div>

          {/* Dynamic Scrolling Marquee Ticker */}
          <div className="flex-1 max-w-xl md:max-w-2xl overflow-hidden relative mx-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded-full px-3 text-amber-300 flex items-center shrink">
            <span className="bg-amber-500 text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 mr-2 flex items-center gap-1 shadow-xs">
              <Megaphone className="w-3 h-3 text-slate-950" />
              <span>Urgent Notice</span>
            </span>
            <div className="overflow-hidden w-full relative">
              <div className="animate-marquee-scroll text-[11px] font-bold text-amber-200 hover:text-white transition-colors cursor-pointer">
                {announcement}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">

            {/* Theme Toggle Button Top Bar */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                title={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle Theme"
              >
                {themeMode === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-amber-300 font-bold">Light ☀️</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-300" />
                    <span className="text-slate-300 font-bold">Dark 🌙</span>
                  </>
                )}
              </button>
            )}

            {onOpenStudentPortal && (
              <button
                onClick={onOpenStudentPortal}
                className="bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                title="Open Student & Job Seeker Portal"
              >
                <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                <span>Student / Job Portal</span>
              </button>
            )}

            <button
              onClick={onOpenAdmin}
              className="bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700/60 text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
              title="Admin & Staff Login Portal"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Login</span>
              {newQueriesCount > 0 && (
                <span className="bg-amber-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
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
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-white p-0.5 shadow-md shadow-blue-900/10 group-hover:scale-105 transition-transform border border-blue-100 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo2.jpeg" alt="Career Lift Consultancy Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-extrabold text-lg tracking-tight leading-none transition-colors ${
                themeMode === 'dark' ? 'text-white group-hover:text-amber-400' : 'text-slate-900 group-hover:text-blue-700'
              }`}>
                {instituteName}
              </span>
            </div>
            <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider mt-0.5">
              {instituteTagline}
            </p>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className={`hidden md:flex items-center gap-1 p-1.5 rounded-xl border transition-colors ${
          themeMode === 'dark' ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-50/80 border-slate-200/60'
        }`}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : themeMode === 'dark' 
                      ? 'text-slate-300 hover:text-white hover:bg-slate-700' 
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
            href={`https://wa.me/${waPhone}?text=Hello%20${encodeURIComponent(instituteName)},%20I%20am%20looking%20for%20job%20placement%20and%20admission%20guidance.`}
            target="_blank"
            rel="noopener noreferrer"
            className={`border text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors ${
              themeMode === 'dark'
                ? 'border-emerald-500 text-emerald-400 hover:bg-emerald-950/50'
                : 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
            <span>WhatsApp</span>
          </a>

          <button
            onClick={onOpenCounselingModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>Apply Now</span>
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="md:hidden flex items-center gap-2">
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-lg bg-slate-800 text-slate-200 border border-slate-700"
              aria-label="Toggle Mobile Theme"
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-400" />}
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg ${themeMode === 'dark' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'}`}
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
              href="https://wa.me/917797430255?text=Hello%20Career%20Lift%20Consultancy,%20I%20need%20counselling."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold py-2 rounded-xl flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Support (+91 77974 30255)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
