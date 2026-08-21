'use client';

import React, { useState } from 'react';
import { StudentQuery } from '../lib/data';
import { submitStudentQuery } from '../lib/storage';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  MessageSquare,
  Building,
  UserCheck,
  MailCheck
} from 'lucide-react';

import { SiteSettings, DEFAULT_SITE_SETTINGS } from '../lib/storage';

interface ContactSectionProps {
  onQuerySubmitted?: () => void;
  prefilledCourse?: string;
  siteSettings?: SiteSettings;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

export default function ContactSection({ onQuerySubmitted, prefilledCourse = '', siteSettings, sectionTitle, sectionSubtitle }: ContactSectionProps) {
  const currentSettings = siteSettings || DEFAULT_SITE_SETTINGS;

  const primaryPhone = currentSettings.helplinePhone || '+91 81161 31986';
  const secondaryPhone = currentSettings.secondaryPhone || '+91 79801 44071';
  const officialEmail = currentSettings.helplineEmail || 'info@aierf.in';
  const headAddress = currentSettings.officeAddress || 'Rahana 2 No. More, Amdanga, North 24 Parganas, West Bengal, India - 743221';
  const branchAddress = currentSettings.regionalBranchAddress || 'Siliguri Branch Office, Hill Cart Road, Siliguri, West Bengal, India';
  const hoursText = currentSettings.officeHours || 'Monday – Saturday: 10:00 AM – 6:00 PM (Sunday: By Appointment)';
  const waNumber = (currentSettings.whatsappNumber || primaryPhone).replace(/[^0-9]/g, '');

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [courseInterested, setCourseInterested] = useState(prefilledCourse || '');
  const [currentQualification, setCurrentQualification] = useState('');
  const [serviceNeeded, setServiceNeeded] = useState<StudentQuery['serviceNeeded']>('Counselling');
  const [message, setMessage] = useState('');
  
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !mobile) return;

    const newQuery: StudentQuery = {
      id: `q-${Date.now()}`,
      name,
      mobile,
      email: email || 'N/A',
      courseInterested: courseInterested || 'General Guidance',
      currentQualification: currentQualification || 'Not Specified',
      serviceNeeded,
      message: message || 'Student requested counselling support.',
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    submitStudentQuery(newQuery);

    setSubmittedSuccess(true);
    setName('');
    setMobile('');
    setEmail('');
    setCourseInterested('');
    setCurrentQualification('');
    setMessage('');

    if (onQuerySubmitted) {
      onQuerySubmitted();
    }
  };

  return (
    <section id="contact" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
            Get In Touch
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {sectionTitle || currentSettings.contactSectionTitle || 'Send Us Your Educational Query'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {sectionSubtitle || currentSettings.contactSectionSubtitle || 'Fill in your details below and our senior counsellors will contact you within 24 hours.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Form Side */}
          <div className="lg:col-span-7 bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
            {submittedSuccess ? (
              <div className="p-8 text-center space-y-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-slate-900">Query Received Successfully!</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you! Your application has been logged into our {currentSettings.instituteName || 'Career Lift Consultancy'} management portal. Our counsellor will call you back shortly on your mobile.
                </p>
                <div className="inline-flex items-center justify-center gap-1.5 bg-blue-100/80 text-blue-900 border border-blue-200 px-3.5 py-1.5 rounded-full text-xs font-bold my-1">
                  <MailCheck className="w-4 h-4 text-blue-700" />
                  <span>Automated email notification triggered for Administrator</span>
                </div>
                <button
                  onClick={() => setSubmittedSuccess(false)}
                  className="bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl hover:bg-blue-800 transition-colors"
                >
                  Send Another Query
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Subhajit Biswas"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 98321 45678"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. student@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Current Qualification
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 10+2 Science (WBCHSE)"
                      value={currentQualification}
                      onChange={(e) => setCurrentQualification(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Course Interested
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. B.Sc Nursing, MBBS, B.Tech"
                      value={courseInterested}
                      onChange={(e) => setCourseInterested(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Service Needed
                    </label>
                    <select
                      value={serviceNeeded}
                      onChange={(e) => setServiceNeeded(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      <option value="Counselling">Career Counselling</option>
                      <option value="Education Loan">Education Loan Assistance</option>
                      <option value="Scholarship">Scholarship Guidance</option>
                      <option value="Student Credit Card">WB Student Credit Card</option>
                      <option value="Admission Support">Direct Admission Support</option>
                      <option value="Passport & Visa">Passport & Visa Assistance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Your Message / Specific Request
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Write details about your preferred college or scholarship requirements..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Application Query</span>
                </button>
              </form>
            )}
          </div>

          {/* Contact Cards & Address Side */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Phone Card */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500">Call Us Directly</h4>
                <div className="mt-1 space-y-0.5">
                  <a href={`tel:${primaryPhone.split('/')[0].trim().replace(/[^0-9+]/g, '')}`} className="block text-sm font-black text-slate-900 hover:text-blue-700">
                    {primaryPhone}
                  </a>
                  {secondaryPhone && (
                    <a href={`tel:${secondaryPhone.replace(/[^0-9+]/g, '')}`} className="block text-xs font-bold text-slate-700 hover:text-blue-700">
                      {secondaryPhone}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* WhatsApp Support Card */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500">WhatsApp Support</h4>
                <p className="text-xs font-bold text-slate-900 mt-0.5">Quick Counselling & Doc Checking</p>
                <a
                  href={`https://wa.me/${waNumber}?text=Hello%20${encodeURIComponent(currentSettings.instituteName)},%20I%20have%20an%20educational%20query.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs font-bold text-emerald-700 hover:underline mt-1"
                >
                  Start WhatsApp Chat →
                </a>
              </div>
            </div>

            {/* Email Card */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500">Official Email</h4>
                <a href={`mailto:${officialEmail}`} className="text-sm font-black text-slate-900 hover:text-blue-700 mt-0.5 block">
                  {officialEmail}
                </a>
              </div>
            </div>

            {/* Office Address & Hours */}
            <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase text-amber-400">Head Office Address</h4>
                  <p className="text-xs font-semibold text-white mt-1 leading-relaxed">
                    {headAddress}
                  </p>
                  {branchAddress && (
                    <p className="text-[11px] font-medium text-slate-300 mt-2 pt-2 border-t border-slate-800/80">
                      <strong className="text-amber-300">Regional Branch:</strong> {branchAddress}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-800 pt-3">
                <Clock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase text-emerald-400">Office Hours</h4>
                  <p className="text-xs font-medium text-slate-300 mt-1 leading-normal">
                    {hoursText}
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
