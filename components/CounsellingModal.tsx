'use client';

import React, { useState, useEffect } from 'react';
import { StudentQuery } from '../lib/data';
import { submitStudentQuery, getStoredSiteSettings, SiteSettings } from '../lib/storage';
import { X, Sparkles, Send, CheckCircle2, Phone, MailCheck, MessageCircle } from 'lucide-react';

interface CounsellingModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledCourse?: string;
  prefilledService?: string;
  onQuerySubmitted?: () => void;
  siteSettings?: SiteSettings;
}

export default function CounsellingModal({
  isOpen,
  onClose,
  prefilledCourse = '',
  prefilledService = 'Counselling',
  onQuerySubmitted,
  siteSettings: propSettings,
}: CounsellingModalProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(prefilledCourse);
  const [service, setService] = useState<StudentQuery['serviceNeeded']>((prefilledService as any) || 'Counselling');
  const [qualification, setQualification] = useState('');
  const [message, setMessage] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | undefined>(propSettings);
  const [waRedirectUrl, setWaRedirectUrl] = useState('');

  useEffect(() => {
    if (!propSettings) {
      setSettings(getStoredSiteSettings());
    } else {
      setSettings(propSettings);
    }
  }, [propSettings]);

  useEffect(() => {
    queueMicrotask(() => {
      if (prefilledCourse) setCourse(prefilledCourse);
      if (prefilledService) setService((prefilledService as any) || 'Counselling');
    });
  }, [prefilledCourse, prefilledService]);

  if (!isOpen) return null;

  const instituteName = settings?.instituteName || 'Career Lift Consultancy';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !mobile) return;

    const newQuery: StudentQuery = {
      id: `q-${Date.now()}`,
      name,
      mobile,
      email: email || 'N/A',
      courseInterested: course || 'General Career Counselling',
      currentQualification: qualification || 'Not Specified',
      serviceNeeded: service,
      message: message || 'Student requested counselling via portal popup.',
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    // 1. FIRST collect & store lead data to MongoDB + LocalStorage + Admin SMTP Email
    submitStudentQuery(newQuery);

    // Prepare WhatsApp Redirect URL
    const cleanPhone = (settings?.whatsappNumber || settings?.helplinePhone || '917797430255').replace(/[^0-9]/g, '');
    const waText = encodeURIComponent(
      `Hello ${instituteName}! My name is ${name} (${mobile}). I have applied for ${service}: "${course || 'General Counselling'}". Qualification: ${qualification || 'N/A'}. Please guide me.`
    );
    const waUrl = `https://wa.me/${cleanPhone}?text=${waText}`;
    setWaRedirectUrl(waUrl);

    setSubmitted(true);
    if (onQuerySubmitted) onQuerySubmitted();

    // 2. THEN redirect to WhatsApp after 1 second delay
    setTimeout(() => {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }, 1200);
  };

  const handleReset = () => {
    setSubmitted(false);
    setName('');
    setMobile('');
    setEmail('');
    setCourse('');
    setQualification('');
    setMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-slate-300 hover:text-white bg-white/10 p-1.5 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Free 1-on-1 Guidance</span>
          </div>

          <h3 className="text-xl font-extrabold text-white">
            Apply
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            {instituteName}
          </p>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <h4 className="text-lg font-black text-slate-900">Application Submitted!</h4>
              <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
                Thank you, <strong>{name}</strong>! Our senior counsellor will get in touch with you at <strong>{mobile}</strong> shortly.
              </p>

              <div className="inline-flex items-center justify-center gap-1.5 bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1.5 rounded-full text-[11px] font-bold">
                <MailCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Lead Saved to Database & Admin Notified</span>
              </div>

              {waRedirectUrl && (
                <div className="pt-2 space-y-2">
                  <a
                    href={waRedirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 group"
                  >
                    <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>Continue to WhatsApp Chat Now →</span>
                  </a>
                  <p className="text-[10px] text-emerald-700 font-bold animate-pulse">
                    Opening WhatsApp automatically...
                  </p>
                </div>
              )}

              <button
                onClick={handleReset}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold underline pt-2"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Subhajit Biswas"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98321 45678"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Service Needed</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="Counselling">Career Counselling</option>
                    <option value="Education Loan">Education Loan</option>
                    <option value="Scholarship">Scholarship Assistance</option>
                    <option value="Student Credit Card">WB Student Credit Card</option>
                    <option value="Admission Support">Admission Support</option>
                    <option value="Passport & Visa">Passport & Visa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Course / Job Category Interested</label>
                  <input
                    type="text"
                    placeholder="e.g. B.Sc Nursing, Healthcare Job, B.Tech"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Current Qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. 10+2 Science (78%) or Graduate"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Message (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Any specific question regarding job openings, fees, loans or scholarships..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 text-slate-950" />
                <span>Submit Request</span>
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
