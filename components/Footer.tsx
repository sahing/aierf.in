'use client';

import React from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Heart,
  ExternalLink
} from 'lucide-react';

export default function Footer({
  onOpenAdmin,
}: {
  onOpenAdmin: () => void;
}) {
  const seoKeywords = [
    'Education Loan Assistance',
    'Student Credit Card West Bengal',
    'Scholarship Guidance',
    'Career Counselling',
    'Admission Consultancy',
    'MBBS Admission',
    'Nursing Admission',
    'Engineering Admission',
    'Education Loan Consultant',
    'Scholarship Consultant India',
    'Higher Education Guidance',
    'Educational NGO',
    'Student Financial Assistance',
    'Career Planning',
    'Overseas Education Guidance'
  ];

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        
        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white shadow-md">
                <GraduationCap className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-base tracking-tight leading-none">
                  ANGEL INSTITUTE
                </h3>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                  Education & Research Foundation
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Government Registered Welfare Organization established in 2012. Dedicated to offering ethical career counselling, scholarship support, education loan assistance, and direct admission guidance under one roof.
            </p>

            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Govt Regd Organization • Established 2012</span>
            </div>

            <p className="text-xs font-bold text-amber-300 pt-1">
              &quot;Your Educational Dream, Our Dedicated Support.&quot;
            </p>
          </div>

          {/* Quick Services Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold uppercase text-white tracking-wider">Key Services</h4>
            <ul className="space-y-2 text-xs text-slate-400 font-medium">
              <li><a href="#services" className="hover:text-amber-300 transition-colors">Education Loan Assistance</a></li>
              <li><a href="#services" className="hover:text-amber-300 transition-colors">West Bengal Student Credit Card</a></li>
              <li><a href="#services" className="hover:text-amber-300 transition-colors">Government & Private Scholarships</a></li>
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Direct Admission Support</a></li>
              <li><a href="#gallery" className="hover:text-amber-300 transition-colors">Campus Facilities & Gallery</a></li>
              <li><a href="#services" className="hover:text-amber-300 transition-colors">Passport & Visa Assistance</a></li>
              <li><a href="#about" className="hover:text-amber-300 transition-colors">Legal & Official Documentation</a></li>
            </ul>
          </div>

          {/* Academic Disciplines */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-extrabold uppercase text-white tracking-wider">Programs</h4>
            <ul className="space-y-2 text-xs text-slate-400 font-medium">
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Medical (MBBS / BAMS)</a></li>
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Nursing (B.Sc / GNM)</a></li>
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Engineering & B.Tech</a></li>
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Management (MBA / BBA)</a></li>
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Pharmacy & Paramedical</a></li>
              <li><a href="#courses" className="hover:text-amber-300 transition-colors">Law (LL.B)</a></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold uppercase text-white tracking-wider">Headquarters</h4>
            
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Rahana 2 No. More, Amdanga, North 24 Parganas, West Bengal, India</span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a href="tel:+918116131986" className="hover:text-white font-bold">+91 81161 31986</a> / <a href="tel:+917980144071" className="hover:text-white font-bold">+91 79801 44071</a>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href="mailto:info@aierf.in" className="hover:text-white font-bold">info@aierf.in</a>
              </div>

              <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
                <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Mon – Sat: 10:00 AM – 6:00 PM</span>
              </div>
            </div>

            <button
              onClick={onOpenAdmin}
              className="mt-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <span>Admin Management Portal</span>
              <ExternalLink className="w-3 h-3 text-amber-400" />
            </button>
          </div>

        </div>

        {/* SEO Keywords Block */}
        <div className="pt-8 border-t border-slate-900 space-y-2">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Key Educational Keywords & Coverage</p>
          <div className="flex flex-wrap gap-1.5">
            {seoKeywords.map((keyword, i) => (
              <span key={i} className="text-[10px] bg-slate-900/80 text-slate-400 border border-slate-800/80 px-2 py-0.5 rounded font-medium">
                {keyword}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Angel Institute of Education & Research Foundation. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with dedicated care for student empowerment
          </p>
        </div>

      </div>
    </footer>
  );
}
