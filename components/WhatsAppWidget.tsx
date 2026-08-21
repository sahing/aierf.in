'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Sparkles, CheckCheck, PhoneCall, ShieldCheck, UserCheck } from 'lucide-react';
import { SiteSettings, submitStudentQuery } from '../lib/storage';
import { StudentQuery } from '../lib/data';

interface WhatsAppWidgetProps {
  siteSettings: SiteSettings;
  onOpenCounselingModal?: (serviceType?: string) => void;
}

export default function WhatsAppWidget({ siteSettings, onOpenCounselingModal }: WhatsAppWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadMobile, setLeadMobile] = useState('');
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  // Load saved contact info from localStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('clc_wa_name') || '';
      const savedMobile = localStorage.getItem('clc_wa_mobile') || '';
      if (savedName) setLeadName(savedName);
      if (savedMobile) setLeadMobile(savedMobile);
    }
  }, []);

  // If WhatsApp support is turned off in Admin Panel site settings, render nothing
  if (siteSettings.whatsappEnabled === false) {
    return null;
  }

  const rawPhone = siteSettings.whatsappNumber || '+919876543210';
  const cleanPhone = rawPhone.replace(/[^0-9]/g, '');
  const instituteName = siteSettings.instituteName || 'Career Lift Consultancy';
  const agentName = siteSettings.whatsappSupportAgentName || `${instituteName} Desk`;
  const agentRole = siteSettings.whatsappSupportAgentRole || 'Senior Career Counsellor';
  const defaultMsg = siteSettings.whatsappDefaultMessage || `Hello ${instituteName}! I need career counselling & course fee details.`;

  const handleSendMessage = (overrideText?: string) => {
    const textToSend = overrideText || customMsg || defaultMsg;
    const finalName = leadName.trim() || 'WhatsApp Visitor';
    const finalMobile = leadMobile.trim() || 'WhatsApp Contact';

    // 1. FIRST collect and store lead data to backend database & trigger admin email
    setIsSubmittingLead(true);
    try {
      if (typeof window !== 'undefined') {
        if (leadName.trim()) localStorage.setItem('clc_wa_name', leadName.trim());
        if (leadMobile.trim()) localStorage.setItem('clc_wa_mobile', leadMobile.trim());
      }

      const newQuery: StudentQuery = {
        id: `q-wa-${Date.now()}`,
        name: finalName,
        mobile: finalMobile,
        email: 'WhatsApp Lead',
        courseInterested: 'WhatsApp Direct Chat Inquiry',
        currentQualification: 'Not Specified',
        serviceNeeded: 'Counselling',
        message: textToSend,
        status: 'New',
        createdAt: new Date().toISOString(),
      };

      // Save lead to MongoDB + LocalStorage + Admin SMTP Notification
      submitStudentQuery(newQuery);
    } catch (err) {
      console.warn('Error recording WhatsApp lead to backend database:', err);
    }

    // 2. THEN redirect to WhatsApp
    const waPayload = `Hello ${instituteName}! My Name: ${finalName}${finalMobile !== 'WhatsApp Contact' ? `, Mobile: ${finalMobile}` : ''}.\nQuery: ${textToSend}`;
    const encodedText = encodeURIComponent(waPayload);
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedText}`;

    setTimeout(() => {
      setIsSubmittingLead(false);
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }, 300);
  };

  const quickTopics = [
    { title: '🎓 Admission 2026-27 Inquiry', text: 'Hello, I want details regarding college admission eligibility and direct seat booking.' },
    { title: '💳 Student Credit Card Loan', text: 'Hi! I need assistance applying for the West Bengal Student Credit Card scheme.' },
    { title: '💼 Urgent Job Placement Inquiry', text: 'Hello, I want details regarding active job openings and recruitment drives.' },
    { title: '📍 Book Office Consultation', text: 'Hi, I want to schedule a face-to-face counselling visit at your Kolkata/Siliguri office.' },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end pointer-events-none">
      
      {/* Expanded Interactive Chat Popup Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-auto mb-4 w-[340px] sm:w-[380px] bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-emerald-600 p-4 text-white relative">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-black/10 hover:bg-black/20 text-white transition-colors"
                aria-label="Close WhatsApp chat"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white font-black text-lg shadow-inner">
                    <UserCheck className="w-6 h-6 text-white" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 border-2 border-emerald-700 rounded-full animate-pulse" />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-sm tracking-tight text-white leading-tight">{agentName}</h4>
                    <ShieldCheck className="w-4 h-4 text-amber-300 fill-amber-300/20" />
                  </div>
                  <p className="text-[11px] text-emerald-100 font-medium">{agentRole}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping" />
                    <span className="text-[10px] text-emerald-100/90 font-bold uppercase tracking-wider">Online • Instant Support</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Body Canvas */}
            <div className="p-4 bg-slate-50 space-y-3.5 max-h-[380px] overflow-y-auto">
              {/* Agent Greeting Bubble */}
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200/70 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                  <span className="text-emerald-700 font-extrabold uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Official Admission Desk
                  </span>
                  <span>Just Now</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  👋 Namaste! Welcome to <strong>{instituteName}</strong>. How can our student counsellor assist you with job placements, college admissions, course fees, or Student Credit Card loans today?
                </p>
                <div className="flex items-center justify-end text-[10px] text-emerald-600 font-bold gap-0.5">
                  <span>Delivered</span>
                  <CheckCheck className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Quick Topic Chips */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-1">
                  Select a Quick Inquiry Topic:
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {quickTopics.map((topic, index) => (
                    <button
                      key={index}
                      onClick={() => handleSendMessage(topic.text)}
                      className="w-full text-left p-2.5 bg-white hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-300 rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-900 transition-all shadow-2xs flex items-center justify-between group"
                    >
                      <span className="truncate pr-2">{topic.title}</span>
                      <Send className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 shrink-0 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Lead Details Capture Inputs */}
              <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-200/80 space-y-2 text-xs">
                <p className="text-[10px] font-extrabold text-emerald-900 uppercase tracking-wider">
                  📋 Student Contact Details (Records Lead to Backend):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Your Name *"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="tel"
                    placeholder="Mobile / WhatsApp *"
                    value={leadMobile}
                    onChange={(e) => setLeadMobile(e.target.value)}
                    className="p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Custom Message Input Area */}
              <div className="pt-1">
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1 px-1">
                  Or Type Your Custom Message:
                </label>
                <textarea
                  rows={2}
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  placeholder={defaultMsg}
                  className="w-full p-2.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none font-medium placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="p-3.5 bg-white border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => handleSendMessage()}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
              >
                <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>Start Chat on WhatsApp</span>
              </button>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 px-1">
                <a
                  href={`tel:${cleanPhone}`}
                  className="flex items-center gap-1 hover:text-blue-700 font-bold transition-colors"
                >
                  <PhoneCall className="w-3 h-3 text-blue-600" />
                  <span>Call Helpline</span>
                </a>

                {onOpenCounselingModal && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onOpenCounselingModal('Counselling');
                    }}
                    className="text-emerald-700 hover:text-emerald-900 font-extrabold underline underline-offset-2"
                  >
                    Online Admission Form →
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Trigger Button */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="pointer-events-auto relative group"
      >
        {/* Pulsing Backlight Glow Effect */}
        <span className="absolute -inset-1 rounded-full bg-emerald-500/40 blur-md group-hover:bg-emerald-500/60 transition-all animate-pulse" />

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`relative flex items-center gap-2.5 px-4 py-3.5 rounded-full shadow-2xl transition-all duration-300 border border-white/20 font-extrabold text-xs text-white ${
            isOpen ? 'bg-slate-900 hover:bg-black' : 'bg-emerald-500 hover:bg-emerald-600'
          }`}
          aria-label="Toggle WhatsApp Student Support Chat"
        >
          {/* WhatsApp Icon */}
          <div className="relative">
            <MessageCircle className="w-5 h-5 fill-white/20 stroke-[2.2]" />
            {!isOpen && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-300 rounded-full border-2 border-emerald-600 animate-ping" />
            )}
          </div>

          <span className="whitespace-nowrap hidden sm:inline">
            {isOpen ? 'Close Chat' : 'WhatsApp Support'}
          </span>

          {/* Unread Message Pill Badge */}
          {!isOpen && (
            <span className="bg-white text-emerald-700 text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-xs">
              Online
            </span>
          )}
        </button>
      </motion.div>

    </div>
  );
}
