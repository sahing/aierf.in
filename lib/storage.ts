import { Course, StudentQuery, JobPosting, INITIAL_COURSES, INITIAL_QUERIES, INITIAL_JOBS } from './data';
import { getAuthHeaders } from './authStorage';

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  announcementBar: string;
  helplinePhone: string;
  secondaryPhone?: string;
  helplineEmail: string;
  officeAddress?: string;
  regionalBranchAddress?: string;
  officeHours?: string;
  emergencyNotice: string;
  primaryAccentColor: 'blue' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';
  heroImageUrl: string;
  instituteName: string;
  instituteTagline: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  linkedinUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seoAuthor?: string;
  ogImageUrl?: string;
  canonicalUrl?: string;
  whatsappEnabled?: boolean;
  whatsappNumber?: string;
  whatsappDefaultMessage?: string;
  whatsappSupportAgentName?: string;
  whatsappSupportAgentRole?: string;
  jobsSectionTitle?: string;
  jobsSectionSubtitle?: string;
  jobsSectionBg?: string;
  coursesSectionTitle?: string;
  coursesSectionSubtitle?: string;
  coursesSectionBg?: string;
  servicesSectionTitle?: string;
  servicesSectionSubtitle?: string;
  servicesSectionBg?: string;
  whyTrustSectionTitle?: string;
  whyTrustSectionSubtitle?: string;
  whyTrustSectionBg?: string;
  processSectionTitle?: string;
  processSectionSubtitle?: string;
  processSectionBg?: string;
  aboutSectionTitle?: string;
  aboutSectionSubtitle?: string;
  aboutSectionBg?: string;
  contactSectionTitle?: string;
  contactSectionSubtitle?: string;
  contactSectionBg?: string;
  financialAidBadge?: string;
  financialAidTitle?: string;
  financialAidSubtitle?: string;
  financialAidDescription?: string;
  financialAidFeatures?: string;
  financialAidCallDeskPhone?: string;
  financialAidCallDeskNotice?: string;
  customSections?: CustomSectionItem[];
  themeMode?: 'light' | 'dark';
  smtpEnabled?: boolean;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  smtpSecure?: boolean;
  smtpFromEmail?: string;
  smtpFromName?: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  contentHtml: string;
  bgStyle?: 'light' | 'slate' | 'dark' | 'gradient';
  buttonText?: string;
  buttonUrl?: string;
  isActive: boolean;
  order: number;
  createdAt?: string;
}

export interface StaffPermissions {
  canManageLeads: boolean;
  canManageCourses: boolean;
  canManageMedia: boolean;
  canManageSiteContent: boolean;
  canManageStaff: boolean;
}

export interface StaffUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'Administrator' | 'Senior Counsellor' | 'Academic Director' | 'Admission Staff';
  permissions: StaffPermissions;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  type: 'Course' | 'Job' | 'General';
  description?: string;
}

const STORAGE_KEYS = {
  COURSES: 'clc_courses_v1',
  JOBS: 'clc_jobs_v1',
  QUERIES: 'clc_queries_v1',
  SETTINGS: 'clc_site_settings_v1',
  STAFF: 'clc_staff_users_v1',
  CATEGORIES: 'clc_categories_v1',
};

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'cat-1', name: 'Healthcare & Nursing', type: 'General', description: 'Nursing, B.Sc Nursing, GNM, MBBS & Medical Stream' },
  { id: 'cat-2', name: 'Medical', type: 'Course', description: 'MBBS, BDS, MD Medical admissions and clinical streams' },
  { id: 'cat-3', name: 'Nursing', type: 'Course', description: 'B.Sc Nursing, GNM, Post Basic B.Sc Nursing' },
  { id: 'cat-4', name: 'Engineering & Tech', type: 'General', description: 'B.Tech, Polytechnic Diploma, Computer Science & IT' },
  { id: 'cat-5', name: 'Pharmacy', type: 'Course', description: 'B.Pharm, D.Pharm, M.Pharm degree courses' },
  { id: 'cat-6', name: 'Management & BBA', type: 'General', description: 'MBA, BBA, Hospital Management, Hospitality' },
  { id: 'cat-7', name: 'IT & Software', type: 'Job', description: 'Software Development, Web Engineering, IT Support' },
  { id: 'cat-8', name: 'Customer Support & BPO', type: 'Job', description: 'Customer Helpline, Telecaller, Operations' },
  { id: 'cat-9', name: 'Hospitality & Hotel Mgmt', type: 'Job', description: 'Hotel Operations, Front Office, F&B Service' },
  { id: 'cat-10', name: 'Finance & Accounts', type: 'Job', description: 'Accounts Executive, GST Practitioner, Banking' },
  { id: 'cat-11', name: 'Paramedical & Allied Health', type: 'Course', description: 'DMLT, BMLT, Radiology, Physiotherapy' },
  { id: 'cat-12', name: 'General Career Guidance', type: 'General', description: 'General education counseling and placement guidance' },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Lifting Careers, Empowering Your Future',
  heroSubtitle: 'Career Lift Consultancy provides direct college admission guidance, WBSCC loan support, and recruitment placement services for Job Seekers and Students.',
  announcementBar: '🚀 Urgent Job Openings & College Admissions Open for 2026 Session | Contact Career Lift Consultancy Helpline',
  helplinePhone: '+91 77974 30255',
  secondaryPhone: '+91 77974 30255',
  helplineEmail: 'careerliftplacement@gmail.com',
  officeAddress: 'Rahana 2 No. More, Amdanga, North 24 Parganas, West Bengal, India - 743221',
  regionalBranchAddress: 'Kolkata & Siliguri Placement Offices, West Bengal, India',
  officeHours: 'Monday – Saturday: 10:00 AM – 6:00 PM (Sunday: By Appointment)',
  emergencyNotice: 'Free Career Counselling, Job Placement Drives & College Guidance Seminars Available Every Saturday.',
  primaryAccentColor: 'blue',
  heroImageUrl: '/logo.jpeg',
  instituteName: 'Career Lift Consultancy',
  instituteTagline: 'LIFTING CAREERS, EMPOWERING FUTURE',
  jobsSectionTitle: 'Current Job Openings & Hiring Drives',
  jobsSectionSubtitle: 'Explore verified job opportunities across Healthcare, BPO, IT, Hospitality, and Corporate sectors. Apply directly through Career Lift Consultancy.',
  jobsSectionBg: 'dark',
  coursesSectionTitle: 'Explore Popular Courses & Direct Admissions',
  coursesSectionSubtitle: 'Comprehensive undergraduate, diploma, and postgraduate courses with direct admission support & WBSCC loan assistance.',
  coursesSectionBg: 'slate',
  servicesSectionTitle: 'Our Expert Consultancy Services',
  servicesSectionSubtitle: 'From direct college admission guidance to educational loans and job placements, we support your full career lifecycle.',
  servicesSectionBg: 'white',
  whyTrustSectionTitle: 'Why Choose Career Lift Consultancy?',
  whyTrustSectionSubtitle: 'We provide transparent, student-first educational guidance and guaranteed recruitment placement assistance.',
  whyTrustSectionBg: 'white',
  processSectionTitle: 'Four Simple Steps to Academic & Career Success',
  processSectionSubtitle: 'We guide you smoothly from career discovery to final university enrollment and recruitment placement.',
  processSectionBg: 'slate',
  aboutSectionTitle: 'About Career Lift Consultancy',
  aboutSectionSubtitle: 'Your trusted partner in educational admissions, WBSCC student credit card guidance, and job placement drives.',
  aboutSectionBg: 'white',
  contactSectionTitle: 'Send Us Your Educational Query',
  contactSectionSubtitle: 'Fill in your details below and our senior counsellors will contact you within 24 hours.',
  contactSectionBg: 'white',
  financialAidBadge: 'Financial Aid Experts',
  financialAidTitle: 'Education Loan & WB Student Credit Card Assistance',
  financialAidSubtitle: 'Financial Aid Experts',
  financialAidDescription: 'We bridge the gap between financial institutions and aspiring students. Our team meticulously verifies income documents, collateral options, and university bonafides to ensure hassle-free loan approvals.',
  financialAidFeatures: 'Nationalized Banks (SBI, PNB, Bank of Baroda, Canara)\nPrivate Banks & Specialized Education Financing\nNBFC Guidance with Flexible Terms\nWest Bengal Student Credit Card Portal Assistance\nComprehensive Bank Loan Documentation & Bonafide Papers\nEMI Guidance & Repayment Grace Period Planning\nCustomized Financial Planning for Economically Weaker Sections',
  financialAidCallDeskPhone: '+91 81161 31986',
  financialAidCallDeskNotice: 'Contact our financial counsellors today for free guidance on low-interest education loans and government subsidies.',
  customSections: [
    {
      id: 'custom-sec-1',
      title: 'Free Career Guidance & Scholarship Seminars 2026',
      subtitle: 'Join our weekly offline and online counselling sessions led by industry directors.',
      badge: 'SPECIAL ANNOUNCEMENT',
      contentHtml: '<p class="text-sm leading-relaxed mb-4">Career Lift Consultancy conducts <strong>weekly free career workshops</strong> for high school and college graduates across West Bengal. Learn about high-growth career tracks in Healthcare, Nursing, IT, and Management.</p><ul class="list-disc pl-5 text-sm space-y-1"><li>Direct 1-on-1 interaction with University Academic Directors</li><li>Instant eligibility check for WBSCC (West Bengal Student Credit Card)</li><li>On-spot job interview pre-screening for final year candidates</li></ul>',
      bgStyle: 'gradient',
      buttonText: 'Book Free Seat Now',
      buttonUrl: '#contact',
      isActive: true,
      order: 1,
      createdAt: '2026-08-21T08:00:00.000Z',
    }
  ],
  facebookUrl: 'https://www.facebook.com/profile.php?id=61577050235335',
  instagramUrl: 'https://instagram.com/careerliftconsultancy',
  youtubeUrl: 'https://youtube.com/@careerliftconsultancy',
  linkedinUrl: 'https://linkedin.com/company/careerliftconsultancy',
  seoTitle: 'Career Lift Consultancy | Job Placement & College Admissions',
  seoDescription: 'Career Lift Consultancy provides expert recruitment job placement, direct college admission guidance, WBSCC loan support, and career counseling.',
  seoKeywords: 'Career Lift Consultancy, Job Placement Kolkata, Urgent Jobs West Bengal, Education Loan Assistance, Student Credit Card, Nursing Admission, Engineering Jobs',
  seoAuthor: 'Career Lift Consultancy',
  ogImageUrl: '/logo.jpeg',
  canonicalUrl: 'https://careerlift.in',
  whatsappEnabled: true,
  whatsappNumber: '+917797430255',
  whatsappDefaultMessage: 'Hello Career Lift Consultancy! I am interested in job openings and course admission details.',
  whatsappSupportAgentName: 'Career Lift Helpline',
  whatsappSupportAgentRole: 'Senior Career Consultant',
  themeMode: 'light',
  smtpEnabled: false,
  smtpHost: '',
  smtpPort: 587,
  smtpUser: '',
  smtpPass: '',
  smtpSecure: false,
  smtpFromEmail: 'careerliftplacement@gmail.com',
  smtpFromName: 'Career Lift Consultancy Admissions',
};

export const DEFAULT_STAFF_USERS: StaffUser[] = [
  {
    id: 'staff-1',
    username: 'admin',
    name: 'Dr. Sahin Ahmed',
    email: 'admin@aierf.in',
    role: 'Administrator',
    permissions: {
      canManageLeads: true,
      canManageCourses: true,
      canManageMedia: true,
      canManageSiteContent: true,
      canManageStaff: true,
    },
    createdAt: '2026-01-01',
  },
  {
    id: 'staff-2',
    username: 'counsellor_wb',
    name: 'Priyanjali Roy',
    email: 'priyanjali@aierf.in',
    role: 'Senior Counsellor',
    permissions: {
      canManageLeads: true,
      canManageCourses: false,
      canManageMedia: true,
      canManageSiteContent: false,
      canManageStaff: false,
    },
    createdAt: '2026-01-15',
  },
  {
    id: 'staff-3',
    username: 'academic_dir',
    name: 'Prof. S. K. Mukherjee',
    email: 'academic@aierf.in',
    role: 'Academic Director',
    permissions: {
      canManageLeads: true,
      canManageCourses: true,
      canManageMedia: true,
      canManageSiteContent: true,
      canManageStaff: false,
    },
    createdAt: '2026-02-01',
  },
];

export const getStoredCourses = (): Course[] => {
  if (typeof window === 'undefined') return INITIAL_COURSES;
  try {
    const item = localStorage.getItem(STORAGE_KEYS.COURSES);
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(INITIAL_COURSES));
      return INITIAL_COURSES;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load courses from storage', e);
    return INITIAL_COURSES;
  }
};

export const saveStoredCourses = (courses: Course[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_courses', payload: courses }),
    }).catch((err) => console.warn('Course sync warning:', err));
  } catch (e) {
    console.error('Failed to save courses to storage', e);
  }
};

export const getStoredJobs = (): JobPosting[] => {
  if (typeof window === 'undefined') return INITIAL_JOBS;
  try {
    const item = localStorage.getItem(STORAGE_KEYS.JOBS);
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(INITIAL_JOBS));
      return INITIAL_JOBS;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load jobs from storage', e);
    return INITIAL_JOBS;
  }
};

export const saveStoredJobs = (jobs: JobPosting[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
    // Background async sync to backend API
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_jobs', payload: jobs }),
    }).catch((err) => console.warn('Job sync warning:', err));
  } catch (e) {
    console.error('Failed to save jobs to storage', e);
  }
};

export const getStoredCategories = (): CategoryItem[] => {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const item = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load categories from storage', e);
    return DEFAULT_CATEGORIES;
  }
};

export const saveStoredCategories = (categories: CategoryItem[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_categories', payload: categories }),
    }).catch((err) => console.warn('Category sync warning:', err));
  } catch (e) {
    console.error('Failed to save categories to storage', e);
  }
};

export const getStoredQueries = (): StudentQuery[] => {
  if (typeof window === 'undefined') return INITIAL_QUERIES;
  try {
    const item = localStorage.getItem(STORAGE_KEYS.QUERIES);
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.QUERIES, JSON.stringify(INITIAL_QUERIES));
      return INITIAL_QUERIES;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load queries from storage', e);
    return INITIAL_QUERIES;
  }
};

export const saveStoredQueries = (queries: StudentQuery[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.QUERIES, JSON.stringify(queries));
    // Background async sync to MongoDB
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_queries', payload: queries }),
    }).catch((err) => console.warn('MongoDB student query sync warning:', err));
  } catch (e) {
    console.error('Failed to save queries to storage', e);
  }
};

export const triggerAdminEmailNotification = async (query: StudentQuery): Promise<{ success: boolean; message?: string }> => {
  try {
    const res = await fetch('/api/notify-admin-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const data = await res.json();
    return { success: data.status === 'success', message: data.message || data.error };
  } catch (err: any) {
    console.error('Failed to dispatch admin email notification:', err);
    return { success: false, message: err.message };
  }
};

export const getOverdueNewQueries = (queries: StudentQuery[]): StudentQuery[] => {
  const now = Date.now();
  const OVERDUE_THRESHOLD_MS = 48 * 60 * 60 * 1000; // 48 Hours
  return queries.filter((q) => {
    if (q.status !== 'New') return false;
    if (!q.createdAt) return false;
    const ageMs = now - new Date(q.createdAt).getTime();
    return ageMs >= OVERDUE_THRESHOLD_MS;
  });
};

export const triggerOverdueQueryReminders = async (
  queries: StudentQuery[],
  forceQueryId?: string
): Promise<{ success: boolean; message?: string; updatedQueries?: StudentQuery[]; processedCount?: number }> => {
  try {
    const res = await fetch('/api/notify-overdue-queries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ queries, forceQueryId }),
    });
    const data = await res.json();
    if (data.status === 'success' && data.updatedQueries) {
      saveStoredQueries(data.updatedQueries);
    }
    return {
      success: data.status === 'success',
      message: data.message || data.error,
      updatedQueries: data.updatedQueries,
      processedCount: data.processedCount || 0,
    };
  } catch (err: any) {
    console.error('Failed to trigger overdue query reminders:', err);
    return { success: false, message: err.message };
  }
};

export const submitStudentQuery = (newQuery: StudentQuery): void => {
  const existing = getStoredQueries();
  saveStoredQueries([newQuery, ...existing]);
  // Automated email trigger to administrator
  triggerAdminEmailNotification(newQuery);
};

export const getStoredSiteSettings = (): SiteSettings => {
  if (typeof window === 'undefined') return DEFAULT_SITE_SETTINGS;
  try {
    const item = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SITE_SETTINGS));
      return DEFAULT_SITE_SETTINGS;
    }
    return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(item) };
  } catch (e) {
    console.error('Failed to load site settings from storage', e);
    return DEFAULT_SITE_SETTINGS;
  }
};

export const saveStoredSiteSettings = (settings: SiteSettings): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    // Background async sync to MongoDB
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_settings', payload: settings }),
    }).catch((err) => console.warn('MongoDB site settings sync warning:', err));
  } catch (e) {
    console.error('Failed to save site settings to storage', e);
  }
};

export const getStoredStaffUsers = (): StaffUser[] => {
  if (typeof window === 'undefined') return DEFAULT_STAFF_USERS;
  try {
    const item = localStorage.getItem(STORAGE_KEYS.STAFF);
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(DEFAULT_STAFF_USERS));
      return DEFAULT_STAFF_USERS;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load staff users from storage', e);
    return DEFAULT_STAFF_USERS;
  }
};

export const saveStoredStaffUsers = (users: StaffUser[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(users));
    // Background async sync to MongoDB
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_staff', payload: users }),
    }).catch((err) => console.warn('MongoDB staff users sync warning:', err));
  } catch (e) {
    console.error('Failed to save staff users to storage', e);
  }
};

export const resetDataToSeed = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(INITIAL_COURSES));
  localStorage.setItem(STORAGE_KEYS.QUERIES, JSON.stringify(INITIAL_QUERIES));
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SITE_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(DEFAULT_STAFF_USERS));
  
  // Reset MongoDB database
  fetch('/api/admin/data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'reset' }),
  }).catch((err) => console.warn('MongoDB reset warning:', err));
};

export const fetchInitialDataFromMongoDB = async (): Promise<{
  courses?: Course[];
  queries?: StudentQuery[];
  siteSettings?: SiteSettings;
  staffUsers?: StaffUser[];
  categories?: CategoryItem[];
} | null> => {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/admin/data');
    const json = await res.json();
    if (json.status === 'success' && json.data) {
      const { courses, queries, siteSettings, staffUsers, categories } = json.data;
      if (courses && courses.length > 0) {
        localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
      }
      if (queries && queries.length > 0) {
        localStorage.setItem(STORAGE_KEYS.QUERIES, JSON.stringify(queries));
      }
      if (siteSettings) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(siteSettings));
      }
      if (staffUsers && staffUsers.length > 0) {
        localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staffUsers));
      }
      if (categories && categories.length > 0) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
      }
      return json.data;
    }
  } catch (err) {
    console.warn('Could not fetch initial data from MongoDB API:', err);
  }
  return null;
};

export const checkMongoDBHealthStatus = async (): Promise<{
  connected: boolean;
  status: string;
  dbName?: string;
  counts?: { courses: number; queries: number; siteSettings: boolean; staffUsers: number; categories?: number };
  message: string;
}> => {
  try {
    const res = await fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'check_health' }),
    });
    const json = await res.json();
    if (json.status === 'success' && json.connected) {
      return {
        connected: true,
        status: 'Connected',
        dbName: json.dbName,
        counts: json.counts,
        message: json.message || 'MongoDB is connected and operational.',
      };
    }
    return {
      connected: false,
      status: 'Fallback Mode',
      message: json.message || 'MongoDB URI is not configured or server is unavailable.',
    };
  } catch (err: any) {
    return {
      connected: false,
      status: 'Error',
      message: err.message || 'Failed to reach backend endpoint.',
    };
  }
};

export const migrateDataToMongoDB = async (): Promise<{
  success: boolean;
  message: string;
  migrated?: { courses: number; queries: number; siteSettings: boolean; staffUsers: number; categories?: number };
}> => {
  try {
    const payload = {
      courses: getStoredCourses(),
      queries: getStoredQueries(),
      siteSettings: getStoredSiteSettings(),
      staffUsers: getStoredStaffUsers(),
      categories: getStoredCategories(),
    };

    const res = await fetch('/api/admin/data', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ action: 'migrate_all', payload }),
    });
    const json = await res.json();
    if (json.status === 'success') {
      return {
        success: true,
        message: json.message || 'Migration successful!',
        migrated: json.migrated,
      };
    }
    return {
      success: false,
      message: json.message || json.error || 'Migration failed.',
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Failed to connect to backend for migration.',
    };
  }
};



