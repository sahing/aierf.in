import { Course, StudentQuery, INITIAL_COURSES, INITIAL_QUERIES } from './data';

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
  themeMode?: 'light' | 'dark';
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

const STORAGE_KEYS = {
  COURSES: 'aierf_courses_v1',
  QUERIES: 'aierf_queries_v1',
  SETTINGS: 'aierf_site_settings_v1',
  STAFF: 'aierf_staff_users_v1',
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Empowering Higher Education & Student Credit Card Admissions',
  heroSubtitle: 'Angel Institute of Educational Research & Foundation (AIERF) provides direct college admission guidance, WBSCC loan support, and career counseling for Nursing, Medical, Engineering, Pharmacy, and Management streams.',
  announcementBar: '🎯 Admissions Open for 2026-27 Academic Session | West Bengal Student Credit Card & Loan Assistance Active',
  helplinePhone: '+91 81161 31986 / +91 79801 44071',
  secondaryPhone: '+91 79801 44071',
  helplineEmail: 'info@aierf.in',
  officeAddress: 'Rahana 2 No. More, Amdanga, North 24 Parganas, West Bengal, India - 743221',
  regionalBranchAddress: 'Siliguri Branch Office, Hill Cart Road, Siliguri, West Bengal, India',
  officeHours: 'Monday – Saturday: 10:00 AM – 6:00 PM (Sunday: By Appointment)',
  emergencyNotice: 'Free Career Counselling & College Shortlisting Seminars Available Every Saturday at Kolkata & Siliguri Offices.',
  primaryAccentColor: 'blue',
  heroImageUrl: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1200&q=80',
  instituteName: 'Angel Institute (AIERF)',
  instituteTagline: 'Educational Research & Foundation',
  facebookUrl: 'https://facebook.com/aierf.official',
  instagramUrl: 'https://instagram.com/aierf_admissions',
  youtubeUrl: 'https://youtube.com/@angelinstitute',
  linkedinUrl: 'https://linkedin.com/company/angel-institute-aierf',
  seoTitle: 'Angel Institute (AIERF) | Higher Education & Student Credit Card Admissions',
  seoDescription: 'Angel Institute of Educational Research & Foundation (AIERF) provides direct college admission guidance, WBSCC loan support, and career counseling for Nursing, Medical, Engineering, Pharmacy, and Management streams.',
  seoKeywords: 'Education Loan Assistance, Student Credit Card West Bengal, Scholarship Guidance, Career Counselling, Admission Consultancy, MBBS Admission, Nursing Admission, Engineering Admission, Educational NGO, Higher Education Guidance, WB Student Credit Card, Direct College Admissions',
  seoAuthor: 'Angel Institute of Educational Research & Foundation',
  ogImageUrl: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1200&q=80',
  canonicalUrl: 'https://aierf.in',
  whatsappEnabled: true,
  whatsappNumber: '+918116131986',
  whatsappDefaultMessage: 'Hello Angel Institute! I need student admission counselling & course fee details.',
  whatsappSupportAgentName: 'AIERF Admission Helpline',
  whatsappSupportAgentRole: 'Senior Admission Counsellor',
  themeMode: 'light',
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
    // Background async sync to MongoDB
    fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_courses', payload: courses }),
    }).catch((err) => console.warn('MongoDB course sync warning:', err));
  } catch (e) {
    console.error('Failed to save courses to storage', e);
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
} | null> => {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/admin/data');
    const json = await res.json();
    if (json.status === 'success' && json.data) {
      const { courses, queries, siteSettings, staffUsers } = json.data;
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
  counts?: { courses: number; queries: number; siteSettings: boolean; staffUsers: number };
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
  migrated?: { courses: number; queries: number; siteSettings: boolean; staffUsers: number };
}> => {
  try {
    const payload = {
      courses: getStoredCourses(),
      queries: getStoredQueries(),
      siteSettings: getStoredSiteSettings(),
      staffUsers: getStoredStaffUsers(),
    };

    const res = await fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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



