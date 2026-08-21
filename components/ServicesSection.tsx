'use client';

import React from 'react';
import { SCHOLARSHIP_CATEGORIES } from '../lib/data';
import { 
  Landmark, 
  CreditCard, 
  Award, 
  Globe, 
  CheckCircle2, 
  FileText, 
  Sparkles,
  ShieldCheck,
  Building,
  Plane
} from 'lucide-react';

interface ServicesSectionProps {
  onOpenCounselingModal: (serviceType?: string) => void;
  sectionTitle?: string;
  sectionSubtitle?: string;
  sectionBg?: string;
  financialAidBadge?: string;
  financialAidTitle?: string;
  financialAidSubtitle?: string;
  financialAidDescription?: string;
  financialAidFeatures?: string;
  financialAidCallDeskPhone?: string;
  financialAidCallDeskNotice?: string;
}

export default function ServicesSection({
  onOpenCounselingModal,
  sectionTitle,
  sectionSubtitle,
  sectionBg = 'slate',
  financialAidBadge = 'Financial Aid Experts',
  financialAidTitle = 'Education Loan & WB Student Credit Card Assistance',
  financialAidSubtitle,
  financialAidDescription = 'We bridge the gap between financial institutions and aspiring students. Our team meticulously verifies income documents, collateral options, and university bonafides to ensure hassle-free loan approvals.',
  financialAidFeatures,
  financialAidCallDeskPhone = '+91 81161 31986',
  financialAidCallDeskNotice = 'Contact our financial counsellors today for free guidance on low-interest education loans and government subsidies.',
}: ServicesSectionProps) {
  const defaultLoanFeatures = [
    'Nationalized Banks (SBI, PNB, Bank of Baroda, Canara)',
    'Private Banks & Specialized Education Financing',
    'NBFC Guidance with Flexible Terms',
    'West Bengal Student Credit Card Portal Assistance',
    'Comprehensive Bank Loan Documentation & Bonafide Papers',
    'EMI Guidance & Repayment Grace Period Planning',
    'Customized Financial Planning for Economically Weaker Sections'
  ];

  const loanFeatures = financialAidFeatures
    ? financialAidFeatures.split('\n').map(f => f.trim()).filter(Boolean)
    : defaultLoanFeatures;

  const visaFeatures = [
    'Passport Documentation & Tatkal Application Support',
    'Student Overseas Visa Guidance & Financial Proofing',
    'University Bonafide & Apostille Document Attestation',
    'International University Admission & Fee Payment Docs',
    'Embassy Interview Preparation & Mock Sessions'
  ];

  return (
    <section id="services" className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
            Complete Educational Support
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {sectionTitle || 'Everything Under One Roof for Higher Education'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            {sectionSubtitle || 'Instead of visiting multiple offices, students receive end-to-end guidance under one trusted roof — simplifying career planning, university admission, scholarships, education loans, and visa documentation.'}
          </p>
        </div>

        {/* Education Loan & WB Student Credit Card Focus Banner */}
        <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white p-8 rounded-3xl border border-slate-800 shadow-xl mb-12 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold">
                <Landmark className="w-4 h-4 text-amber-400" />
                <span>{financialAidBadge}</span>
              </div>
              
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                {financialAidTitle}
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {financialAidDescription}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {loanFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-200 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onOpenCounselingModal('Education Loan')}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-md flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Apply for Loan Assistance</span>
                </button>

                <button
                  onClick={() => onOpenCounselingModal('Student Credit Card')}
                  className="bg-blue-800 hover:bg-blue-700 text-white text-xs font-bold px-5 py-3 rounded-xl border border-blue-600 transition-all flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>WB Student Credit Card Support</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-800/80 p-6 rounded-2xl border border-slate-700 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Landmark className="w-6 h-6" />
              </div>
              <h4 className="text-base font-extrabold text-white">Need Urgent Financial Assistance?</h4>
              <p className="text-xs text-slate-300">
                {financialAidCallDeskNotice}
              </p>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-700">
                <p className="text-[10px] uppercase font-bold text-slate-400">Call Financial Desk</p>
                <a href={`tel:${financialAidCallDeskPhone.replace(/\s+/g, '')}`} className="text-sm font-black text-amber-300 hover:underline">
                  {financialAidCallDeskPhone}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Scholarships Grid */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Award className="w-6 h-6 text-amber-600" />
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Scholarship Categories Supported</h3>
              <p className="text-xs text-slate-600">Maximized financial support through central, state, and institutional grants.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCHOLARSHIP_CATEGORIES.map((cat, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 transition-all">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center mb-3">
                  <Award className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-extrabold text-slate-900 mb-1">{cat.name}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{cat.details}</p>
                <button
                  onClick={() => onOpenCounselingModal('Scholarship')}
                  className="mt-3 text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
                >
                  <span>Apply for Scholarship Aid</span>
                  <Sparkles className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Passport & Visa Assistance */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Passport & Overseas Visa Guidance</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                For students aspiring to pursue higher education overseas (MBBS abroad, UK/European MS/BS, Nursing in Gulf or West), we provide complete official support.
              </p>
              <button
                onClick={() => onOpenCounselingModal('Passport & Visa')}
                className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all inline-flex items-center gap-2"
              >
                <Plane className="w-4 h-4" />
                <span>Request Overseas Assistance</span>
              </button>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visaFeatures.map((v, i) => (
                <div key={i} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-xs font-medium text-slate-800">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
