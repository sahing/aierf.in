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
  const heroTitle = siteSettings?.heroTitle || 'Empowering Higher Education & Student Credit Card Admissions';
  const heroSubtitle = siteSettings?.heroSubtitle || 'Angel Institute provides direct college admission guidance, WBSCC loan support, and career counseling for Nursing, Medical, Engineering, Pharmacy, and Management streams.';
  const helplinePhone = siteSettings?.helplinePhone || '+91 81161 31986';
  const heroImage = siteSettings?.heroImageUrl || 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1200&q=80';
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
              <span>Empowering Students Since 2012 • 13+ Years of Excellence</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.18]">
              {heroTitle}
            </h1>

            {/* Pillar Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-xs font-semibold text-blue-200">
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-amber-400" /> Education Loans
              </span>
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-400" /> Scholarships
              </span>
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-cyan-400" /> Admissions
              </span>
              <span className="bg-blue-900/60 border border-blue-700/50 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-purple-400" /> Career Guidance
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
                <span>Apply for Counselling</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenGallery}
                className="bg-blue-900/80 hover:bg-blue-800/90 text-blue-100 border border-blue-600/60 text-sm font-semibold px-5 py-3.5 rounded-xl transition-all flex items-center gap-2"
              >
                <ImageIcon className="w-4 h-4 text-amber-300" />
                <span>Campus & Media Gallery</span>
              </button>

              <button
                onClick={onExploreCourses}
                className="bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-semibold px-5 py-3.5 rounded-xl transition-all"
              >
                Explore Courses
              </button>
            </div>

            {/* Trust Checklist Quick Strip */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 border-t border-slate-800/80 max-w-xl mx-auto lg:mx-0">
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Government Registered Organization</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>5000+ Successful Students Guided</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>WB Student Credit Card & Bank Loans</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>100+ Partner Universities & Colleges</span>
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
                    Angel Institute Portal
                  </h3>
                  <p className="text-xs text-slate-400">Complete Educational Guidance & Financial Support</p>
                </div>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-500/30">
                  ACTIVE 2026
                </span>
              </div>

              {/* Quick Services Showcase Cards */}
              <div className="space-y-3">
                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Education Loan & WB Student Credit Card</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">Full paperwork, EMI guidance, and coordination with Nationalized & Private Banks.</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Scholarship Guidance</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">Swami Vivekananda (SVMCM), Aikyashree, NSP, Minority, and Merit grant support.</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Admission Support</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">Medical (MBBS), Nursing, B.Tech, MBA, Law, Pharmacy & Paramedical admissions.</p>
                  </div>
                </div>
              </div>

              {/* Direct Call Strip */}
              <div className="bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-transparent p-4 rounded-xl border border-amber-500/30 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase font-bold text-amber-300 tracking-wider">Direct Helpline</p>
                  <a href="tel:+918116131986" className="text-sm font-extrabold text-white hover:text-amber-300 transition-colors">
                    +91 81161 31986
                  </a>
                </div>
                <a
                  href="tel:+918116131986"
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 p-2.5 rounded-lg shadow-xs transition-transform hover:scale-105"
                  aria-label="Call Angel Institute"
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
