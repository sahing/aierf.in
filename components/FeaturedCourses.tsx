'use client';

import React, { useState } from 'react';
import { Course } from '../lib/data';
import { 
  GraduationCap, 
  Search, 
  Clock, 
  CheckCircle2, 
  Briefcase, 
  Building2, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface FeaturedCoursesProps {
  courses: Course[];
  onSelectCourseToApply: (courseTitle: string) => void;
}

export default function FeaturedCourses({
  courses,
  onSelectCourseToApply,
}: FeaturedCoursesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    'All',
    'Medical',
    'Nursing',
    'Engineering',
    'Pharmacy',
    'Management',
    'Law',
    'Paramedical',
    'IT',
    'Science',
    'Commerce'
  ];

  const filteredCourses = courses.filter((c) => {
    if (!c.isActive) return false;
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesSearch = 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.eligibility.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="courses" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
              Study Opportunities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Featured Academic Courses & Programs
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Guaranteed admission support for recognized Medical, Nursing, Engineering, Management, and Professional degrees.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search course name or field..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Courses Cards Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-12 text-center max-w-md mx-auto">
            <GraduationCap className="w-12 h-12 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-bold text-slate-800">No courses match your search.</p>
            <p className="text-xs text-slate-500 mt-1">Try resetting filters or searching another keyword.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-4 bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div 
                key={course.id}
                className="bg-white hover:bg-slate-50/50 p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Category Pill & Duration Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-blue-100 text-blue-900 border border-blue-200">
                      {course.category}
                    </span>
                    <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {course.duration}
                    </span>
                  </div>

                  {/* Course Title */}
                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug mb-2">
                    {course.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                    {course.description}
                  </p>

                  {/* Eligibility */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 mb-4 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-800 tracking-wider">Eligibility Criteria:</p>
                    <p className="text-xs text-slate-700 font-medium flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{course.eligibility}</span>
                    </p>
                  </div>

                  {/* Career Prospects Badges */}
                  <div className="space-y-1 mb-4">
                    <p className="text-[10px] uppercase font-bold text-slate-800 tracking-wider flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-amber-600" /> Popular Careers:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {course.careerProspects.map((career, i) => (
                        <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                          {career}
                        </span>
                      ))}
                    </div>
                  </div>

                  {course.popularInstitutions && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mb-4">
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{course.popularInstitutions}</span>
                    </div>
                  )}
                </div>

                {/* Apply Action CTA */}
                <button
                  onClick={() => onSelectCourseToApply(course.title)}
                  className="w-full mt-2 bg-slate-900 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-1.5 group-hover:shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Apply / Request Guidance</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
