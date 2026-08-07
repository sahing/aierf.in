'use client';

import React from 'react';
import { STATS_DATA } from '../lib/data';
import { Award, Users, Building2, ShieldCheck, CreditCard, Headphones } from 'lucide-react';

export default function QuickStats() {
  const icons = [Award, Users, Building2, ShieldCheck, CreditCard, Headphones];

  return (
    <section className="bg-white py-12 border-b border-slate-100 shadow-xs relative">
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Our Achievements
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            13+ Years of Trusted Educational Excellence
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Empowering students with ethical guidance, verified admissions, and maximum financial aid.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {STATS_DATA.map((stat, index) => {
            const Icon = icons[index % icons.length];
            return (
              <div 
                key={index} 
                className="bg-slate-50 hover:bg-blue-50/60 p-5 rounded-2xl border border-slate-200/80 transition-all hover:-translate-y-1 hover:shadow-md text-center group"
              >
                <div className="w-10 h-10 mx-auto rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-blue-700 group-hover:text-white transition-all">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                  {stat.value}
                </div>
                <div className="text-xs font-bold text-slate-800 mt-1">
                  {stat.label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  {stat.description}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
