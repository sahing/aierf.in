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
  ChevronRight,
  X,
  Filter
} from 'lucide-react';

interface FeaturedCoursesProps {
  courses: Course[];
  onSelectCourseToApply: (courseTitle: string) => void;
  sectionTitle?: string;
  sectionSubtitle?: string;
  sectionBg?: string;
}

export default function FeaturedCourses({
  courses,
  onSelectCourseToApply,
  sectionTitle,
  sectionSubtitle,
  sectionBg = 'white',
}: FeaturedCoursesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const dynamicCategoryList = Array.from(
    new Set([
      'Medical',
      'Nursing',
      'Engineering',
      'Pharmacy',
      'Management',
      'Paramedical',
      ...courses.map((c) => c.category).filter(Boolean),
    ])
  );
  const categories = ['All', ...dynamicCategoryList];

  const activeCourses = courses.filter((c) => c.isActive !== false);

  const filteredCourses = activeCourses.filter((c) => {
    const matchesCategory = selectedCategory === 'All' || c.category.toLowerCase() === selectedCategory.toLowerCase();
    
    if (!searchQuery.trim()) return matchesCategory;

    const query = searchQuery.toLowerCase().trim();
    const matchesTitle = c.title.toLowerCase().includes(query);
    const matchesCat = c.category.toLowerCase().includes(query);
    const matchesEligibility = c.eligibility.toLowerCase().includes(query);
    const matchesDesc = c.description ? c.description.toLowerCase().includes(query) : false;
    const matchesCareers = c.careerProspects ? c.careerProspects.some(cp => cp.toLowerCase().includes(query)) : false;

    return matchesCategory && (matchesTitle || matchesCat || matchesEligibility || matchesDesc || matchesCareers);
  });

  const isFiltering = selectedCategory !== 'All' || searchQuery.trim() !== '';

  return (
    <section id="courses" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-200 inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-blue-700" />
              Study Opportunities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              {sectionTitle || 'Featured Academic Courses & Programs'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {sectionSubtitle || 'Guaranteed admission support for recognized Medical, Nursing, Engineering, Management, and Professional degrees.'}
            </p>
          </div>

          {/* Interactive Search Bar */}
          <div className="w-full md:w-80 flex flex-col gap-1.5">
            <label htmlFor="course-search-input" className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Search className="w-3 h-3 text-blue-600" /> Filter Courses
            </label>
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                id="course-search-input"
                type="text"
                placeholder="Search by course name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-9 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent focus:bg-white transition-all shadow-xs"
                aria-label="Search course name or category"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors"
                  title="Clear search"
                  aria-label="Clear search text"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Pills & Filter Feedback Row */}
        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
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

          {/* Active Filter Indicators & Results Count */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-700 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                Showing <strong className="text-slate-900 font-extrabold">{filteredCourses.length}</strong> of {activeCourses.length} programs
              </span>

              {isFiltering && (
                <div className="flex items-center gap-1.5 ml-1">
                  {selectedCategory !== 'All' && (
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 text-[11px] font-bold px-2 py-0.5 rounded-md border border-blue-200">
                      Category: {selectedCategory}
                      <button onClick={() => setSelectedCategory('All')} className="hover:text-blue-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {searchQuery.trim() && (
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 text-[11px] font-bold px-2 py-0.5 rounded-md border border-slate-200">
                      Keyword: &quot;{searchQuery.trim()}&quot;
                      <button onClick={() => setSearchQuery('')} className="hover:text-slate-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  <button
                    onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                    className="text-[11px] font-bold text-blue-700 hover:underline ml-1"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Courses Cards Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-12 text-center max-w-md mx-auto">
            <GraduationCap className="w-12 h-12 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-bold text-slate-800">No courses match your search criteria.</p>
            <p className="text-xs text-slate-500 mt-1">
              {searchQuery ? (
                <>No results found for &quot;{searchQuery}&quot;.</>
              ) : (
                'No courses found in this category.'
              )} Try searching another keyword or resetting filters.
            </p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-xs"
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
