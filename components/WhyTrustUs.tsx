'use client';

import React, { useState, useEffect } from 'react';
import { TRUST_FACTORS } from '../lib/data';
import { CheckCircle2, ShieldCheck, HeartHandshake } from 'lucide-react';
import { getStoredSiteSettings, SiteSettings } from '../lib/storage';

interface WhyTrustUsProps {
  siteSettings?: SiteSettings;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

export default function WhyTrustUs({ siteSettings: propSettings, sectionTitle, sectionSubtitle }: WhyTrustUsProps) {
  const [settings, setSettings] = useState<SiteSettings | undefined>(propSettings);

  useEffect(() => {
    if (!propSettings) {
      setSettings(getStoredSiteSettings());
    } else {
      setSettings(propSettings);
    }
  }, [propSettings]);

  const instituteName = settings?.instituteName || 'Career Lift Consultancy';

  return (
    <section className="bg-slate-900 text-white py-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column Text */}
          <div className="lg:col-span-5 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Registered & Verified Support</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {sectionTitle || (
                <>
                  Why Candidates & Parents Trust <br />
                  <span className="text-amber-400">{instituteName}</span>
                </>
              )}
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {sectionSubtitle || 'We eliminate confusion and fake promises by offering government-registered, highly transparent, and ethical educational counselling and recruitment placement services.'}
            </p>

            <div className="pt-2">
              <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700/80 flex items-center gap-3">
                <HeartHandshake className="w-8 h-8 text-amber-400 shrink-0" />
                <div className="text-left">
                  <p className="text-xs font-bold text-white">100% Transparent Services</p>
                  <p className="text-[11px] text-slate-300">No hidden fees, verified job placements, and direct bank loan guidance.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Grid Badges */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {TRUST_FACTORS.map((factor, index) => (
                <div 
                  key={index}
                  className="bg-slate-800/90 hover:bg-slate-800 p-4 rounded-xl border border-slate-700/80 hover:border-amber-400/50 transition-all flex items-start gap-3 group"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                    {factor}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
