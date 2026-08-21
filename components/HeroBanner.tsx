'use client';

import React from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  PhoneCall, 
  ShieldCheck, 
  Award, 
  BookOpen, 
  Landmark, 
  ArrowRight,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';

import { SiteSettings } from '../lib/storage';

interface HeroBannerProps {
  onOpenCounselingModal: () => void;
  onExploreCourses: () => void;
  onOpenGallery: () => void;
  siteSettings?: SiteSettings;
}

export default function HeroBanner({
  onOpenCounselingModal,
  onExploreCourses,
  onOpenGallery,
  siteSettings,
}: HeroBannerProps) {
  const heroTitle = siteSettings?.heroTitle || 'Lifting Careers, Empowering Your Future';
  const heroSubtitle = siteSettings?.heroSubtitle || 'Career Lift Consultancy provides direct college admission guidance, WBSCC loan support, and recruitment placement services for Job Seekers and Students.';
  const helplinePhone = siteSettings?.helplinePhone || '+91 77974 30255';
  const rawHeroImage = siteSettings?.heroImageUrl || '/logo.jpeg';
  const heroImage = rawHeroImage.startsWith('http://') || rawHeroImage.startsWith('https://') || rawHeroImage.startsWith('/') || rawHeroImage.startsWith('data:')
    ? rawHeroImage
    : `/${rawHeroImage}`;
  const accent = siteSettings?.primaryAccentColor || 'blue';

  const accentStyles = {
    blue: 'from-slate-900 via-blue-950 to-slate-900',
    emerald: 'from-slate-900 via-emerald-950 to-slate-900',
    indigo: 'from-slate-900 via-indigo-950 to-slate-900',
    amber: 'from-slate-900 via-amber-950 to-slate-900',
    rose: 'from-slate-900 via-rose-950 to-slate-900',
    slate: 'from-slate-950 via-slate-900 to-slate-950',
  }[accent] || 'from-slate-900 via-blue-950 to-slate-900';

  return (
    <section className={`relative overflow-hidden bg-gradient-to-b ${accentStyles} text-white py-16 md:py-24 border-b border-slate-800`}>
      {/* Background Decorative Pattern & Hero Image Layer */}
      <div 
        className="absolute inset-0 opacity-15 bg-cover bg-center pointer-events-none mix-blend-overlay"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
      
      {/* Ambient Gradient Glows */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Top Pill Tag */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-amber-400/10 border border-amber-500/30 px-3.5 py-1.5 rounded-full text-amber-300 text-xs font-semibold">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Career Lift Consultancy • Recruitment & Educational Guidance</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.18]">
              {heroTitle}
            </h1>

            {/* Pillar Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-xs font-semibold text-blue-200">
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Job Placement
              </span>
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-emerald-400" /> WB Student Credit Card
              </span>
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-cyan-400" /> College Admissions
              </span>
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-purple-400" /> Career Counselling
              </span>
            </div>

            {/* Detailed Subheading Copy */}
            <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {heroSubtitle}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={onOpenCounselingModal}
                className="bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-sm font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Apply for Jobs / Counselling</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreCourses}
                className="bg-blue-900/80 hover:bg-blue-800/90 text-blue-100 border border-blue-600/60 text-sm font-semibold px-5 py-3.5 rounded-xl transition-all flex items-center gap-2"
              >
                <GraduationCap className="w-4 h-4 text-amber-300" />
                <span>Explore Courses & Jobs</span>
              </button>
            </div>

            {/* Trust Checklist Quick Strip */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 border-t border-slate-800/80 max-w-xl mx-auto lg:mx-0">
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Urgent Hiring & Recruitment Drive</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Transparent Candidate Placement</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>WB Student Credit Card & Loan Support</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Top Hospital & MNC Employer Partners</span>
              </div>
            </div>

          </div>

          {/* Right Card Feature Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="bg-gradient-to-br from-slate-800/90 to-blue-950/90 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-slate-700/80 shadow-2xl space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-400" />
                    Career Lift Portal
                  </h3>
                  <p className="text-xs text-slate-400">Recruitment Placement & Admissions</p>
                </div>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-500/30">
                  ACTIVE HIRING 2026
                </span>
              </div>

              {/* Quick Services Showcase Cards */}
              <div className="space-y-3">
                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Urgent Job Placements</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">Healthcare/Nursing, BPO Customer Support, IT, Hospitality, and Accounts positions.</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">WBSCC Education Loan Assistance</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">Complete paper documentation and bank tracking for West Bengal Student Credit Card.</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Direct College Admissions</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">Medical (MBBS), Nursing (B.Sc/GNM), B.Tech, MBA, Law & Paramedical streams.</p>
                  </div>
                </div>
              </div>

              {/* Direct Call Strip */}
              <div className="bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-transparent p-4 rounded-xl border border-amber-500/30 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase font-bold text-amber-300 tracking-wider">Direct Helpline</p>
                  <a href={`tel:${helplinePhone.replace(/[^0-9+]/g, '')}`} className="text-sm font-extrabold text-white hover:text-amber-300 transition-colors">
                    {helplinePhone}
                  </a>
                </div>
                <a
                  href={`tel:${helplinePhone.replace(/[^0-9+]/g, '')}`}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 p-2.5 rounded-lg shadow-xs transition-transform hover:scale-105"
                  aria-label="Call Career Lift Consultancy"
                >
                  <PhoneCall className="w-4 h-4" />
                </a>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
