'use client';

import React from 'react';
import { STUDENT_BENEFITS } from '../lib/data';
import { 
  Sparkles, 
  Award, 
  Landmark, 
  CreditCard, 
  ShieldCheck, 
  Building2, 
  FileText, 
  Globe, 
  Compass 
} from 'lucide-react';

export default function StudentBenefits() {
  const iconMap: Record<string, React.ReactNode> = {
    Sparkles: <Sparkles className="w-5 h-5 text-amber-600" />,
    Award: <Award className="w-5 h-5 text-blue-600" />,
    Landmark: <Landmark className="w-5 h-5 text-emerald-600" />,
    CreditCard: <CreditCard className="w-5 h-5 text-purple-600" />,
    ShieldCheck: <ShieldCheck className="w-5 h-5 text-indigo-600" />,
    Building2: <Building2 className="w-5 h-5 text-cyan-600" />,
    FileText: <FileText className="w-5 h-5 text-rose-600" />,
    Globe: <Globe className="w-5 h-5 text-teal-600" />,
    Compass: <Compass className="w-5 h-5 text-amber-700" />,
  };

  return (
    <section className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
            Student Advantages
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Key Benefits for Every Enrolled Student
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Personalized attention, verified documentation, and lifelong career support.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STUDENT_BENEFITS.map((benefit, idx) => (
            <div 
              key={idx}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-start gap-4 group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                {iconMap[benefit.icon]}
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors mb-1">
                  {benefit.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {benefit.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
