'use client';

import React from 'react';
import { PROCESS_STEPS } from '../lib/data';
import { UserCheck, BookOpenCheck, BadgePercent, GraduationCap, ArrowRight } from 'lucide-react';

interface ProcessStepsProps {
  sectionTitle?: string;
  sectionSubtitle?: string;
}

export default function ProcessSteps({ sectionTitle, sectionSubtitle }: ProcessStepsProps) {
  const iconMap: Record<string, React.ReactNode> = {
    UserCheck: <UserCheck className="w-6 h-6" />,
    BookOpenCheck: <BookOpenCheck className="w-6 h-6" />,
    BadgePercent: <BadgePercent className="w-6 h-6" />,
    GraduationCap: <GraduationCap className="w-6 h-6" />,
  };

  return (
    <section className="bg-slate-50 py-16 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
            Our Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {sectionTitle || 'Four Simple Steps to Academic Success'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {sectionSubtitle || 'We guide you smoothly from career discovery to final university enrollment and financial funding.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {PROCESS_STEPS.map((item, index) => (
            <div 
              key={index}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all relative flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
                    {item.step}
                  </span>
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-700 group-hover:text-white transition-all shadow-xs">
                    {iconMap[item.icon]}
                  </div>
                </div>

                <h3 className="text-base font-extrabold text-slate-900 mb-2 group-hover:text-blue-700 transition-colors">
                  {item.title}
                </h3>
                
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {index < PROCESS_STEPS.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-300">
                  <ArrowRight className="w-6 h-6" />
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
