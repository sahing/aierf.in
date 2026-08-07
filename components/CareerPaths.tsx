'use client';

import React from 'react';
import { POPULAR_CAREER_PATHS } from '../lib/data';
import { 
  Stethoscope, 
  Code, 
  HeartPulse, 
  Scale, 
  Building, 
  Microscope, 
  Landmark, 
  BookOpen, 
  CheckCircle2, 
  Sparkles,
  Target
} from 'lucide-react';

export default function CareerPaths({
  onOpenCounselingModal,
}: {
  onOpenCounselingModal: () => void;
}) {
  const iconMap: Record<string, React.ReactNode> = {
    Stethoscope: <Stethoscope className="w-5 h-5 text-rose-600" />,
    Code: <Code className="w-5 h-5 text-blue-600" />,
    HeartPulse: <HeartPulse className="w-5 h-5 text-emerald-600" />,
    Scale: <Scale className="w-5 h-5 text-purple-600" />,
    Building: <Building className="w-5 h-5 text-amber-600" />,
    Microscope: <Microscope className="w-5 h-5 text-teal-600" />,
    Landmark: <Landmark className="w-5 h-5 text-indigo-600" />,
    BookOpen: <BookOpen className="w-5 h-5 text-cyan-600" />,
  };

  const counsellingCriteria = [
    { title: 'Interests & Passion', desc: 'Matching courses with personal enthusiasm and genuine calling.' },
    { title: 'Aptitude & Skills', desc: 'Evaluating mathematical, analytical, or clinical strengths.' },
    { title: 'Academic Performance', desc: 'Selecting stream opportunities tailored to 10+2 / Diploma percentage.' },
    { title: 'Financial Situation', desc: 'Mapping budget to scholarships, state credit cards, or bank loans.' },
    { title: 'Future Market Demand', desc: 'Prioritizing high-growth 10-year job perspectives.' },
    { title: 'Personal Career Goals', desc: 'Customizing roadmaps for IAS, Doctor, Corporate, or Overseas research.' }
  ];

  return (
    <section className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
            Career Horizons
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Popular High-Demand Career Paths
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Explore lucrative career trajectories and professional degrees guided by our experienced mentors.
          </p>
        </div>

        {/* Popular Paths Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {POPULAR_CAREER_PATHS.map((path, idx) => (
            <div 
              key={idx}
              className="bg-slate-50 hover:bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                    {iconMap[path.icon]}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                    {path.growth}
                  </span>
                </div>

                <span className="text-[10px] uppercase font-extrabold text-blue-700 tracking-wider">
                  {path.stream}
                </span>

                <h3 className="text-sm font-extrabold text-slate-900 mt-0.5 mb-1 group-hover:text-blue-700 transition-colors">
                  {path.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {path.description}
                </p>
              </div>

              <button
                onClick={onOpenCounselingModal}
                className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 mt-2 pt-2 border-t border-slate-200"
              >
                <span>Get Career Roadmap</span>
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Career Counselling Benefits Box */}
        <div className="bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-xl">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
              Personalized Assessment
            </span>
            <h3 className="text-2xl font-extrabold text-white mt-2">
              Career Counselling Benefits
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Every student receives a 360-degree personal assessment so they choose the right college without regret.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {counsellingCriteria.map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 flex items-start gap-3">
                <Target className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">{item.title}</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
