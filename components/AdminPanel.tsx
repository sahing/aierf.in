'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Course, StudentQuery, JobPosting } from '../lib/data';
import {
  getStoredCourses,
  saveStoredCourses,
  getStoredJobs,
  saveStoredJobs,
  getStoredQueries,
  saveStoredQueries,
  resetDataToSeed,
  getStoredSiteSettings,
  saveStoredSiteSettings,
  SiteSettings,
  CustomSectionItem,
  getStoredStaffUsers,
  saveStoredStaffUsers,
  StaffUser,
  getStoredCategories,
  saveStoredCategories,
  CategoryItem,
  DEFAULT_CATEGORIES,
  checkMongoDBHealthStatus,
  migrateDataToMongoDB,
  fetchInitialDataFromMongoDB,
  triggerAdminEmailNotification,
  getOverdueNewQueries,
  triggerOverdueQueryReminders
} from '../lib/storage';
import {
  getAdminSession,
  clearAdminSession,
  setCustomAdminUsername,
  setCustomAdminPassword,
  saveAdminSession,
  getAuthHeaders,
  AdminSession
} from '../lib/authStorage';
import AdminLoginForm from './AdminLoginForm';
import QueryVolumeChart from './QueryVolumeChart';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Briefcase,
  Search,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  X,
  Download,
  RefreshCw,
  FileText,
  MessageSquare,
  Phone,
  Mail,
  Sparkles,
  ShieldCheck,
  Check,
  Building,
  Filter,
  LogOut,
  KeyRound,
  Lock,
  Layers,
  UserCheck,
  Palette,
  Type,
  Globe,
  Sliders,
  UserPlus,
  MessageCircle,
  Sun,
  Moon,
  Clock,
  AlertTriangle,
  BellRing,
  Upload,
  Tag,
  PlusCircle,
  LayoutGrid,
  Megaphone,
  Server,
  Send,
  Landmark
} from 'lucide-react';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged?: () => void;
}

export default function AdminPanel({ isOpen, onClose, onDataChanged }: AdminPanelProps) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'queries' | 'cms' | 'jobs' | 'courses' | 'categories' | 'staff' | 'settings'>('dashboard');

  // Mandatory First Login Credentials Change State
  const [showChangeCredsModal, setShowChangeCredsModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [credsError, setCredsError] = useState('');
  const [credsSuccess, setCredsSuccess] = useState('');

  const [queries, setQueries] = useState<StudentQuery[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);

  // Category State
  const [categories, setCategories] = useState<CategoryItem[]>(() => getStoredCategories());
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    type: 'General' as 'Course' | 'Job' | 'General',
    description: '',
  });

  // Job Add/Edit Modal State
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [jobForm, setJobForm] = useState({
    title: '',
    companyName: '',
    location: '',
    category: 'Healthcare',
    jobType: 'Full-time',
    salaryRange: '₹15,000 - ₹25,000 / month',
    experience: '0 - 2 Years',
    openings: 5,
    description: '',
    requirements: '',
    isUrgent: false,
  });

  // CMS State
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => getStoredSiteSettings());
  const [cmsSaveMsg, setCmsSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [cmsGroupTab, setCmsGroupTab] = useState<'all' | 'branding' | 'marquee' | 'hero' | 'sections' | 'whatsapp' | 'seo' | 'smtp' | 'custom'>('all');
  const [smtpTesting, setSmtpTesting] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Staff State
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>(() => getStoredStaffUsers());
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    username: '',
    email: '',
    role: 'Senior Counsellor' as StaffUser['role'],
  });

  // Filter States for Queries
  const [querySearch, setQuerySearch] = useState('');
  const [queryStatusFilter, setQueryStatusFilter] = useState('All');
  const [queryServiceFilter, setQueryServiceFilter] = useState('All');

  // Follow-up Reminders State
  const [remindersProcessing, setRemindersProcessing] = useState(false);
  const [remindersMsg, setRemindersMsg] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const handleTriggerOverdueReminders = async (forceQueryId?: string) => {
    setRemindersProcessing(true);
    setRemindersMsg(null);
    const res = await triggerOverdueQueryReminders(queries, forceQueryId);
    setRemindersProcessing(false);
    if (res.success) {
      if (res.updatedQueries) {
        setQueries(res.updatedQueries);
      }
      setRemindersMsg({
        type: res.processedCount && res.processedCount > 0 ? 'success' : 'info',
        text: res.message || `Automated 48-hour follow-up reminders processed! (${res.processedCount || 0} notified)`,
      });
      if (onDataChanged) onDataChanged();
      setTimeout(() => setRemindersMsg(null), 6000);
    } else {
      setRemindersMsg({
        type: 'error',
        text: res.message || 'Failed to process overdue query follow-up reminders.',
      });
    }
  };

  // Selected Query for Note editing
  const [editingQueryId, setEditingQueryId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  // Course Add/Edit Modal
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: '',
    category: 'Medical',
    duration: '3 Years',
    eligibility: '',
    description: '',
    careerProspects: '',
    popularInstitutions: '',
  });

  // Security password change in settings
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Database Health & Migration State
  const [dbHealth, setDbHealth] = useState<{
    connected: boolean;
    status: string;
    dbName?: string;
    counts?: { courses: number; queries: number; siteSettings: boolean; staffUsers: number };
    message: string;
  } | null>(null);
  const [dbLoading, setDbLoading] = useState(false);
  const [migrationMsg, setMigrationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCheckDbHealth = async () => {
    setDbLoading(true);
    const result = await checkMongoDBHealthStatus();
    setDbHealth(result);
    setDbLoading(false);
  };

  const handleMigrateToMongoDB = async () => {
    setDbLoading(true);
    setMigrationMsg(null);
    const result = await migrateDataToMongoDB();
    if (result.success) {
      setMigrationMsg({
        type: 'success',
        text: `Data Migration Complete! ${result.migrated?.courses || 0} Courses, ${result.migrated?.queries || 0} Queries, Site Settings, and ${result.migrated?.staffUsers || 0} Staff Users migrated to MongoDB.`,
      });
      handleCheckDbHealth();
      if (onDataChanged) onDataChanged();
    } else {
      setMigrationMsg({
        type: 'error',
        text: `Migration Notice: ${result.message}`,
      });
    }
    setDbLoading(false);
  };

  const handleTestSMTP = async () => {
    setSmtpTesting(true);
    setSmtpTestResult(null);
    try {
      const res = await fetch('/api/admin/test-smtp', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          host: siteSettings.smtpHost,
          port: siteSettings.smtpPort,
          user: siteSettings.smtpUser,
          pass: siteSettings.smtpPass,
          secure: siteSettings.smtpSecure,
          fromEmail: siteSettings.smtpFromEmail,
          fromName: siteSettings.smtpFromName,
          testRecipient: siteSettings.helplineEmail || siteSettings.smtpUser,
        }),
      });
      const data = await res.json();
      setSmtpTestResult({
        success: data.success,
        message: data.message || (data.success ? 'SMTP Connection & Authentication Verified!' : 'SMTP Test Failed'),
      });
    } catch (err: any) {
      setSmtpTestResult({
        success: false,
        message: err?.message || 'Error connecting to SMTP test endpoint',
      });
    } finally {
      setSmtpTesting(false);
    }
  };

  const handleRefreshSummary = useCallback(async () => {
    setDbLoading(true);
    setQueries(getStoredQueries());
    setCourses(getStoredCourses());
    setJobs(getStoredJobs());
    setSiteSettings(getStoredSiteSettings());
    setStaffUsers(getStoredStaffUsers());
    setCategories(getStoredCategories());

    const result = await fetchInitialDataFromMongoDB();
    if (result) {
      if (result.queries) setQueries(result.queries);
      if (result.courses) setCourses(result.courses);
      if (result.siteSettings) setSiteSettings(result.siteSettings);
      if (result.staffUsers) setStaffUsers(result.staffUsers);
      if (result.categories) setCategories(result.categories);
    }
    await handleCheckDbHealth();
    setDbLoading(false);
  }, []);

  // Category Management Handlers
  const handleOpenCategoryModal = (catToEdit?: CategoryItem) => {
    if (catToEdit) {
      setEditingCategory(catToEdit);
      setCategoryForm({
        name: catToEdit.name,
        type: catToEdit.type,
        description: catToEdit.description || '',
      });
    } else {
      setEditingCategory(null);
      setCategoryForm({
        name: '',
        type: 'General',
        description: '',
      });
    }
    setShowCategoryModal(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;

    if (editingCategory) {
      const updated = categories.map((c) =>
        c.id === editingCategory.id
          ? {
            ...c,
            name: categoryForm.name.trim(),
            type: categoryForm.type,
            description: categoryForm.description.trim(),
          }
          : c
      );
      setCategories(updated);
      saveStoredCategories(updated);
    } else {
      const newCat: CategoryItem = {
        id: `cat-${Date.now()}`,
        name: categoryForm.name.trim(),
        type: categoryForm.type,
        description: categoryForm.description.trim(),
      };
      const updated = [...categories, newCat];
      setCategories(updated);
      saveStoredCategories(updated);
    }

    setShowCategoryModal(false);
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteCategory = (id: string) => {
    if (!confirm('Are you sure you want to delete this category? Courses and jobs linked to it will remain intact.')) return;
    const updated = categories.filter((c) => c.id !== id);
    setCategories(updated);
    saveStoredCategories(updated);
    if (onDataChanged) onDataChanged();
  };

  useEffect(() => {
    if (isOpen) {
      queueMicrotask(() => {
        const sess = getAdminSession();
        setSession(sess);
        if (sess?.user?.mustChangePassword) {
          setShowChangeCredsModal(true);
        }
        handleRefreshSummary();
      });
    }
  }, [isOpen, handleRefreshSummary]);

  const handleChangeDefaultCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setCredsError('');
    setCredsSuccess('');

    const trimmedUsername = newUsername.trim();
    if (!trimmedUsername || trimmedUsername.length < 4) {
      setCredsError('Username must be at least 4 characters long.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setCredsError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setCredsError('New Password and Confirm Password do not match.');
      return;
    }
    if (trimmedUsername.toLowerCase() === 'admin' && newPassword === 'angel@admin2026') {
      setCredsError('You must choose a new username and password different from the default.');
      return;
    }

    setCustomAdminUsername(trimmedUsername);
    setCustomAdminPassword(newPassword);

    const updatedSession: AdminSession = {
      ...session!,
      user: {
        ...session!.user,
        username: trimmedUsername,
        mustChangePassword: false,
      },
    };
    saveAdminSession(updatedSession);
    setSession(updatedSession);

    setCredsSuccess('Security Update Success! Your new admin username and password have been saved.');
    setTimeout(() => {
      setShowChangeCredsModal(false);
      setCredsSuccess('');
    }, 1500);
  };

  if (!isOpen) return null;

  // Render Login Modal if not authenticated
  if (!session) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
        <AdminLoginForm
          onSuccess={() => {
            setSession(getAdminSession());
            setQueries(getStoredQueries());
            setCourses(getStoredCourses());
          }}
          onCancel={onClose}
        />
      </div>
    );
  }

  const handleLogout = () => {
    clearAdminSession();
    setSession(null);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setCustomAdminPassword(newPassword);
    setPasswordMsg({ type: 'success', text: 'Admin password updated successfully! Use your new password for future logins.' });
    setNewPassword('');
    setConfirmPassword('');
  };

  // Query handlers
  const handleUpdateQueryStatus = (id: string, newStatus: StudentQuery['status']) => {
    const updated = queries.map((q) => (q.id === id ? { ...q, status: newStatus } : q));
    setQueries(updated);
    saveStoredQueries(updated);
    if (onDataChanged) onDataChanged();
  };

  const handleSaveNotes = (id: string) => {
    const updated = queries.map((q) => (q.id === id ? { ...q, counselorNotes: noteInput } : q));
    setQueries(updated);
    saveStoredQueries(updated);
    setEditingQueryId(null);
    setNoteInput('');
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteQuery = (id: string) => {
    if (!confirm('Are you sure you want to delete this student query?')) return;
    const updated = queries.filter((q) => q.id !== id);
    setQueries(updated);
    saveStoredQueries(updated);
    if (onDataChanged) onDataChanged();
  };

  // Course handlers
  const handleToggleCourseActive = (id: string) => {
    const updated = courses.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c));
    setCourses(updated);
    saveStoredCourses(updated);
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteCourse = (id: string) => {
    if (!confirm('Are you sure you want to delete this course listing?')) return;
    const updated = courses.filter((c) => c.id !== id);
    setCourses(updated);
    saveStoredCourses(updated);
    if (onDataChanged) onDataChanged();
  };

  const handleOpenCourseModal = (courseToEdit?: Course) => {
    if (courseToEdit) {
      setEditingCourse(courseToEdit);
      setCourseForm({
        title: courseToEdit.title,
        category: courseToEdit.category,
        duration: courseToEdit.duration,
        eligibility: courseToEdit.eligibility,
        description: courseToEdit.description,
        careerProspects: courseToEdit.careerProspects.join(', '),
        popularInstitutions: courseToEdit.popularInstitutions || '',
      });
    } else {
      setEditingCourse(null);
      setCourseForm({
        title: '',
        category: 'Medical',
        duration: '3 Years',
        eligibility: '',
        description: '',
        careerProspects: 'Career 1, Career 2',
        popularInstitutions: '',
      });
    }
    setShowCourseModal(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.title) return;

    const careersArr = courseForm.careerProspects
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingCourse) {
      const updated = courses.map((c) =>
        c.id === editingCourse.id
          ? {
            ...c,
            title: courseForm.title,
            category: courseForm.category,
            duration: courseForm.duration,
            eligibility: courseForm.eligibility,
            description: courseForm.description,
            careerProspects: careersArr,
            popularInstitutions: courseForm.popularInstitutions,
          }
          : c
      );
      setCourses(updated);
      saveStoredCourses(updated);
    } else {
      const newCourse: Course = {
        id: `c-${Date.now()}`,
        title: courseForm.title,
        category: courseForm.category,
        duration: courseForm.duration,
        eligibility: courseForm.eligibility,
        description: courseForm.description,
        careerProspects: careersArr,
        popularInstitutions: courseForm.popularInstitutions,
        isActive: true,
      };
      const updated = [newCourse, ...courses];
      setCourses(updated);
      saveStoredCourses(updated);
    }

    setShowCourseModal(false);
    if (onDataChanged) onDataChanged();
  };

  // Job Posting Handlers
  const handleToggleJobActive = (id: string) => {
    const updated = jobs.map((j) => (j.id === id ? { ...j, isActive: !j.isActive } : j));
    setJobs(updated);
    saveStoredJobs(updated);
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteJob = (id: string) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;
    const updated = jobs.filter((j) => j.id !== id);
    setJobs(updated);
    saveStoredJobs(updated);
    if (onDataChanged) onDataChanged();
  };

  const handleOpenJobModal = (jobToEdit?: JobPosting) => {
    if (jobToEdit) {
      setEditingJob(jobToEdit);
      setJobForm({
        title: jobToEdit.title,
        companyName: jobToEdit.companyName,
        location: jobToEdit.location,
        category: jobToEdit.category,
        jobType: jobToEdit.jobType,
        salaryRange: jobToEdit.salaryRange,
        experience: jobToEdit.experience,
        openings: jobToEdit.openings,
        description: jobToEdit.description,
        requirements: jobToEdit.requirements,
        isUrgent: jobToEdit.isUrgent || false,
      });
    } else {
      setEditingJob(null);
      setJobForm({
        title: '',
        companyName: '',
        location: 'Kolkata, West Bengal',
        category: 'Healthcare',
        jobType: 'Full-time',
        salaryRange: '₹15,000 - ₹25,000 / month',
        experience: '0 - 2 Years',
        openings: 5,
        description: '',
        requirements: '',
        isUrgent: false,
      });
    }
    setShowJobModal(true);
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title || !jobForm.companyName) return;

    if (editingJob) {
      const updated = jobs.map((j) =>
        j.id === editingJob.id
          ? {
            ...j,
            ...jobForm,
          }
          : j
      );
      setJobs(updated);
      saveStoredJobs(updated);
    } else {
      const newJob: JobPosting = {
        id: `job-${Date.now()}`,
        ...jobForm,
        createdAt: new Date().toISOString().slice(0, 10),
        isActive: true,
      };
      const updated = [newJob, ...jobs];
      setJobs(updated);
      saveStoredJobs(updated);
    }

    setShowJobModal(false);
    if (onDataChanged) onDataChanged();
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Mobile', 'Email', 'Course Interested', 'Qualification', 'Service Needed', 'Status', 'Date', 'Message', 'Notes'];
    const rows = queries.map((q) => [
      q.id,
      `"${q.name}"`,
      `"${q.mobile}"`,
      `"${q.email}"`,
      `"${q.courseInterested}"`,
      `"${q.currentQualification}"`,
      `"${q.serviceNeeded}"`,
      `"${q.status}"`,
      `"${q.createdAt}"`,
      `"${q.message.replace(/"/g, '""')}"`,
      `"${(q.counselorNotes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const safeName = (siteSettings.instituteName || 'Consultancy').replace(/[^a-zA-Z0-9]/g, '_');
    link.setAttribute('download', `${safeName}_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetDefaults = () => {
    if (!confirm('Are you sure you want to reset all courses, CMS text, and queries to initial seed dataset?')) return;
    resetDataToSeed();
    setQueries(getStoredQueries());
    setCourses(getStoredCourses());
    setSiteSettings(getStoredSiteSettings());
    setStaffUsers(getStoredStaffUsers());
    if (onDataChanged) onDataChanged();
  };

  const handleSaveCMS = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredSiteSettings(siteSettings);
    setCmsSaveMsg({ type: 'success', text: 'CMS site settings, contact details, SEO meta tags, and theme saved live and updated across the website!' });
    if (onDataChanged) onDataChanged();
    setTimeout(() => setCmsSaveMsg(null), 3500);
  };

  const handleExportSettingsJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(siteSettings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aierf-site-settings-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setCmsSaveMsg({ type: 'success', text: 'Downloaded aierf-site-settings.json backup file successfully!' });
    setTimeout(() => setCmsSaveMsg(null), 3000);
  };

  const handleImportSettingsJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && typeof parsed === 'object') {
            const merged = { ...siteSettings, ...parsed };
            setSiteSettings(merged);
            saveStoredSiteSettings(merged);
            setCmsSaveMsg({ type: 'success', text: 'Site settings file imported and replaced successfully!' });
            if (onDataChanged) onDataChanged();
            setTimeout(() => setCmsSaveMsg(null), 3500);
          }
        } catch (err) {
          setCmsSaveMsg({ type: 'error', text: 'Invalid JSON settings file format.' });
        }
      };
    }
  };

  const handleToggleStaffPermission = (staffId: string, permKey: keyof StaffUser['permissions']) => {
    const updated = staffUsers.map((u) => {
      if (u.id === staffId) {
        return {
          ...u,
          permissions: {
            ...u.permissions,
            [permKey]: !u.permissions[permKey],
          },
        };
      }
      return u;
    });
    setStaffUsers(updated);
    saveStoredStaffUsers(updated);
    if (onDataChanged) onDataChanged();
  };

  const handleAddStaffUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name || !staffForm.username) return;

    const newUser: StaffUser = {
      id: `staff-${Date.now()}`,
      name: staffForm.name,
      username: staffForm.username.toLowerCase().replace(/\s+/g, '_'),
      email: staffForm.email || `${staffForm.username}@aierf.in`,
      role: staffForm.role,
      permissions: {
        canManageLeads: true,
        canManageCourses: staffForm.role === 'Administrator' || staffForm.role === 'Academic Director',
        canManageMedia: true,
        canManageSiteContent: staffForm.role === 'Administrator' || staffForm.role === 'Academic Director',
        canManageStaff: staffForm.role === 'Administrator',
      },
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const updated = [...staffUsers, newUser];
    setStaffUsers(updated);
    saveStoredStaffUsers(updated);
    setShowStaffModal(false);
    setStaffForm({ name: '', username: '', email: '', role: 'Senior Counsellor' });
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteStaffUser = (staffId: string) => {
    if (staffUsers.length <= 1) {
      alert('Cannot delete the primary administrator account.');
      return;
    }
    if (!confirm('Are you sure you want to remove this staff account?')) return;
    const updated = staffUsers.filter((u) => u.id !== staffId);
    setStaffUsers(updated);
    saveStoredStaffUsers(updated);
    if (onDataChanged) onDataChanged();
  };

  // Filtered queries
  const filteredQueries = queries.filter((q) => {
    const matchesSearch =
      q.name.toLowerCase().includes(querySearch.toLowerCase()) ||
      q.mobile.toLowerCase().includes(querySearch.toLowerCase()) ||
      q.courseInterested.toLowerCase().includes(querySearch.toLowerCase()) ||
      q.email.toLowerCase().includes(querySearch.toLowerCase());

    let matchesStatus = true;
    if (queryStatusFilter !== 'All') {
      if (queryStatusFilter === 'Overdue') {
        const now = Date.now();
        const ageMs = q.createdAt ? now - new Date(q.createdAt).getTime() : 0;
        matchesStatus = q.status === 'New' && ageMs >= 48 * 60 * 60 * 1000;
      } else if (queryStatusFilter === 'Resolved') {
        matchesStatus = q.status === 'Resolved' || q.status === 'Approved' || q.status === 'Closed';
      } else if (queryStatusFilter === 'Contacted') {
        matchesStatus = q.status === 'Contacted' || q.status === 'Under Review';
      } else {
        matchesStatus = q.status === queryStatusFilter;
      }
    }

    const matchesService = queryServiceFilter === 'All' || q.serviceNeeded === queryServiceFilter;

    return matchesSearch && matchesStatus && matchesService;
  });

  // Query status counts for task prioritization
  const queryCounts = {
    total: queries.length,
    newCount: queries.filter((q) => q.status === 'New').length,
    overdueCount: getOverdueNewQueries(queries).length,
    contactedCount: queries.filter((q) => q.status === 'Contacted' || q.status === 'Under Review').length,
    resolvedCount: queries.filter((q) => q.status === 'Resolved' || q.status === 'Approved' || q.status === 'Closed').length,
  };

  // Metrics
  const totalQueries = queries.length;
  const newQueries = queries.filter((q) => q.status === 'New').length;
  const approvedQueries = queries.filter((q) => q.status === 'Approved').length;
  const loanQueries = queries.filter((q) => q.serviceNeeded === 'Education Loan' || q.serviceNeeded === 'Student Credit Card').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">

        {/* Admin Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">
                  {siteSettings.instituteName || 'Career Lift Consultancy'} — Management Panel
                </h2>
                <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  ADMIN PORTAL
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Manage student inquiries, course catalog, loan/scholarship status & applications
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {session && (
              <div className="hidden sm:flex items-center gap-2 bg-slate-800 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <div className="text-left">
                  <span className="font-bold text-white block leading-tight">{session.user.username}</span>
                  <span className="text-[10px] text-amber-300 font-medium">{session.user.role}</span>
                </div>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 border border-rose-500/30"
              title="Log Out of Admin Panel"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden xs:inline">Log Out</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2 flex items-center justify-between overflow-x-auto shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'dashboard'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('queries')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'queries'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>Student Inquiries</span>
              {newQueries > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {newQueries}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('cms')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'cms'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Type className="w-4 h-4 text-amber-300" />
              <span>CMS & Site Content</span>
            </button>

            <button
              onClick={() => setActiveTab('jobs')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'jobs'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Briefcase className="w-4 h-4 text-amber-400" />
              <span>Job Openings ({jobs.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('courses')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'courses'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Course Catalog ({courses.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'categories'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Tag className="w-4 h-4 text-emerald-500" />
              <span>Categories ({categories.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('staff')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'staff'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>Staff & Roles ({staffUsers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'settings'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
                }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Security & Passwords</span>
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors hidden sm:flex"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Tab Body Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50">

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">

              {/* Header Banner & Live Connectivity Bar */}
              <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-blue-500/20 text-blue-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-blue-400/30">
                      LIVE SYSTEM DASHBOARD
                    </span>
                    {dbHealth?.connected ? (
                      <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        MongoDB Connected ({dbHealth.dbName})
                      </span>
                    ) : (
                      <span className="bg-amber-500/20 text-amber-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-amber-400/30">
                        Local Persistence Active
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-black tracking-tight text-white">
                    Executive Summary & Operational Portal
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Real-time monitoring of student queries, course directory, CMS configurations, and staff assignments.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleRefreshSummary}
                    disabled={dbLoading}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-2 border border-slate-700 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dbLoading ? 'animate-spin' : ''}`} />
                    <span>Sync & Refresh Data</span>
                  </button>

                  <button
                    onClick={handleExportCSV}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Leads CSV</span>
                  </button>
                </div>
              </div>

              {/* Key Summary Cards (4 Cards Grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                {/* Card 1: Student Inquiries */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Total Student Queries</span>
                      <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-slate-900">{totalQueries}</span>
                      <span className="text-xs text-slate-500 font-medium">applications</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-red-500" /> New Leads
                      </span>
                      <span className="font-extrabold text-red-600">{newQueries}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> Approved
                      </span>
                      <span className="font-extrabold text-emerald-600">{approvedQueries}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500" /> Loan/WBSCC
                      </span>
                      <span className="font-extrabold text-amber-700">{loanQueries}</span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Active Courses */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Active Courses</span>
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-slate-900">
                        {courses.filter(c => c.isActive !== false).length}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">/ {courses.length} total</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">Medical & Nursing</span>
                      <span className="font-extrabold text-slate-800">
                        {courses.filter(c => c.category === 'Medical' || c.category === 'Nursing').length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">Paramedical & Pharmacy</span>
                      <span className="font-extrabold text-slate-800">
                        {courses.filter(c => c.category === 'Paramedical' || c.category === 'Pharmacy').length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">Engineering & Mgmt</span>
                      <span className="font-extrabold text-slate-800">
                        {courses.filter(c => c.category === 'Engineering' || c.category === 'Management').length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 3: CMS & Site Settings */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">CMS & Site Config</span>
                      <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                        <Type className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="truncate">
                      <h4 className="text-sm font-black text-slate-900 truncate" title={siteSettings.instituteName}>
                        {siteSettings.instituteName || 'Angel Institute'}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate" title={siteSettings.instituteTagline}>
                        {siteSettings.instituteTagline || 'Educational Research & Foundation'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium truncate max-w-[120px]">Helpline</span>
                      <span className="font-bold text-blue-700 truncate max-w-[120px]" title={siteSettings.helplinePhone}>
                        {siteSettings.helplinePhone || '+91 9876543210'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Theme Accent</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 capitalize">
                        {siteSettings.primaryAccentColor || 'blue'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Announcement</span>
                      <span className="text-emerald-700 font-extrabold text-[10px]">Active</span>
                    </div>
                  </div>
                </div>

                {/* Card 4: Staff & Operational Health */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Staff & System</span>
                      <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                        <Building className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-slate-900">{staffUsers.length}</span>
                      <span className="text-xs text-slate-500 font-medium">team members</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Database</span>
                      <span className="font-extrabold text-slate-900">
                        {dbHealth?.connected ? 'MongoDB' : 'Local Storage'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Active Session</span>
                      <span className="font-extrabold text-emerald-600 truncate max-w-[100px]">
                        {session?.user?.username || 'Administrator'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">System Status</span>
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Operational
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* 30-Day Student Queries Chart Visualization */}
              <QueryVolumeChart queries={queries} />

              {/* Detailed Summary Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Card A: Recent Student Queries Activity */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-700" />
                        Recent Student Inquiries Summary
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Latest inquiries submitted via application forms, loans, or course details
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('queries')}
                      className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline flex items-center gap-1"
                    >
                      <span>Manage All ({totalQueries})</span>
                      <span>→</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] uppercase font-bold text-slate-500 bg-slate-50">
                          <th className="p-3">Student Name</th>
                          <th className="p-3">Contact</th>
                          <th className="p-3">Course</th>
                          <th className="p-3">Service</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {queries.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-6 text-center text-slate-500 text-xs">
                              No student queries submitted yet.
                            </td>
                          </tr>
                        ) : (
                          queries.slice(0, 5).map((q) => (
                            <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="p-3 font-extrabold text-slate-900">{q.name}</td>
                              <td className="p-3 text-slate-600 font-mono text-[11px]">{q.mobile}</td>
                              <td className="p-3 font-semibold text-blue-700">{q.courseInterested}</td>
                              <td className="p-3 text-slate-700">{q.serviceNeeded}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${q.status === 'New' ? 'bg-red-100 text-red-800' :
                                  q.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                                    q.status === 'Contacted' ? 'bg-blue-100 text-blue-800' :
                                      'bg-amber-100 text-amber-800'
                                  }`}>
                                  {q.status}
                                </span>
                              </td>
                              <td className="p-3 text-slate-500 text-[11px]">
                                {new Date(q.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Card B: Recent Site Settings & CMS Configuration Overview */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Type className="w-4 h-4 text-amber-600" />
                        Site Settings & CMS Overview
                      </h3>
                      <button
                        onClick={() => setActiveTab('cms')}
                        className="text-xs font-bold text-amber-700 hover:underline"
                      >
                        Edit CMS →
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Hero Title & Subtitle</span>
                        <p className="font-extrabold text-slate-900 line-clamp-1">{siteSettings.heroTitle || 'No title set'}</p>
                        <p className="text-slate-600 text-[11px] line-clamp-2">{siteSettings.heroSubtitle || 'No subtitle set'}</p>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Helpline & Contacts</span>
                        <div className="flex items-center justify-between text-slate-800 font-semibold">
                          <span className="flex items-center gap-1 text-[11px]"><Phone className="w-3 h-3 text-blue-600" /> Phone:</span>
                          <span className="font-mono">{siteSettings.helplinePhone || 'Not set'}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-800 font-semibold">
                          <span className="flex items-center gap-1 text-[11px]"><Mail className="w-3 h-3 text-blue-600" /> Email:</span>
                          <span className="font-mono text-[11px]">{siteSettings.helplineEmail || 'Not set'}</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Announcement Bar</span>
                        <p className="text-slate-800 font-medium line-clamp-2 text-[11px] italic">
                          &quot;{siteSettings.announcementBar || 'No active announcement'}&quot;
                        </p>
                      </div>

                      {siteSettings.emergencyNotice && (
                        <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 space-y-1 text-amber-900">
                          <span className="text-[10px] uppercase font-bold text-amber-700 block">Emergency Notice</span>
                          <p className="font-bold text-[11px] line-clamp-2">{siteSettings.emergencyNotice}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('cms')}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 mt-2"
                  >
                    <Palette className="w-3.5 h-3.5 text-amber-400" />
                    <span>Customize Website Content</span>
                  </button>
                </div>

              </div>

              {/* Card C: Active Courses Catalog Overview */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-emerald-600" />
                      Active Courses Directory
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Overview of active academic programs, qualification rules, and durations
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('courses')}
                    className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
                  >
                    <span>Manage Course Catalog ({courses.length})</span>
                    <span>→</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {courses.filter(c => c.isActive !== false).slice(0, 6).map((course) => (
                    <div
                      key={course.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between hover:border-slate-300 transition-all space-y-2"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-blue-100 text-blue-800 uppercase">
                            {course.category}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Active
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1" title={course.title}>
                          {course.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                          Duration: <span className="text-slate-800 font-bold">{course.duration}</span>
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 text-[10px] text-slate-600 truncate">
                        Eligibility: <span className="font-semibold text-slate-800">{course.eligibility}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Student Queries Manager Tab */}
          {activeTab === 'queries' && (
            <div className="space-y-6">

              {/* 48-Hour Overdue Follow-Up Reminders Banner */}
              <div className="bg-gradient-to-r from-red-900 via-rose-900 to-slate-900 text-white p-4 rounded-2xl shadow-md flex flex-wrap items-center justify-between gap-3 border border-red-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-rose-300 font-extrabold shrink-0 border border-white/10">
                    <Clock className="w-5 h-5 text-rose-300 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-black uppercase tracking-wider text-rose-200">Automated 48-Hour Email Reminders</h4>
                      {queryCounts.overdueCount > 0 ? (
                        <span className="bg-rose-500 text-white font-black text-[10px] px-2 py-0.5 rounded-full animate-bounce shadow-xs">
                          {queryCounts.overdueCount} OVERDUE
                        </span>
                      ) : (
                        <span className="bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 font-bold text-[10px] px-2 py-0.5 rounded-full">
                          All Up To Date
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-rose-100/90 font-medium mt-0.5">
                      Sends automated email reminders to administrators and polite status updates to students for inquiries in &quot;New&quot; status for &gt;48 hours.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTriggerOverdueReminders()}
                    disabled={remindersProcessing}
                    className="bg-white hover:bg-rose-50 text-rose-950 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <BellRing className={`w-4 h-4 text-rose-700 ${remindersProcessing ? 'animate-spin' : ''}`} />
                    <span>{remindersProcessing ? 'Evaluating & Emailing...' : 'Trigger 48h Email Reminders'}</span>
                  </button>
                </div>
              </div>

              {remindersMsg && (
                <div className={`p-3 rounded-xl text-xs font-bold flex items-center justify-between shadow-xs ${remindersMsg.type === 'success' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                  remindersMsg.type === 'info' ? 'bg-blue-100 text-blue-900 border border-blue-300' :
                    'bg-rose-100 text-rose-900 border border-rose-300'
                  }`}>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{remindersMsg.text}</span>
                  </div>
                  <button onClick={() => setRemindersMsg(null)} className="text-xs font-black px-2 hover:opacity-70">✕</button>
                </div>
              )}

              {/* Task Prioritization Status Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <button
                  onClick={() => setQueryStatusFilter('All')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${queryStatusFilter === 'All'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">All Inquiries</span>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${queryStatusFilter === 'All' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'
                      }`}>
                      {queryCounts.total}
                    </span>
                  </div>
                  <div className="text-lg font-black mt-1">Total Leads</div>
                  <p className="text-[10px] opacity-75 mt-0.5">All student inquiries logged</p>
                </button>

                <button
                  onClick={() => setQueryStatusFilter('New')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${queryStatusFilter === 'New'
                    ? 'bg-rose-700 text-white border-rose-700 shadow-md ring-2 ring-rose-700/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:bg-rose-50/50'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 group-hover:text-rose-700">New Leads</span>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${queryStatusFilter === 'New' ? 'bg-rose-800 text-rose-100' : 'bg-rose-100 text-rose-800'
                      }`}>
                      {queryCounts.newCount}
                    </span>
                  </div>
                  <div className="text-lg font-black mt-1 text-rose-950 dark:text-rose-100">Unprocessed</div>
                  <p className="text-[10px] opacity-80 mt-0.5">Fresh student requests</p>
                </button>

                <button
                  onClick={() => setQueryStatusFilter('Overdue')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${queryStatusFilter === 'Overdue'
                    ? 'bg-red-800 text-white border-red-800 shadow-md ring-2 ring-red-800/30'
                    : queryCounts.overdueCount > 0
                      ? 'bg-red-50 text-red-950 border-red-300 hover:bg-red-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-red-600 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
                      <span>Overdue (&gt;48h)</span>
                    </span>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${queryStatusFilter === 'Overdue' ? 'bg-red-900 text-red-100' : 'bg-red-200 text-red-900'
                      }`}>
                      {queryCounts.overdueCount}
                    </span>
                  </div>
                  <div className="text-lg font-black mt-1 text-red-950 dark:text-red-100">Needs Action</div>
                  <p className="text-[10px] opacity-80 mt-0.5">Pending &gt; 48 hours in queue</p>
                </button>

                <button
                  onClick={() => setQueryStatusFilter('Contacted')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${queryStatusFilter === 'Contacted'
                    ? 'bg-blue-700 text-white border-blue-700 shadow-md ring-2 ring-blue-700/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Contacted</span>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${queryStatusFilter === 'Contacted' ? 'bg-blue-800 text-blue-100' : 'bg-blue-100 text-blue-800'
                      }`}>
                      {queryCounts.contactedCount}
                    </span>
                  </div>
                  <div className="text-lg font-black mt-1 text-blue-950 dark:text-blue-100">In Progress</div>
                  <p className="text-[10px] opacity-80 mt-0.5">Under counselling & follow-up</p>
                </button>

                <button
                  onClick={() => setQueryStatusFilter('Resolved')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${queryStatusFilter === 'Resolved'
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-md ring-2 ring-emerald-700/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Resolved</span>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${queryStatusFilter === 'Resolved' ? 'bg-emerald-800 text-emerald-100' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                      {queryCounts.resolvedCount}
                    </span>
                  </div>
                  <div className="text-lg font-black mt-1 text-emerald-950 dark:text-emerald-100">Completed</div>
                  <p className="text-[10px] opacity-80 mt-0.5">Approved admissions & closed</p>
                </button>
              </div>

              {/* Search and Filters */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, mobile, email, or course..."
                    value={querySearch}
                    onChange={(e) => setQuerySearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={queryStatusFilter}
                    onChange={(e) => setQueryStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="All">All Statuses</option>
                    <option value="New">New (Unprocessed)</option>
                    <option value="Overdue">🚨 Overdue (&gt;48 Hours)</option>
                    <option value="Contacted">Contacted / In Progress</option>
                    <option value="Resolved">Resolved / Completed</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Closed">Closed</option>
                  </select>

                  <select
                    value={queryServiceFilter}
                    onChange={(e) => setQueryServiceFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="All">All Services</option>
                    <option value="Counselling">Counselling</option>
                    <option value="Education Loan">Education Loan</option>
                    <option value="Scholarship">Scholarship</option>
                    <option value="Student Credit Card">Student Credit Card</option>
                    <option value="Admission Support">Admission Support</option>
                    <option value="Passport & Visa">Passport & Visa</option>
                  </select>
                </div>
              </div>

              {/* Queries Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] uppercase font-bold text-slate-500 bg-slate-50">
                        <th className="p-3.5">Student & Contact</th>
                        <th className="p-3.5">Course / Qualification</th>
                        <th className="p-3.5">Service Requested</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5">Message / Counsellor Notes</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredQueries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-500">
                            No student queries found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredQueries.map((q) => {
                          const isOverdue = q.status === 'New' && Boolean(q.createdAt) && (Date.now() - new Date(q.createdAt).getTime()) >= 48 * 60 * 60 * 1000;
                          const ageHours = q.createdAt ? Math.round((Date.now() - new Date(q.createdAt).getTime()) / (1000 * 60 * 60)) : 0;

                          return (
                            <tr key={q.id} className={`hover:bg-slate-50/80 transition-colors ${isOverdue ? 'bg-red-50/40' : ''}`}>
                              <td className="p-3.5 align-top">
                                <p className="font-extrabold text-slate-900">{q.name}</p>
                                <a href={`tel:${q.mobile}`} className="text-blue-700 hover:underline font-semibold text-[11px] block mt-0.5">
                                  {q.mobile}
                                </a>
                                <p className="text-[10px] text-slate-500">{q.email}</p>
                                <p className="text-[10px] text-slate-400 mt-1">{new Date(q.createdAt).toLocaleString()}</p>

                                {isOverdue && (
                                  <div className="mt-1 flex items-center gap-1 bg-red-100 text-red-900 border border-red-300 text-[10px] font-black px-2 py-0.5 rounded-md max-w-max">
                                    <AlertTriangle className="w-3 h-3 text-red-600 shrink-0 animate-bounce" />
                                    <span>OVERDUE ({ageHours}h in queue)</span>
                                  </div>
                                )}

                                {q.reminderSentAt && (
                                  <p className="text-[10px] text-amber-800 font-bold mt-1 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 max-w-max">
                                    <BellRing className="w-3 h-3 text-amber-600 shrink-0" />
                                    <span>Reminder Sent ({q.reminderCount || 1}x)</span>
                                  </p>
                                )}
                              </td>

                              <td className="p-3.5 align-top">
                                <p className="font-bold text-blue-800">{q.courseInterested}</p>
                                <p className="text-[11px] text-slate-600 mt-0.5">{q.currentQualification}</p>
                              </td>

                              <td className="p-3.5 align-top">
                                <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-800 font-extrabold text-[11px]">
                                  {q.serviceNeeded}
                                </span>
                              </td>

                              <td className="p-3.5 align-top">
                                <select
                                  value={q.status}
                                  onChange={(e) => handleUpdateQueryStatus(q.id, e.target.value as any)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border focus:outline-none transition-colors ${isOverdue ? 'bg-red-600 text-white border-red-700 ring-2 ring-red-400' :
                                    q.status === 'New' ? 'bg-red-50 text-red-800 border-red-200' :
                                      q.status === 'Contacted' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                                        (q.status === 'Resolved' || q.status === 'Approved') ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                          q.status === 'Closed' ? 'bg-slate-100 text-slate-700 border-slate-300' :
                                            'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                >
                                  <option value="New">New</option>
                                  <option value="Contacted">Contacted</option>
                                  <option value="Under Review">Under Review</option>
                                  <option value="Resolved">Resolved</option>
                                  <option value="Approved">Approved</option>
                                  <option value="Closed">Closed</option>
                                </select>
                              </td>

                              <td className="p-3.5 align-top max-w-xs">
                                <p className="text-slate-700 italic text-[11px] leading-relaxed">&quot;{q.message}&quot;</p>

                                {q.counselorNotes && (
                                  <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900">
                                    <strong>Counsellor Note:</strong> {q.counselorNotes}
                                  </div>
                                )}

                                {editingQueryId === q.id ? (
                                  <div className="mt-2 space-y-1">
                                    <textarea
                                      rows={2}
                                      placeholder="Add counsellor internal note..."
                                      value={noteInput}
                                      onChange={(e) => setNoteInput(e.target.value)}
                                      className="w-full p-2 border border-slate-300 rounded-lg text-xs text-slate-900"
                                    />
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={() => handleSaveNotes(q.id)}
                                        className="bg-blue-700 text-white text-[10px] font-bold px-2 py-1 rounded"
                                      >
                                        Save Note
                                      </button>
                                      <button
                                        onClick={() => setEditingQueryId(null)}
                                        className="bg-slate-200 text-slate-800 text-[10px] px-2 py-1 rounded"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setEditingQueryId(q.id);
                                      setNoteInput(q.counselorNotes || '');
                                    }}
                                    className="mt-1 text-[10px] text-blue-700 font-bold hover:underline block"
                                  >
                                    + {q.counselorNotes ? 'Edit' : 'Add'} Counsellor Note
                                  </button>
                                )}
                              </td>

                              <td className="p-3.5 align-top text-right space-y-1.5">
                                <div className="flex flex-col items-end gap-1">
                                  <a
                                    href={`https://wa.me/${q.mobile.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(q.name)},%20this%20is%20${encodeURIComponent(siteSettings.instituteName || 'Career Lift Consultancy')}%20regarding%20your%20query%20for%20${encodeURIComponent(q.courseInterested)}.`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg transition-colors"
                                  >
                                    <MessageSquare className="w-3 h-3" /> WhatsApp
                                  </a>

                                  {(q.status === 'New' || isOverdue) && (
                                    <button
                                      onClick={() => handleTriggerOverdueReminders(q.id)}
                                      disabled={remindersProcessing}
                                      className="inline-flex items-center gap-1 text-[10px] bg-red-700 hover:bg-red-800 text-white font-black px-2 py-1 rounded-lg transition-colors shadow-xs disabled:opacity-60"
                                      title="Send Automated 48-Hour Follow-Up Email Reminder"
                                    >
                                      <Clock className="w-3 h-3 text-amber-200" /> 48h Email Reminder
                                    </button>
                                  )}

                                  <button
                                    onClick={async () => {
                                      const res = await triggerAdminEmailNotification(q);
                                      alert(res.message || 'Automated administrator email notification triggered!');
                                    }}
                                    className="inline-flex items-center gap-1 text-[10px] bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 font-bold px-2 py-1 rounded-lg transition-colors"
                                    title="Resend Automated Email Alert to Administrator"
                                  >
                                    <Mail className="w-3 h-3 text-blue-700" /> Notify Email
                                  </button>
                                </div>

                                <button
                                  onClick={() => handleDeleteQuery(q.id)}
                                  className="text-[11px] text-rose-600 hover:text-rose-800 font-bold p-1 transition-colors"
                                  title="Delete Lead"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* Courses Manager Tab */}
          {activeTab === 'courses' && (
            <div className="space-y-6">

              <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Manage Academic Course Catalog</h3>
                  <p className="text-xs text-slate-500">Add, update eligibility, or hide courses displayed on the public website.</p>
                </div>

                <button
                  onClick={() => handleOpenCourseModal()}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Course</span>
                </button>
              </div>

              {/* Course Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map((c) => (
                  <div key={c.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900">
                          {c.category}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}>
                          {c.isActive ? 'ACTIVE ON SITE' : 'HIDDEN'}
                        </span>
                      </div>

                      <h4 className="text-sm font-extrabold text-slate-900 mt-2">{c.title}</h4>
                      <p className="text-xs text-slate-500 font-medium">Duration: {c.duration}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">{c.description}</p>

                      <div className="mt-2 p-2 bg-slate-50 rounded-lg text-[11px] text-slate-700">
                        <strong>Eligibility:</strong> {c.eligibility}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleCourseActive(c.id)}
                        className={`text-xs font-bold px-3 py-1 rounded-lg ${c.isActive ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                          }`}
                      >
                        {c.isActive ? 'Hide Course' : 'Publish Course'}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenCourseModal(c)}
                          className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-lg"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(c.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* CMS & Content Customizer Tab */}
          {activeTab === 'cms' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 rounded-2xl text-white shadow-lg border border-blue-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <h3 className="text-lg font-black text-white">Site CMS, Contact & SEO Management Portal</h3>
                  </div>
                  <p className="text-xs text-blue-200">
                    Directly manage site-wide text copy, official helpline contact numbers, headquarters addresses, social media, and search engine SEO meta parameters.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportSettingsJSON}
                    className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-2 rounded-xl border border-white/20 flex items-center gap-1.5 transition-colors"
                    title="Export backup configuration file"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Backup Config JSON</span>
                  </button>

                  <label className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold px-3 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors shadow-xs">
                    <Upload className="w-3.5 h-3.5 text-slate-950" />
                    <span>Import/Replace File</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportSettingsJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {cmsSaveMsg && (
                <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs border ${cmsSaveMsg.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-rose-50 text-rose-900 border-rose-300'
                  }`}>
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{cmsSaveMsg.text}</span>
                </div>
              )}

              {/* Sub-Group Navigation Tabs for CMS Management */}
              <div className="bg-slate-900 text-white p-3 rounded-2xl border border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-400 px-2 py-1 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Filter CMS Group:
                </span>
                {[
                  { id: 'all', label: 'All Sections', icon: Layers },
                  { id: 'branding', label: '1. Brand & Contact Info', icon: Building },
                  { id: 'marquee', label: '2. Header Marquee', icon: Megaphone },
                  { id: 'hero', label: '3. Hero & Colors', icon: Palette },
                  { id: 'sections', label: '4. All Page Section Headers (7)', icon: LayoutGrid },
                  { id: 'whatsapp', label: '5. WhatsApp Widget', icon: MessageCircle },
                  { id: 'seo', label: '6. SEO & Meta', icon: Globe },
                  { id: 'smtp', label: '7. Admin SMTP Server', icon: Mail },
                  { id: 'custom', label: '8. Dynamic Custom Sections (WYSIWYG)', icon: Sparkles },
                ].map((g) => {
                  const Icon = g.icon;
                  const isActive = cmsGroupTab === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setCmsGroupTab(g.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{g.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSaveCMS} className="space-y-6">

                {/* 1. Brand Identity & Main Hero Headlines */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'branding') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold pb-3 border-b border-slate-100">
                      <Type className="w-5 h-5 text-blue-700" />
                      <h4 className="text-sm uppercase tracking-wider text-slate-800">1. Brand Identity & Main Hero Headlines</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Institute Display Name *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.instituteName || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, instituteName: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Sub-Tagline *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.instituteTagline || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, instituteTagline: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-medium text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-800 mb-1 text-xs">Hero Main Headline *</label>
                      <input
                        type="text"
                        required
                        value={siteSettings.heroTitle || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, heroTitle: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 text-sm bg-slate-50 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-800 mb-1 text-xs">Hero Detailed Subtitle *</label>
                      <textarea
                        rows={3}
                        required
                        value={siteSettings.heroSubtitle || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, heroSubtitle: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-slate-900 bg-slate-50 focus:bg-white leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                {/* 2. Contact Details & Headquarters Management */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'branding') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold pb-3 border-b border-slate-100">
                      <Phone className="w-5 h-5 text-emerald-600" />
                      <h4 className="text-sm uppercase tracking-wider text-slate-800">2. Contact Details & Office Addresses CMS</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Primary Helpline Phone Number(s) *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.helplinePhone || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, helplinePhone: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="+91 81161 31986 / +91 79801 44071"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Secondary / Direct Phone Number</label>
                        <input
                          type="text"
                          value={siteSettings.secondaryPhone || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, secondaryPhone: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="+91 79801 44071"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Official Helpline Email *</label>
                        <input
                          type="email"
                          required
                          value={siteSettings.helplineEmail || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, helplineEmail: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="info@aierf.in"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Office Hours / Working Schedule *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.officeHours || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, officeHours: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="Monday – Saturday: 10:00 AM – 6:00 PM (Sunday: By Appointment)"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block font-bold text-slate-800 mb-1">Head Office Full Address *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.officeAddress || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, officeAddress: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white font-medium"
                          placeholder="Rahana 2 No. More, Amdanga, North 24 Parganas, West Bengal, India - 743221"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block font-bold text-slate-800 mb-1">Regional Branch Office Address</label>
                        <input
                          type="text"
                          value={siteSettings.regionalBranchAddress || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, regionalBranchAddress: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white font-medium"
                          placeholder="Siliguri Branch Office, Hill Cart Road, Siliguri, West Bengal, India"
                        />
                      </div>
                    </div>

                    {/* Social Media Links */}
                    <div className="pt-3 border-t border-slate-100">
                      <h5 className="text-xs font-bold text-slate-700 uppercase mb-3">Official Social Media Profiles</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Facebook Page URL</label>
                          <input
                            type="text"
                            value={siteSettings.facebookUrl || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, facebookUrl: e.target.value })}
                            className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-slate-50"
                            placeholder="https://facebook.com/..."
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Instagram URL</label>
                          <input
                            type="text"
                            value={siteSettings.instagramUrl || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, instagramUrl: e.target.value })}
                            className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-slate-50"
                            placeholder="https://instagram.com/..."
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">YouTube Channel URL</label>
                          <input
                            type="text"
                            value={siteSettings.youtubeUrl || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, youtubeUrl: e.target.value })}
                            className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-slate-50"
                            placeholder="https://youtube.com/..."
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">LinkedIn URL</label>
                          <input
                            type="text"
                            value={siteSettings.linkedinUrl || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, linkedinUrl: e.target.value })}
                            className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-slate-50"
                            placeholder="https://linkedin.com/..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Top Bar Notice & Scrolling Marquee */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'marquee') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold pb-3 border-b border-slate-100">
                      <Megaphone className="w-5 h-5 text-amber-500" />
                      <h4 className="text-sm uppercase tracking-wider text-slate-800">2. Live Header Marquee & Scrolling Notice Bar</h4>
                    </div>

                    <p className="text-xs text-slate-500">
                      The announcement text below scrolls continuously from right to left as a news ticker marquee in the top header bar of the portal.
                    </p>

                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Top Announcement Marquee Text *</label>
                          <input
                            type="text"
                            required
                            value={siteSettings.announcementBar || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, announcementBar: e.target.value })}
                            className="w-full p-2.5 border border-amber-300 rounded-xl text-slate-900 font-bold bg-amber-50/40 focus:bg-white focus:ring-2 focus:ring-amber-500"
                            placeholder="🚀 Urgent Job Openings & College Admissions Open for 2026 Batch | Contact Career Lift Consultancy"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Emergency Seminar / Event Notice</label>
                          <input
                            type="text"
                            value={siteSettings.emergencyNotice || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, emergencyNotice: e.target.value })}
                            className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                          />
                        </div>
                      </div>

                      {/* Marquee Live Preview */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                          Live Marquee Motion Preview
                        </label>
                        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-amber-300 flex items-center gap-3 overflow-hidden shadow-inner">
                          <span className="bg-amber-500 text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0">
                            Live Marquee
                          </span>
                          <div className="overflow-hidden w-full relative">
                            <div className="animate-marquee-scroll text-xs font-bold whitespace-nowrap">
                              {siteSettings.announcementBar || '🚀 Urgent Job Openings & College Admissions Open for 2026 Session | Contact Career Lift Consultancy'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Hero Campus Photo & Theme Accent Palette */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'hero') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold pb-3 border-b border-slate-100">
                      <Palette className="w-5 h-5 text-amber-600" />
                      <h4 className="text-sm uppercase tracking-wider text-slate-800">3. Campus Photo & Theme Accent Palette</h4>
                    </div>

                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Hero Background Campus Photo URL (Partial e.g. /logo.jpeg or full URL)</label>
                        <input
                          type="text"
                          value={siteSettings.heroImageUrl || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, heroImageUrl: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="/logo.jpeg or https://images.unsplash.com/..."
                        />
                        {siteSettings.heroImageUrl && (
                          <div className="mt-2 relative h-32 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                siteSettings.heroImageUrl.startsWith('http://') ||
                                siteSettings.heroImageUrl.startsWith('https://') ||
                                siteSettings.heroImageUrl.startsWith('/') ||
                                siteSettings.heroImageUrl.startsWith('data:')
                                  ? siteSettings.heroImageUrl
                                  : `/${siteSettings.heroImageUrl}`
                              }
                              alt="Hero Preview"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-2 right-2 bg-slate-900/80 text-white text-[10px] px-2 py-0.5 rounded-md backdrop-blur-xs font-semibold">
                              Photo Preview
                            </span>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-2">Select Primary Theme Accent</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                          {[
                            { id: 'blue', label: 'Trust Blue', class: 'bg-blue-600 text-white' },
                            { id: 'emerald', label: 'Emerald Green', class: 'bg-emerald-600 text-white' },
                            { id: 'indigo', label: 'Royal Indigo', class: 'bg-indigo-600 text-white' },
                            { id: 'amber', label: 'Warm Gold', class: 'bg-amber-500 text-slate-950' },
                            { id: 'rose', label: 'Crimson Red', class: 'bg-rose-600 text-white' },
                            { id: 'slate', label: 'Dark Slate', class: 'bg-slate-800 text-white' },
                          ].map((colorOption) => (
                            <button
                              key={colorOption.id}
                              type="button"
                              onClick={() => setSiteSettings({ ...siteSettings, primaryAccentColor: colorOption.id as any })}
                              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${siteSettings.primaryAccentColor === colorOption.id
                                ? 'border-blue-600 ring-2 ring-blue-600/30 bg-blue-50/50 font-bold'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                                }`}
                            >
                              <div className={`w-6 h-6 rounded-full ${colorOption.class} shadow-xs flex items-center justify-center`}>
                                {siteSettings.primaryAccentColor === colorOption.id && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <span className="text-[11px] text-slate-800 font-semibold">{colorOption.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Separately Grouped All Page Section Headers & Subtitles */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'sections') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                        <LayoutGrid className="w-5 h-5 text-indigo-600" />
                        <h4 className="text-sm uppercase tracking-wider text-slate-800">
                          4. All Page Section Headers, Subtitles & Copy Group
                        </h4>
                      </div>
                      <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200">
                        7 Page Sections Grouped Together
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Dynamically edit section titles, headlines, and descriptions for all 7 major content blocks on the website.
                    </p>

                    <div className="space-y-4">
                      {/* Section 1: Urgent Job Openings */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4 text-emerald-600" />
                          1. Urgent Job Openings & Placement Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.jobsSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, jobsSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Current Job Openings & Hiring Drives"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                            <input
                              type="text"
                              value={siteSettings.jobsSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, jobsSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Explore verified job opportunities across Healthcare, BPO, IT, Hospitality..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Featured Courses */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-blue-600" />
                          2. Featured Courses & College Admissions Catalog Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.coursesSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, coursesSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Explore Popular Courses & Direct Admissions"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                            <input
                              type="text"
                              value={siteSettings.coursesSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, coursesSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Comprehensive undergraduate, diploma, and postgraduate courses..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Services & Loans */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5 border-b border-slate-200 pb-2">
                          <Building className="w-4 h-4 text-amber-600" />
                          3. Services & Financial Aid / Education Loan & WBSCC Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Services Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.servicesSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, servicesSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Our Expert Consultancy Services"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Services Section Subtitle</label>
                            <input
                              type="text"
                              value={siteSettings.servicesSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, servicesSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="From direct college admission guidance to educational loans..."
                            />
                          </div>
                        </div>

                        {/* Financial Aid Card Customization */}
                        <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/80 space-y-3">
                          <h6 className="text-[11px] font-bold text-amber-900 uppercase flex items-center gap-1.5">
                            <Landmark className="w-4 h-4 text-amber-600" />
                            Financial Aid & WB Student Credit Card Banner CMS Controls
                          </h6>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Badge Tagline</label>
                              <input
                                type="text"
                                value={siteSettings.financialAidBadge || ''}
                                onChange={(e) => setSiteSettings({ ...siteSettings, financialAidBadge: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-bold"
                                placeholder="Financial Aid Experts"
                              />
                            </div>
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Banner Headline Title</label>
                              <input
                                type="text"
                                value={siteSettings.financialAidTitle || ''}
                                onChange={(e) => setSiteSettings({ ...siteSettings, financialAidTitle: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-bold"
                                placeholder="Education Loan & WB Student Credit Card Assistance"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Description Paragraph</label>
                            <textarea
                              rows={2}
                              value={siteSettings.financialAidDescription || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, financialAidDescription: e.target.value })}
                              className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white text-xs"
                              placeholder="We bridge the gap between financial institutions and aspiring students..."
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Loan & Financial Features Checklist (One item per line)
                            </label>
                            <textarea
                              rows={4}
                              value={siteSettings.financialAidFeatures || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, financialAidFeatures: e.target.value })}
                              className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-mono text-xs"
                              placeholder="Nationalized Banks (SBI, PNB...)..."
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Financial Desk Helpline Phone</label>
                              <input
                                type="text"
                                value={siteSettings.financialAidCallDeskPhone || ''}
                                onChange={(e) => setSiteSettings({ ...siteSettings, financialAidCallDeskPhone: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-bold"
                                placeholder="+91 81161 31986"
                              />
                            </div>
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1">Call Desk Subtitle Notice</label>
                              <input
                                type="text"
                                value={siteSettings.financialAidCallDeskNotice || ''}
                                onChange={(e) => setSiteSettings({ ...siteSettings, financialAidCallDeskNotice: e.target.value })}
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white"
                                placeholder="Contact our financial counsellors today for free guidance..."
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 4: Why Choose Us */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-indigo-600" />
                          4. Why Choose Us Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.whyTrustSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, whyTrustSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Why Choose Career Lift Consultancy?"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                            <input
                              type="text"
                              value={siteSettings.whyTrustSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, whyTrustSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="We provide transparent, student-first educational guidance..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 5: Process Steps */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4 text-rose-600" />
                          5. Four Step Guidance Process Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.processSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, processSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Four Simple Steps to Academic & Career Success"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                            <input
                              type="text"
                              value={siteSettings.processSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, processSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="We guide you smoothly from career discovery..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 6: About Us */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <Building className="w-4 h-4 text-emerald-600" />
                          6. About Us Vision Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.aboutSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, aboutSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="About Career Lift Consultancy"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                            <input
                              type="text"
                              value={siteSettings.aboutSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, aboutSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Your trusted partner in educational admissions..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 7: Contact Us */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <h5 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <Mail className="w-4 h-4 text-blue-600" />
                          7. Contact Us Query Form Section
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Section Title</label>
                            <input
                              type="text"
                              value={siteSettings.contactSectionTitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, contactSectionTitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-bold bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Send Us Your Educational Query"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                            <input
                              type="text"
                              value={siteSettings.contactSectionSubtitle || ''}
                              onChange={(e) => setSiteSettings({ ...siteSettings, contactSectionSubtitle: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600"
                              placeholder="Fill in your details below and our senior counsellors..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. WhatsApp Floating Student Support Widget */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'whatsapp') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                        <MessageCircle className="w-5 h-5 text-emerald-600" />
                        <h4 className="text-sm uppercase tracking-wider text-slate-800">5. Floating WhatsApp Chat Support Widget</h4>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={siteSettings.whatsappEnabled !== false}
                          onChange={(e) => setSiteSettings({ ...siteSettings, whatsappEnabled: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        <span className="ml-2.5 text-xs font-extrabold text-slate-700">
                          {siteSettings.whatsappEnabled !== false ? 'WIDGET ACTIVE' : 'WIDGET HIDDEN'}
                        </span>
                      </label>
                    </div>

                    <p className="text-xs text-slate-500">
                      Configure the direct WhatsApp button displayed at the bottom right of the website for student admission counseling inquiries.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">WhatsApp Support Number (with country code) *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.whatsappNumber || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, whatsappNumber: e.target.value })}
                          placeholder="+918116131986"
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">E.g., +91 81161 31986 or 918116131986</p>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Support Agent Display Name *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.whatsappSupportAgentName || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, whatsappSupportAgentName: e.target.value })}
                          placeholder="Admission Guidance Desk"
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Agent Designation / Subtitle</label>
                        <input
                          type="text"
                          value={siteSettings.whatsappSupportAgentRole || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, whatsappSupportAgentRole: e.target.value })}
                          placeholder="Senior Career & Loan Counsellor"
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Default Pre-filled WhatsApp Chat Message</label>
                        <input
                          type="text"
                          value={siteSettings.whatsappDefaultMessage || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, whatsappDefaultMessage: e.target.value })}
                          placeholder="Hello Career Lift Consultancy! I need career counselling & course fee details."
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. SEO & Search Engine Optimization Management */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'seo') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold pb-3 border-b border-slate-100">
                      <Globe className="w-5 h-5 text-indigo-700" />
                      <h4 className="text-sm uppercase tracking-wider text-slate-800">6. Search Engine Optimization (SEO) Management CMS</h4>
                    </div>

                    <p className="text-xs text-slate-500">
                      Configure meta title, description, and search keywords for higher visibility on Google, Bing, and social sharing previews.
                    </p>

                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Meta Title Tag (&lt;title&gt;) *</label>
                        <input
                          type="text"
                          required
                          value={siteSettings.seoTitle || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, seoTitle: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="Career Lift Consultancy | Higher Education Admissions & Job Placements"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Meta Description Tag *</label>
                        <textarea
                          rows={3}
                          required
                          value={siteSettings.seoDescription || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, seoDescription: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white leading-relaxed"
                          placeholder="Leading recruitment placement & educational consultancy firm dedicated to empowering job seekers with top career opportunities..."
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Meta Keywords (Comma Separated) *</label>
                        <textarea
                          rows={2}
                          required
                          value={siteSettings.seoKeywords || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, seoKeywords: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                          placeholder="Career Lift Consultancy, Job Placement Kolkata, Urgent Jobs West Bengal..."
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">OpenGraph Social Banner Image URL</label>
                          <input
                            type="text"
                            value={siteSettings.ogImageUrl || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, ogImageUrl: e.target.value })}
                            className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                            placeholder="/logo.jpeg or https://aierf.in/og-image.jpg"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Canonical Web URL</label>
                          <input
                            type="text"
                            value={siteSettings.canonicalUrl || ''}
                            onChange={(e) => setSiteSettings({ ...siteSettings, canonicalUrl: e.target.value })}
                            className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                            placeholder="https://aierf.in"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. Admin Provided Custom SMTP Server & Email Dispatch */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'smtp') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                        <Server className="w-5 h-5 text-indigo-700" />
                        <h4 className="text-sm uppercase tracking-wider text-slate-800">
                          7. Admin Provided SMTP Mail Server & Email Dispatch
                        </h4>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-bold text-slate-500">
                          Enable Custom SMTP:
                        </span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={siteSettings.smtpEnabled || false}
                            onChange={(e) => setSiteSettings({ ...siteSettings, smtpEnabled: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      Configure your administrative SMTP server credentials (e.g. Gmail, cPanel webmail, Amazon SES, Brevo, SendGrid). All automated candidate inquiry alerts and overdue notifications will be dispatched through this custom mail server. If disabled or unreachable, the system automatically falls back to environment variables or safe simulated mode.
                    </p>

                    {smtpTestResult && (
                      <div className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border ${
                        smtpTestResult.success 
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-300' 
                          : 'bg-rose-50 text-rose-900 border-rose-300'
                      }`}>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span>{smtpTestResult.message}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSmtpTestResult(null)}
                          className="text-[10px] uppercase tracking-wider font-extrabold text-slate-500 hover:text-slate-800"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">SMTP Host Server *</label>
                        <input
                          type="text"
                          placeholder="e.g. smtp.gmail.com or mail.careerlift.in"
                          value={siteSettings.smtpHost || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpHost: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">SMTP Port (Default: 587 or 465) *</label>
                        <input
                          type="number"
                          placeholder="587"
                          value={siteSettings.smtpPort || 587}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpPort: parseInt(e.target.value, 10) || 587 })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">SMTP Username / Email Address *</label>
                        <input
                          type="text"
                          placeholder="admissions@careerlift.in"
                          value={siteSettings.smtpUser || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpUser: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">SMTP Password / App Password *</label>
                        <input
                          type="password"
                          placeholder="••••••••••••••••"
                          value={siteSettings.smtpPass || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpPass: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Sender Email Address (From)</label>
                        <input
                          type="email"
                          placeholder="careerliftplacement@gmail.com"
                          value={siteSettings.smtpFromEmail || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpFromEmail: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">Sender Display Name (From)</label>
                        <input
                          type="text"
                          placeholder="Career Lift Consultancy Admissions"
                          value={siteSettings.smtpFromName || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpFromName: e.target.value })}
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 bg-slate-50 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="smtpSecure"
                          checked={siteSettings.smtpSecure || false}
                          onChange={(e) => setSiteSettings({ ...siteSettings, smtpSecure: e.target.checked })}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                        />
                        <label htmlFor="smtpSecure" className="text-xs font-bold text-slate-700 cursor-pointer">
                          Use SSL/TLS Connection (Required for Port 465)
                        </label>
                      </div>

                      <button
                        type="button"
                        disabled={smtpTesting || !siteSettings.smtpHost || !siteSettings.smtpUser || !siteSettings.smtpPass}
                        onClick={handleTestSMTP}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {smtpTesting ? (
                          <span>Testing Connection...</span>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Test Connection & Send Test Email</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* 8. Dynamic Custom Homepage Sections (WYSIWYG Builder) */}
                {(cmsGroupTab === 'all' || cmsGroupTab === 'custom') && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        <h4 className="text-sm uppercase tracking-wider text-slate-800">
                          8. Dynamic Custom Homepage Sections (WYSIWYG Builder)
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const newSec: CustomSectionItem = {
                            id: `custom-sec-${Date.now()}`,
                            title: 'New Dynamic Custom Homepage Section',
                            subtitle: 'Add a subtitle or sub-headline for this custom section',
                            badge: 'NEW ANNOUNCEMENT',
                            contentHtml: '<p class="text-sm leading-relaxed">Enter your custom rich text content here. You can add <strong>bold text</strong>, lists, links, or image embeds.</p>',
                            bgStyle: 'gradient',
                            buttonText: 'Take Action Now',
                            buttonUrl: '#contact',
                            isActive: true,
                            order: (siteSettings.customSections?.length || 0) + 1,
                            createdAt: new Date().toISOString(),
                          };
                          setSiteSettings({
                            ...siteSettings,
                            customSections: [...(siteSettings.customSections || []), newSec],
                          });
                        }}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add New Custom Section</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-600">
                      Create unlimited custom marketing banners, announcement blocks, or rich-text sections for the homepage. Format your text using HTML tags or quick format buttons below.
                    </p>

                    {(!siteSettings.customSections || siteSettings.customSections.length === 0) ? (
                      <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                        <Layers className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                        <p className="text-xs font-bold text-slate-600">No custom dynamic sections created yet.</p>
                        <p className="text-[11px] text-slate-400 mt-1">Click "Add New Custom Section" above to publish custom content on your website.</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {siteSettings.customSections.map((sec, idx) => (
                          <div
                            key={sec.id}
                            className={`p-5 rounded-2xl border transition-all ${
                              sec.isActive ? 'bg-slate-50/80 border-slate-300' : 'bg-slate-100/50 border-slate-200 opacity-75'
                            }`}
                          >
                            {/* Header row */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-slate-900 text-amber-400 text-xs font-black flex items-center justify-center">
                                  #{idx + 1}
                                </span>
                                <input
                                  type="text"
                                  value={sec.title}
                                  onChange={(e) => {
                                    const updated = [...(siteSettings.customSections || [])];
                                    updated[idx] = { ...updated[idx], title: e.target.value };
                                    setSiteSettings({ ...siteSettings, customSections: updated });
                                  }}
                                  className="font-black text-sm text-slate-900 bg-white border border-slate-300 rounded-lg px-2.5 py-1 focus:ring-2 focus:ring-amber-500"
                                  placeholder="Section Title"
                                />
                              </div>

                              <div className="flex items-center gap-2">
                                {/* Visibility Toggle */}
                                <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={sec.isActive}
                                    onChange={(e) => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = { ...updated[idx], isActive: e.target.checked };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 h-4 w-4"
                                  />
                                  <span>{sec.isActive ? 'Active (Live)' : 'Disabled'}</span>
                                </label>

                                {/* Delete */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = (siteSettings.customSections || []).filter((_, i) => i !== idx);
                                    setSiteSettings({ ...siteSettings, customSections: updated });
                                  }}
                                  className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg border border-rose-200 transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>

                            {/* Section Controls */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 text-xs">
                              <div>
                                <label className="block font-semibold text-slate-700 mb-1">Badge Tagline</label>
                                <input
                                  type="text"
                                  value={sec.badge || ''}
                                  onChange={(e) => {
                                    const updated = [...(siteSettings.customSections || [])];
                                    updated[idx] = { ...updated[idx], badge: e.target.value };
                                    setSiteSettings({ ...siteSettings, customSections: updated });
                                  }}
                                  className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-bold"
                                  placeholder="SPECIAL OFFER"
                                />
                              </div>

                              <div>
                                <label className="block font-semibold text-slate-700 mb-1">Background Theme</label>
                                <select
                                  value={sec.bgStyle || 'gradient'}
                                  onChange={(e) => {
                                    const updated = [...(siteSettings.customSections || [])];
                                    updated[idx] = { ...updated[idx], bgStyle: e.target.value as any };
                                    setSiteSettings({ ...siteSettings, customSections: updated });
                                  }}
                                  className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-bold"
                                >
                                  <option value="gradient">Modern Dark Blue Gradient</option>
                                  <option value="dark">Solid Dark Slate</option>
                                  <option value="slate">Slate Soft Grey</option>
                                  <option value="light">Clean Pure White</option>
                                </select>
                              </div>

                              <div>
                                <label className="block font-semibold text-slate-700 mb-1">Button Text & Link</label>
                                <div className="grid grid-cols-2 gap-1">
                                  <input
                                    type="text"
                                    value={sec.buttonText || ''}
                                    onChange={(e) => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = { ...updated[idx], buttonText: e.target.value };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white font-bold"
                                    placeholder="Button Label"
                                  />
                                  <input
                                    type="text"
                                    value={sec.buttonUrl || ''}
                                    onChange={(e) => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = { ...updated[idx], buttonUrl: e.target.value };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white"
                                    placeholder="#contact or URL"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="pt-2 text-xs">
                              <label className="block font-semibold text-slate-700 mb-1">Subtitle / Sub-headline</label>
                              <input
                                type="text"
                                value={sec.subtitle || ''}
                                onChange={(e) => {
                                  const updated = [...(siteSettings.customSections || [])];
                                  updated[idx] = { ...updated[idx], subtitle: e.target.value };
                                  setSiteSettings({ ...siteSettings, customSections: updated });
                                }}
                                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-white"
                                placeholder="Subtitle or descriptive text..."
                              />
                            </div>

                            {/* WYSIWYG HTML Content Toolbar */}
                            <div className="pt-3 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-1 bg-slate-800 text-white p-2 rounded-t-xl text-[11px] font-bold">
                                <span className="flex items-center gap-1 text-amber-400">
                                  <Sparkles className="w-3.5 h-3.5" /> Quick Formatting Tools:
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = {
                                        ...updated[idx],
                                        contentHtml: (updated[idx].contentHtml || '') + '<strong>Bold Text</strong>',
                                      };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-amber-300 font-extrabold cursor-pointer"
                                  >
                                    Bold
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = {
                                        ...updated[idx],
                                        contentHtml: (updated[idx].contentHtml || '') + '<em>Italic Text</em>',
                                      };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-200 italic cursor-pointer"
                                  >
                                    Italic
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = {
                                        ...updated[idx],
                                        contentHtml: (updated[idx].contentHtml || '') + '<h3 class="text-lg font-bold text-amber-300 mt-2">Section Subheading</h3>',
                                      };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-blue-300 cursor-pointer"
                                  >
                                    + Heading
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = {
                                        ...updated[idx],
                                        contentHtml: (updated[idx].contentHtml || '') + '<ul class="list-disc pl-5 text-sm space-y-1 mt-2"><li>Key Point 1</li><li>Key Point 2</li></ul>',
                                      };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-emerald-300 cursor-pointer"
                                  >
                                    + Bullet List
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...(siteSettings.customSections || [])];
                                      updated[idx] = {
                                        ...updated[idx],
                                        contentHtml: (updated[idx].contentHtml || '') + '<div class="p-4 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-200 text-xs font-semibold my-3">📢 Alert/Callout Notice text goes here</div>',
                                      };
                                      setSiteSettings({ ...siteSettings, customSections: updated });
                                    }}
                                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-amber-400 cursor-pointer"
                                  >
                                    + Callout Box
                                  </button>
                                </div>
                              </div>

                              <textarea
                                rows={5}
                                value={sec.contentHtml || ''}
                                onChange={(e) => {
                                  const updated = [...(siteSettings.customSections || [])];
                                  updated[idx] = { ...updated[idx], contentHtml: e.target.value };
                                  setSiteSettings({ ...siteSettings, customSections: updated });
                                }}
                                className="w-full p-3 border border-slate-300 rounded-b-xl text-slate-900 font-mono text-xs bg-slate-900 text-slate-100 focus:ring-2 focus:ring-amber-500"
                                placeholder="Enter HTML content..."
                              />
                            </div>

                            {/* Live Preview Box */}
                            <div className="mt-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                              <p className="text-[10px] font-extrabold uppercase text-amber-400 tracking-wider mb-2">
                                Live Content Preview:
                              </p>
                              <div
                                className="prose prose-sm max-w-none text-slate-200 text-xs leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: sec.contentHtml || '<p class="text-slate-500 italic">No content rendered yet.</p>' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Save CMS Form Submit Button */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="bg-blue-700 hover:bg-blue-800 text-white text-sm font-extrabold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Publish CMS & Content Updates</span>
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Job Openings Management Tab */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-amber-500" />
                    Career Lift Consultancy  ({jobs.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Manage active job vacancies, urgent hiring badges, employer names, salary ranges, and candidate requirements.
                  </p>
                </div>
                <button
                  onClick={() => handleOpenJobModal()}
                  className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shrink-0 transition-colors shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post New Job Opening</span>
                </button>
              </div>

              {/* Jobs Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-extrabold">
                      <tr>
                        <th className="p-3.5">Job Title & Employer</th>
                        <th className="p-3.5">Category</th>
                        <th className="p-3.5">Location</th>
                        <th className="p-3.5">Salary Range</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {jobs.map((job) => (
                        <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3.5 font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <span>{job.title}</span>
                              {job.isUrgent && (
                                <span className="bg-rose-100 text-rose-700 border border-rose-200 text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                                  URGENT
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">{job.companyName}</span>
                          </td>
                          <td className="p-3.5 font-semibold text-blue-700">{job.category}</td>
                          <td className="p-3.5">{job.location}</td>
                          <td className="p-3.5 font-bold text-amber-700">{job.salaryRange}</td>
                          <td className="p-3.5">
                            <button
                              onClick={() => handleToggleJobActive(job.id)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${job.isActive
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-slate-200 text-slate-600 border border-slate-300'
                                }`}
                            >
                              {job.isActive ? 'Active (Live)' : 'Hidden'}
                            </button>
                          </td>
                          <td className="p-3.5 text-right space-x-2">
                            <button
                              onClick={() => handleOpenJobModal(job)}
                              className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                              title="Edit Job Posting"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteJob(job.id)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                              title="Delete Job Posting"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Category & Stream Manager Tab */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-emerald-600" />
                    Dynamic Category Management
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Define and manage generic or specialized categories used for classifying Course Admissions & Job Openings across the portal.
                  </p>
                </div>
                <button
                  onClick={() => handleOpenCategoryModal()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shrink-0 transition-colors shadow-xs"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add New Category</span>
                </button>
              </div>

              {/* Categories Grid Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                        <th className="p-3.5">Category Name</th>
                        <th className="p-3.5">Target Scope</th>
                        <th className="p-3.5">Description</th>
                        <th className="p-3.5">Usage</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {categories.map((cat) => {
                        const coursesCount = courses.filter(c => c.category?.toLowerCase() === cat.name.toLowerCase()).length;
                        const jobsCount = jobs.filter(j => j.category?.toLowerCase() === cat.name.toLowerCase()).length;

                        return (
                          <tr key={cat.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-3.5 font-extrabold text-slate-900">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs border border-emerald-200">
                                  <Tag className="w-3.5 h-3.5" />
                                </div>
                                <span>{cat.name}</span>
                              </div>
                            </td>
                            <td className="p-3.5">
                              <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${cat.type === 'Course'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : cat.type === 'Job'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                }`}>
                                {cat.type === 'General' ? 'Courses & Jobs (General)' : `${cat.type} Only`}
                              </span>
                            </td>
                            <td className="p-3.5 text-slate-600 max-w-xs truncate">
                              {cat.description || '—'}
                            </td>
                            <td className="p-3.5">
                              <div className="flex items-center gap-2 text-[11px]">
                                <span className="bg-slate-100 px-2 py-0.5 rounded-md font-semibold text-slate-700">
                                  {coursesCount} Courses
                                </span>
                                <span className="bg-slate-100 px-2 py-0.5 rounded-md font-semibold text-slate-700">
                                  {jobsCount} Jobs
                                </span>
                              </div>
                            </td>
                            <td className="p-3.5 text-right space-x-2">
                              <button
                                onClick={() => handleOpenCategoryModal(cat)}
                                className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                                title="Edit Category"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                                title="Delete Category"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Staff & Role Permissions Tab */}
          {activeTab === 'staff' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-700" />
                    Staff Accounts & CMS Permissions
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Manage counselor and administrator access rights for editing course catalog, lead student management, media vault, and live CMS copy.
                  </p>
                </div>
                <button
                  onClick={() => setShowStaffModal(true)}
                  className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shrink-0 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Staff Account</span>
                </button>
              </div>

              {/* Staff Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                        <th className="p-3.5">Staff User</th>
                        <th className="p-3.5">Role</th>
                        <th className="p-3.5">Leads Access</th>
                        <th className="p-3.5">Course CMS</th>
                        <th className="p-3.5">Media CMS</th>
                        <th className="p-3.5">Site Content CMS</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {staffUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5 font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-300 font-bold flex items-center justify-center text-xs">
                                {user.name.charAt(0)}
                              </div>
                              <div>
                                <span className="block">{user.name}</span>
                                <span className="text-[10px] text-slate-500 font-medium">@{user.username} • {user.email}</span>
                              </div>
                            </div>
                          </td>

                          <td className="p-3.5 font-semibold text-slate-800">
                            <span className="bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-[11px]">
                              {user.role}
                            </span>
                          </td>

                          <td className="p-3.5">
                            <input
                              type="checkbox"
                              checked={user.permissions.canManageLeads}
                              onChange={() => handleToggleStaffPermission(user.id, 'canManageLeads')}
                              className="w-4 h-4 text-blue-600 rounded-sm cursor-pointer"
                            />
                          </td>

                          <td className="p-3.5">
                            <input
                              type="checkbox"
                              checked={user.permissions.canManageCourses}
                              onChange={() => handleToggleStaffPermission(user.id, 'canManageCourses')}
                              className="w-4 h-4 text-blue-600 rounded-sm cursor-pointer"
                            />
                          </td>

                          <td className="p-3.5">
                            <input
                              type="checkbox"
                              checked={user.permissions.canManageMedia}
                              onChange={() => handleToggleStaffPermission(user.id, 'canManageMedia')}
                              className="w-4 h-4 text-blue-600 rounded-sm cursor-pointer"
                            />
                          </td>

                          <td className="p-3.5">
                            <input
                              type="checkbox"
                              checked={user.permissions.canManageSiteContent}
                              onChange={() => handleToggleStaffPermission(user.id, 'canManageSiteContent')}
                              className="w-4 h-4 text-blue-600 rounded-sm cursor-pointer"
                            />
                          </td>

                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => handleDeleteStaffUser(user.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Settings & Reset Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-2xl mx-auto">
              {/* Security & Admin Password Update */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold">
                  <KeyRound className="w-5 h-5 text-blue-700" />
                  <h3 className="text-base">Change Admin Password</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Update the password required for entering the Admin Management Portal.
                </p>

                {passwordMsg && (
                  <div
                    className={`text-xs p-3 rounded-xl border font-medium ${passwordMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                  >
                    {passwordMsg.text}
                  </div>
                )}

                <form onSubmit={handleUpdatePassword} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">New Password *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Confirm New Password *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-xl transition-colors shadow-xs"
                  >
                    Update Admin Password
                  </button>
                </form>
              </div>

              {/* MongoDB Database Status & Migration Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-blue-700" />
                    <h3 className="text-base font-extrabold text-slate-900">MongoDB Persistence & Data Migration</h3>
                  </div>
                  {dbHealth?.connected ? (
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                      MongoDB Active ({dbHealth.dbName})
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-600" />
                      Local Storage Mode
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {dbHealth?.message || 'Check connection status or migrate local data (courses, leads, CMS settings, staff accounts) directly into MongoDB.'}
                </p>

                {/* DB Counts Grid */}
                {dbHealth?.counts && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">Courses in DB</span>
                      <span className="text-sm font-black text-slate-900">{dbHealth.counts.courses}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">Student Queries</span>
                      <span className="text-sm font-black text-slate-900">{dbHealth.counts.queries}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">CMS Config</span>
                      <span className="text-sm font-black text-slate-900">{dbHealth.counts.siteSettings ? 'Synced' : 'Default'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">Staff Accounts</span>
                      <span className="text-sm font-black text-slate-900">{dbHealth.counts.staffUsers}</span>
                    </div>
                  </div>
                )}

                {/* Migration Feedback Banner */}
                {migrationMsg && (
                  <div className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 border ${migrationMsg.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-amber-50 text-amber-900 border-amber-300'
                    }`}>
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{migrationMsg.text}</span>
                  </div>
                )}

                {/* Migration Actions */}
                <div className="flex items-center gap-3 pt-1 flex-wrap">
                  <button
                    onClick={handleCheckDbHealth}
                    disabled={dbLoading}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 border border-slate-300 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dbLoading ? 'animate-spin' : ''}`} />
                    <span>Check MongoDB Health</span>
                  </button>

                  <button
                    onClick={handleMigrateToMongoDB}
                    disabled={dbLoading}
                    className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>{dbLoading ? 'Migrating...' : 'Migrate Data to MongoDB'}</span>
                  </button>
                </div>
              </div>

              {/* Clerk SSO Integration Card */}
              <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-400" />
                    <h3 className="text-base font-extrabold text-white">Clerk SSO / OAuth Authentication</h3>
                  </div>
                  <span className="bg-purple-500/20 text-purple-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-purple-500/30">
                    SaaS Integration Ready
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The application is integrated with <code className="text-amber-300 bg-slate-800 px-1.5 py-0.5 rounded">@clerk/nextjs</code>. To enable Clerk cloud authentication (Google, Github, Apple, Passkeys), set <code className="text-amber-300 bg-slate-800 px-1.5 py-0.5 rounded">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and <code className="text-amber-300 bg-slate-800 px-1.5 py-0.5 rounded">CLERK_SECRET_KEY</code> in your environment parameters.
                </p>
              </div>

              {/* Export & Backup */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-base font-extrabold text-slate-900">Export & Backup Options</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Export all student leads and inquiries as a formatted CSV file for Excel / CRM imports.
                </p>

                <button
                  onClick={handleExportCSV}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Student Leads CSV</span>
                </button>
              </div>

              {/* Reset Data */}
              <div className="bg-white p-6 rounded-2xl border border-rose-200 shadow-xs space-y-4">
                <h3 className="text-base font-extrabold text-rose-900">Reset Demo Data</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Restore default initial courses and student query records in browser storage.
                </p>

                <button
                  onClick={handleResetDefaults}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2 shadow-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset to Default Seed Dataset</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Add / Edit Course Modal */}
      {showCourseModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                {editingCourse ? 'Edit Course Listing' : 'Add New Course'}
              </h3>
              <button onClick={() => setShowCourseModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. B.Sc Nursing"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Category *</label>
                  <select
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-medium"
                  >
                    {categories
                      .filter((c) => c.type === 'Course' || c.type === 'General')
                      .map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name} ({cat.type})
                        </option>
                      ))}
                    {/* Fallback option if custom category exists */}
                    {!categories.some((c) => c.name === courseForm.category) && courseForm.category && (
                      <option value={courseForm.category}>{courseForm.category}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Duration</label>
                  <input
                    type="text"
                    placeholder="e.g. 4 Years"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Eligibility</label>
                <input
                  type="text"
                  placeholder="e.g. 10+2 Science (PCB 45%)"
                  value={courseForm.eligibility}
                  onChange={(e) => setCourseForm({ ...courseForm, eligibility: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Course summary..."
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Career Prospects (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Nurse Officer, Clinical Supervisor"
                  value={courseForm.careerProspects}
                  onChange={(e) => setCourseForm({ ...courseForm, careerProspects: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 text-white rounded-lg font-bold"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Job Opening Modal */}
      {showJobModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-amber-500" />
                <span>{editingJob ? 'Edit Job Posting' : 'Post New Job Vacancy'}</span>
              </h3>
              <button onClick={() => setShowJobModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Registered Staff Nurse (GNM / B.Sc)"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Company / Organization *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Multi-Specialty Hospital"
                    value={jobForm.companyName}
                    onChange={(e) => setJobForm({ ...jobForm, companyName: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Category *</label>
                  <select
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-medium"
                  >
                    {categories
                      .filter((c) => c.type === 'Job' || c.type === 'General')
                      .map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name} ({cat.type})
                        </option>
                      ))}
                    {/* Fallback option if custom category exists */}
                    {!categories.some((c) => c.name === jobForm.category) && jobForm.category && (
                      <option value={jobForm.category}>{jobForm.category}</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Kolkata, West Bengal"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Salary Range</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹18,000 - ₹30,000 / month"
                    value={jobForm.salaryRange}
                    onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Job Type</label>
                  <select
                    value={jobForm.jobType}
                    onChange={(e) => setJobForm({ ...jobForm, jobType: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Experience Required</label>
                  <input
                    type="text"
                    placeholder="e.g. 0 - 2 Years"
                    value={jobForm.experience}
                    onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Job Description</label>
                <textarea
                  rows={2}
                  placeholder="Overview of duties & responsibilities..."
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Requirements & Qualifications</label>
                <textarea
                  rows={2}
                  placeholder="e.g. GNM / B.Sc Nursing, WBNC Registration..."
                  value={jobForm.requirements}
                  onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isUrgent"
                  checked={jobForm.isUrgent}
                  onChange={(e) => setJobForm({ ...jobForm, isUrgent: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <label htmlFor="isUrgent" className="font-bold text-rose-700 cursor-pointer">
                  Mark as URGENT HIRING (Highlights in red badge)
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold shadow-xs"
                >
                  {editingJob ? 'Save Changes' : 'Post Job Opening'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Staff Account Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-blue-700" />
                <span>Add Staff / Counselor Account</span>
              </h3>
              <button onClick={() => setShowStaffModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStaffUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Staff Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Animesh Das"
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Username *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. animesh_counsellor"
                  value={staffForm.username}
                  onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. animesh@aierf.in"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Role & Position</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value as StaffUser['role'] })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                >
                  <option value="Senior Counsellor">Senior Counsellor</option>
                  <option value="Academic Director">Academic Director</option>
                  <option value="Admission Staff">Admission Staff</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowStaffModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 text-white rounded-lg font-bold shadow-xs hover:bg-blue-800"
                >
                  Create Staff Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mandatory Change Default Credentials Modal */}
      {(showChangeCredsModal || session?.user?.mustChangePassword) && (
        <div className="fixed inset-0 z-70 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Action Required: Change Credentials</h3>
                <p className="text-xs text-amber-300 font-medium">
                  For security, please replace default credentials on first login.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangeDefaultCredentials} className="space-y-3.5 text-xs">
              {credsError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{credsError}</span>
                </div>
              )}

              {credsSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs p-3 rounded-xl flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{credsSuccess}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-200 mb-1">New Admin Username *</label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. director_sahin"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">Minimum 4 characters</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">New Strong Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">Minimum 6 characters</span>
              </div>

              <div>
                <label className="block font-bold text-slate-200 mb-1">Confirm New Password *</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold py-2.5 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Save New Admin Credentials</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-600" />
                <span>{editingCategory ? 'Edit Category' : 'Create New Category / Stream'}</span>
              </h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Category / Stream Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Healthcare & Nursing, IT & Software, Engineering"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Category Type / Scope *</label>
                <select
                  value={categoryForm.type}
                  onChange={(e) => setCategoryForm({ ...categoryForm, type: e.target.value as any })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-medium"
                >
                  <option value="General">General (Used for both Courses & Job Openings)</option>
                  <option value="Course">Course Only (Academic programs)</option>
                  <option value="Job">Job Only (Recruitment & Job vacancies)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Description / Notes</label>
                <textarea
                  rows={3}
                  placeholder="Short description of courses, job roles, or degrees covered under this category..."
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs"
                >
                  {editingCategory ? 'Update Category' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
