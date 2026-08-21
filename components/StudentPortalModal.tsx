'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  CheckCircle, 
  X, 
  Search, 
  Send, 
  Clock, 
  Sparkles,
  Phone,
  Mail,
  Building,
  ShieldCheck,
  LogOut,
  FileText,
  Check
} from 'lucide-react';
import { 
  JobPosting, 
  Course, 
  StudentQuery 
} from '../lib/data';
import { 
  getStoredJobs, 
  getStoredCourses, 
  getStoredQueries, 
  saveStoredQueries,
  triggerAdminEmailNotification,
  SiteSettings
} from '../lib/storage';

interface StudentPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteSettings?: SiteSettings;
}

export interface StudentUser {
  name: string;
  email: string;
  mobile: string;
  qualification: string;
  targetService: string;
  registeredAt: string;
}

const LOCAL_STORAGE_STUDENT_KEY = 'clc_student_session';

export function getStoredStudentSession(): StudentUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_STUDENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveStoredStudentSession(user: StudentUser): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_STUDENT_KEY, JSON.stringify(user));
  } catch (e) {}
}

export function clearStudentSession(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LOCAL_STORAGE_STUDENT_KEY);
  } catch (e) {}
}

export default function StudentPortalModal({ isOpen, onClose, siteSettings }: StudentPortalModalProps) {
  const [student, setStudent] = useState<StudentUser | null>(null);
  const [activeTab, setActiveTab] = useState<'jobs' | 'courses' | 'applications'>('jobs');
  
  // Registration Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [qualification, setQualification] = useState('12th Pass');
  const [targetService, setTargetService] = useState('Job Placement');
  const [regSuccess, setRegSuccess] = useState('');

  // Data States
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [myQueries, setMyQueries] = useState<StudentQuery[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [applyMsg, setApplyMsg] = useState<{ id: string; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const sess = getStoredStudentSession();
      setStudent(sess);
      const loadedJobs = getStoredJobs();
      const loadedCourses = getStoredCourses();
      setJobs(loadedJobs);
      setCourses(loadedCourses);

      if (sess) {
        loadMyApplications(sess.mobile, sess.email);
      }
    }
  }, [isOpen]);

  const loadMyApplications = (phoneNum: string, emailAddr: string) => {
    const all = getStoredQueries();
    const matches = all.filter(
      (q) =>
        (phoneNum && q.mobile.trim() === phoneNum.trim()) ||
        (emailAddr && q.email?.trim().toLowerCase() === emailAddr.trim().toLowerCase())
    );
    setMyQueries(matches);
  };

  const handleStudentRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim()) return;

    const newStudent: StudentUser = {
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      qualification,
      targetService,
      registeredAt: new Date().toISOString(),
    };

    saveStoredStudentSession(newStudent);
    setStudent(newStudent);
    setRegSuccess('Student Account Profile created successfully! Welcome.');
    loadMyApplications(newStudent.mobile, newStudent.email);
  };

  const handleApplyForJob = (job: JobPosting) => {
    if (!student) return;

    const newQuery: StudentQuery = {
      id: `query-job-${Date.now()}`,
      name: student.name,
      mobile: student.mobile,
      email: student.email,
      courseInterested: `${job.title} (${job.companyName})`,
      serviceNeeded: 'Job Placement',
      currentQualification: student.qualification,
      message: `Direct Job Application for Position: ${job.title} at ${job.companyName} (Salary: ${job.salaryRange})`,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    const allQueries = getStoredQueries();
    const updated = [newQuery, ...allQueries];
    saveStoredQueries(updated);
    triggerAdminEmailNotification(newQuery);

    setApplyMsg({ id: job.id, text: 'Application submitted successfully! Counsellor will contact you.' });
    loadMyApplications(student.mobile, student.email);

    setTimeout(() => setApplyMsg(null), 4000);
  };

  const handleApplyForCourse = (course: Course) => {
    if (!student) return;

    const newQuery: StudentQuery = {
      id: `query-course-${Date.now()}`,
      name: student.name,
      mobile: student.mobile,
      email: student.email,
      courseInterested: course.title,
      serviceNeeded: 'Admission Support',
      currentQualification: student.qualification,
      message: `Direct Admission Application for ${course.title} (${course.category}, ${course.duration})`,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    const allQueries = getStoredQueries();
    const updated = [newQuery, ...allQueries];
    saveStoredQueries(updated);
    triggerAdminEmailNotification(newQuery);

    setApplyMsg({ id: course.id, text: 'Admission inquiry submitted successfully!' });
    loadMyApplications(student.mobile, student.email);

    setTimeout(() => setApplyMsg(null), 4000);
  };

  const handleLogoutStudent = () => {
    clearStudentSession();
    setStudent(null);
    setRegSuccess('');
  };

  if (!isOpen) return null;

  const filteredJobs = jobs.filter((j) =>
    j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                Candidate & Student Portal
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Job Seeker & Admissions
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Browse urgent job openings, college admissions & track your applications
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {student && (
              <button
                type="button"
                onClick={handleLogoutStudent}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Sign out of student account"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        {!student ? (
          /* Student Registration / Sign-In Form */
          <div className="p-6 md:p-8 max-w-lg mx-auto w-full space-y-5 my-auto">
            <div className="text-center space-y-1.5">
              <h4 className="text-lg font-bold text-slate-900">Student & Candidate Registration</h4>
              <p className="text-xs text-slate-500">
                Enter your details once to view urgent job vacancies, apply to top colleges, and track follow-ups.
              </p>
            </div>

            {regSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{regSuccess}</span>
              </div>
            )}

            <form onSubmit={handleStudentRegister} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sahin Ahmed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9876543210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="student@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Higher Qualification</label>
                  <select
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 font-medium bg-slate-50 focus:bg-white"
                  >
                    <option value="10th Pass">10th Pass</option>
                    <option value="12th Pass">12th Pass</option>
                    <option value="Diploma / ITI">Diploma / ITI</option>
                    <option value="Graduate (BA/BSc/BCom)">Graduate (BA/BSc/BCom)</option>
                    <option value="B.Tech / BE">B.Tech / BE</option>
                    <option value="Post Graduate (MA/MSc/MBA)">Post Graduate (MA/MSc/MBA)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Looking For</label>
                  <select
                    value={targetService}
                    onChange={(e) => setTargetService(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 font-medium bg-slate-50 focus:bg-white"
                  >
                    <option value="Job Placement">Urgent Job Openings</option>
                    <option value="College Admissions">College Course Admissions</option>
                    <option value="Education Loan">Education Loan & Scholarship</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <User className="w-4 h-4" />
                <span>Enter Student & Job Portal</span>
              </button>
            </form>
          </div>
        ) : (
          /* Student Active Dashboard */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Top Student Bar */}
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  {student.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <span className="font-extrabold text-slate-900 block">{student.name}</span>
                  <span className="text-[10px] text-slate-500 font-medium">{student.mobile} • {student.qualification}</span>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-xl font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 ${
                    activeTab === 'jobs' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Job Openings ({jobs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 ${
                    activeTab === 'courses' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Courses ({courses.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('applications')}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 ${
                    activeTab === 'applications' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>My Applications ({myQueries.length})</span>
                </button>
              </div>
            </div>

            {/* Filter Search Bar */}
            {(activeTab === 'jobs' || activeTab === 'courses') && (
              <div className="px-6 py-3 bg-white border-b border-slate-100 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder={activeTab === 'jobs' ? "Search job title, company, or department..." : "Search courses, B.Tech, MBA, GNM Nursing..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs text-slate-900 placeholder-slate-400 bg-transparent focus:outline-hidden"
                />
              </div>
            )}

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              
              {/* TAB 1: JOB OPENINGS */}
              {activeTab === 'jobs' && (
                <div className="space-y-4">
                  {filteredJobs.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      No active job listings match your search.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredJobs.map((j) => (
                        <div
                          key={j.id}
                          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                                {j.category}
                              </span>
                              {j.isUrgent && (
                                <span className="text-[10px] uppercase font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 animate-pulse">
                                  🔥 Urgent Hiring
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900">{j.title}</h4>
                            <p className="text-xs font-semibold text-slate-600 flex items-center gap-1 mt-0.5">
                              <Building className="w-3.5 h-3.5 text-slate-400" />
                              {j.companyName} • {j.location}
                            </p>
                          </div>

                          <div className="space-y-1 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <div className="flex justify-between font-bold text-slate-800">
                              <span>Salary:</span>
                              <span className="text-emerald-700">{j.salaryRange}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Experience:</span>
                              <span>{j.experience}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Openings:</span>
                              <span className="font-bold text-blue-700">{j.openings} Openings</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-500 line-clamp-2">{j.description}</p>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                            {applyMsg && applyMsg.id === j.id ? (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle className="w-4 h-4" /> {applyMsg.text}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleApplyForJob(j)}
                                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Apply for this Job</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: COURSES & ADMISSIONS */}
              {activeTab === 'courses' && (
                <div className="space-y-4">
                  {filteredCourses.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      No courses match your search.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredCourses.map((c) => (
                        <div
                          key={c.id}
                          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                        >
                          <div>
                            <span className="text-[10px] uppercase font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 mb-2 inline-block">
                              {c.category} • {c.duration}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-900">{c.title}</h4>
                            <p className="text-xs text-slate-500 mt-1">{c.description}</p>
                          </div>

                          <div className="bg-slate-50 p-2.5 rounded-xl text-xs space-y-1 border border-slate-100">
                            <span className="font-bold text-slate-700 block">Eligibility: {c.eligibility}</span>
                            {c.popularInstitutions && (
                              <span className="text-slate-500 text-[11px] block">Colleges: {c.popularInstitutions}</span>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-100">
                            {applyMsg && applyMsg.id === c.id ? (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle className="w-4 h-4" /> {applyMsg.text}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleApplyForCourse(c)}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <GraduationCap className="w-4 h-4" />
                                <span>Apply for Admission</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: MY APPLICATIONS */}
              {activeTab === 'applications' && (
                <div className="space-y-4">
                  {myQueries.length === 0 ? (
                    <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 text-center space-y-3">
                      <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                      <h4 className="text-sm font-bold text-slate-800">No Submitted Applications Yet</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Browse the Job Openings or Courses tabs above and click "Apply" to submit your first inquiry to our counsellors.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myQueries.map((q) => (
                        <div
                          key={q.id}
                          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-extrabold text-slate-900 text-sm">{q.courseInterested}</span>
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                                {q.serviceNeeded}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Applied on {new Date(q.createdAt).toLocaleDateString()} at {new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full font-bold text-[11px] flex items-center gap-1 ${
                              q.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                              q.status === 'Contacted' ? 'bg-blue-100 text-blue-800' :
                              q.status === 'Under Review' ? 'bg-amber-100 text-amber-800' :
                              'bg-indigo-100 text-indigo-800'
                            }`}>
                              <Clock className="w-3 h-3" />
                              <span>Status: {q.status}</span>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
