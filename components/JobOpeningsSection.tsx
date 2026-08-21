'use client';

import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Search, 
  Filter, 
  Sparkles, 
  MessageSquare, 
  CheckCircle2,
  ChevronRight,
  Building2,
  Send
} from 'lucide-react';
import { JobPosting, INITIAL_JOBS } from '../lib/data';
import { getStoredJobs } from '../lib/storage';

interface JobOpeningsSectionProps {
  onApplyJob?: (job: JobPosting) => void;
  helplinePhone?: string;
  whatsappNumber?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

export default function JobOpeningsSection({
  onApplyJob,
  helplinePhone = '+91 77974 30255',
  whatsappNumber,
  sectionTitle,
  sectionSubtitle,
}: JobOpeningsSectionProps) {
  const [jobs, setJobs] = useState<JobPosting[]>(INITIAL_JOBS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedJobType, setSelectedJobType] = useState<string>('All');
  const [onlyUrgent, setOnlyUrgent] = useState(false);

  useEffect(() => {
    setJobs(getStoredJobs());
  }, []);

  const dynamicCategoryList = Array.from(
    new Set([
      'Healthcare',
      'Customer Service',
      'Education & Counselling',
      'IT & Software',
      'Hospitality',
      'Finance & Accounts',
      ...jobs.map((j) => j.category).filter(Boolean),
    ])
  );
  const categories = ['All', ...dynamicCategoryList];
  const jobTypes = ['All', 'Full-time', 'Part-time', 'Contract', 'Hybrid'];

  const filteredJobs = jobs.filter((job) => {
    if (!job.isActive) return false;
    if (onlyUrgent && !job.isUrgent) return false;
    if (selectedCategory !== 'All' && job.category !== selectedCategory) return false;
    if (selectedJobType !== 'All' && !job.jobType.toLowerCase().includes(selectedJobType.toLowerCase())) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = job.title.toLowerCase().includes(q);
      const matchCompany = job.companyName.toLowerCase().includes(q);
      const matchLoc = job.location.toLowerCase().includes(q);
      const matchDesc = job.description.toLowerCase().includes(q);
      if (!matchTitle && !matchCompany && !matchLoc && !matchDesc) return false;
    }
    return true;
  });

  const urgentJobsCount = jobs.filter((j) => j.isUrgent && j.isActive).length;

  return (
    <section id="jobs" className="py-16 bg-slate-900 text-white relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10 space-y-10">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Recruitment & Career Opportunities</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {sectionTitle || (
              <>Current <span className="text-amber-400">Job Openings</span> & Placement Drives</>
            )}
          </h2>

          <p className="text-slate-300 text-sm sm:text-base">
            {sectionSubtitle || 'Explore verified job opportunities across Healthcare, BPO, IT, Hospitality, and Corporate sectors. Apply directly through Career Lift Consultancy.'}
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-4 sm:p-6 rounded-2xl shadow-xl space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search job title, company, role, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-400 text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-hidden focus:border-amber-400 transition-colors"
              />
            </div>

            {/* Job Type Dropdown */}
            <div className="md:col-span-3">
              <select
                value={selectedJobType}
                onChange={(e) => setSelectedJobType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white text-sm px-3 py-2.5 rounded-xl focus:outline-hidden focus:border-amber-400 transition-colors"
              >
                {jobTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === 'All' ? 'All Job Types' : type}
                  </option>
                ))}
              </select>
            </div>

            {/* Urgent Toggle Button */}
            <div className="md:col-span-3 flex items-center">
              <button
                onClick={() => setOnlyUrgent(!onlyUrgent)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                  onlyUrgent
                    ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-900/40'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-600'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span suppressHydrationWarning>Urgent Hiring Only ({urgentJobsCount})</span>
              </button>
            </div>

          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-700/60">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
              <Filter className="w-3.5 h-3.5 text-amber-400" /> Category:
            </span>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                      : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-slate-600'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Job Listings Grid */}
        {filteredJobs.length === 0 ? (
          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-12 text-center space-y-3">
            <Briefcase className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">No jobs matched your search</h3>
            <p className="text-xs text-slate-400">Try clearing filters or search query to view all available vacancies.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedJobType('All');
                setOnlyUrgent(false);
              }}
              className="bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => {
              const cleanPhone = (whatsappNumber || helplinePhone || '917797430255').replace(/[^0-9]/g, '');
              const whatsappMsg = encodeURIComponent(
                `Hello Career Lift Consultancy! I am interested in applying for the job position: "${job.title}" (Location: ${job.location}). Please guide me through the interview & application process.`
              );
              const whatsappUrl = `https://wa.me/${cleanPhone}?text=${whatsappMsg}`;

              return (
                <div
                  key={job.id}
                  className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/50 p-6 rounded-2xl shadow-lg transition-all flex flex-col justify-between group space-y-5"
                >
                  <div className="space-y-3">
                    
                    {/* Badge Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-blue-900/60 text-blue-300 text-[10px] font-bold px-2.5 py-1 rounded-md border border-blue-700/50 uppercase tracking-wider">
                        {job.category}
                      </span>
                      
                      {job.isUrgent && (
                        <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                          <Sparkles className="w-3 h-3 text-rose-400" /> URGENT HIRING
                        </span>
                      )}
                    </div>

                    {/* Job Title & Company */}
                    <div>
                      <h3 className="font-bold text-white text-base group-hover:text-amber-400 transition-colors leading-snug">
                        {job.title}
                      </h3>
                      <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{job.companyName}</span>
                      </p>
                    </div>

                    {/* Key Attributes Pills */}
                    <div className="grid grid-cols-2 gap-2 py-1 text-xs text-slate-300">
                      <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-700/50 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{job.location}</span>
                      </div>
                      <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-700/50 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{job.jobType}</span>
                      </div>
                      <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-700/50 flex items-center gap-1.5 col-span-2">
                        <DollarSign className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="font-bold text-amber-300 truncate">{job.salaryRange}</span>
                      </div>
                    </div>

                    {/* Description Snippet */}
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {job.description}
                    </p>

                    {/* Requirements Note */}
                    <div className="text-[11px] bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 text-slate-400 space-y-1">
                      <span className="font-semibold text-slate-300 block">Key Requirements:</span>
                      <p className="line-clamp-2">{job.requirements}</p>
                    </div>

                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-700/60 flex items-center gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Apply</span>
                    </a>

                    {onApplyJob && (
                      <button
                        onClick={() => onApplyJob(job)}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>Apply</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
