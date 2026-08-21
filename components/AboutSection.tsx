'use client';

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Heart, 
  ShieldCheck, 
  Users, 
  Target, 
  Award,
  CheckCircle2,
  FileCheck,
  TrendingUp,
  GraduationCap
} from 'lucide-react';
import { getStoredSiteSettings, SiteSettings } from '../lib/storage';

interface AboutSectionProps {
  siteSettings?: SiteSettings;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

export default function AboutSection({ siteSettings: propSettings, sectionTitle, sectionSubtitle }: AboutSectionProps) {
  const [settings, setSettings] = useState<SiteSettings | undefined>(propSettings);

  useEffect(() => {
    if (!propSettings) {
      setSettings(getStoredSiteSettings());
    } else {
      setSettings(propSettings);
    }
  }, [propSettings]);

  const instituteName = settings?.instituteName || 'Career Lift Consultancy';

  const commitments = [
    { title: 'Educational Equality', desc: 'Ensuring every deserving student accesses quality higher education regardless of financial background.', icon: Heart },
    { title: 'Ethical Counselling', desc: 'Zero false promises. Transparent information on university recognition, fees, and career outcomes.', icon: ShieldCheck },
    { title: 'Transparent Services', desc: 'Clear documentation, official fee receipts, and direct university seat confirmation.', icon: FileCheck },
    { title: 'Student & Career Success', desc: 'Long-term support from initial application through graduation and job placement launch.', icon: TrendingUp },
    { title: 'Continuous Support', desc: 'Dedicated career consultants standing by for job seekers, parents, and students at every stage.', icon: Users }
  ];

  const strengths = [
    { title: 'Experienced Consultants', desc: 'Professional guidance for higher education and job recruitment.' },
    { title: 'Financial Guidance', desc: 'Education loan and West Bengal Student Credit Card experts.' },
    { title: 'Job Placement Network', desc: 'Direct connections with top healthcare, IT, and hospitality employers.' },
    { title: 'Documentation Experts', desc: 'Accurate paperwork, resume building, and bonafide certification support.' },
    { title: 'Personalized Career Roadmaps', desc: 'Tailored guidance to match your skills with market opportunities.' }
  ];

  return (
    <section id="about" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Why We Exist Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
              About {instituteName}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {sectionTitle || 'Why We Exist & Our Founding Vision'}
            </h2>
            
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl text-slate-800 text-xs sm:text-sm leading-relaxed font-medium">
              {sectionSubtitle || '"Many talented job seekers and students miss out on great opportunities due to lack of proper guidance, financial awareness, and verified placement connections."'}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong>{instituteName}</strong> was established as a Government Registered Consultancy to remove these systemic barriers. We provide trusted, end-to-end educational counselling, scholarship guidance, and direct recruitment placement under one unified portal.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-2xl font-black text-blue-800">Govt Regd</p>
                <p className="text-xs text-slate-600 font-semibold mt-0.5">Verified Consultancy</p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-2xl font-black text-emerald-800">100% Free</p>
                <p className="text-xs text-slate-600 font-semibold mt-0.5">Initial Guidance</p>
              </div>
            </div>
          </div>

          {/* Right Box: Our Strengths */}
          <div className="lg:col-span-6 bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center gap-2 text-amber-400">
              <Award className="w-5 h-5" />
              <h3 className="text-lg font-extrabold text-white">Our Core Strengths</h3>
            </div>

            <div className="space-y-3">
              {strengths.map((str, idx) => (
                <div key={idx} className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{str.title}</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">{str.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Our Commitment Section */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Our Unwavering Commitment
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Guiding principles that define how we serve every job candidate, student, and parent.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {commitments.map((com, idx) => {
              const Icon = com.icon;
              return (
                <div key={idx} className="bg-slate-50 hover:bg-blue-50/50 p-5 rounded-2xl border border-slate-200 text-center transition-all">
                  <div className="w-10 h-10 mx-auto rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-extrabold text-slate-900 mb-1">{com.title}</h4>
                  <p className="text-[11px] text-slate-600 leading-snug">{com.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
