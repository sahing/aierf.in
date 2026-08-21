'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Header from '../components/Header';
import HeroBanner from '../components/HeroBanner';
import QuickStats from '../components/QuickStats';
import WhyTrustUs from '../components/WhyTrustUs';
import ProcessSteps from '../components/ProcessSteps';
import FeaturedCourses from '../components/FeaturedCourses';
import JobOpeningsSection from '../components/JobOpeningsSection';
import ServicesSection from '../components/ServicesSection';
import AboutSection from '../components/AboutSection';
import StudentBenefits from '../components/StudentBenefits';
import CareerPaths from '../components/CareerPaths';
import CloudinaryGallery from '../components/CloudinaryGallery';
import TestimonialsFAQ from '../components/TestimonialsFAQ';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import AdminPanel from '../components/AdminPanel';
import CounsellingModal from '../components/CounsellingModal';
import WhatsAppWidget from '../components/WhatsAppWidget';
import StudentPortalModal from '../components/StudentPortalModal';
import CustomSectionsRenderer from '../components/CustomSectionsRenderer';

import { 
  getStoredCourses, 
  getStoredQueries, 
  getStoredSiteSettings, 
  saveStoredSiteSettings,
  fetchInitialDataFromMongoDB, 
  SiteSettings, 
  DEFAULT_SITE_SETTINGS 
} from '../lib/storage';
import { Course, StudentQuery, INITIAL_COURSES, INITIAL_QUERIES } from '../lib/data';

export default function Home() {
  const [activeTab, setActiveTab] = useState('home');
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [queries, setQueries] = useState<StudentQuery[]>(INITIAL_QUERIES);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  // Modals state
  const [adminOpen, setAdminOpen] = useState(false);
  const [counselingModalOpen, setCounselingModalOpen] = useState(false);
  const [studentPortalOpen, setStudentPortalOpen] = useState(false);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState('');
  const [selectedServiceForModal, setSelectedServiceForModal] = useState('Counselling');

  // Update HTML root element class when siteSettings.themeMode changes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (siteSettings.themeMode === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [siteSettings.themeMode]);

  const handleToggleTheme = () => {
    const nextTheme: 'light' | 'dark' = siteSettings.themeMode === 'dark' ? 'light' : 'dark';
    const updatedSettings: SiteSettings = { ...siteSettings, themeMode: nextTheme };
    setSiteSettings(updatedSettings);
    saveStoredSiteSettings(updatedSettings);
  };

  const refreshData = () => {
    if (typeof window !== 'undefined') {
      setCourses(getStoredCourses());
      setQueries(getStoredQueries());
      setSiteSettings(getStoredSiteSettings());
    }
  };

  // Dynamic SEO Meta Tag updates from CMS Site Settings
  useEffect(() => {
    if (typeof window !== 'undefined' && siteSettings) {
      if (siteSettings.seoTitle || siteSettings.instituteName) {
        document.title = siteSettings.seoTitle || siteSettings.instituteName;
      }
      
      const updateMetaTag = (name: string, content: string, isProperty = false) => {
        if (!content) return;
        const attr = isProperty ? 'property' : 'name';
        let element = document.querySelector(`meta[${attr}="${name}"]`);
        if (!element) {
          element = document.createElement('meta');
          element.setAttribute(attr, name);
          document.head.appendChild(element);
        }
        element.setAttribute('content', content);
      };

      if (siteSettings.seoDescription) {
        updateMetaTag('description', siteSettings.seoDescription);
        updateMetaTag('og:description', siteSettings.seoDescription, true);
      }
      if (siteSettings.seoKeywords) {
        updateMetaTag('keywords', siteSettings.seoKeywords);
      }
      if (siteSettings.seoAuthor) {
        updateMetaTag('author', siteSettings.seoAuthor);
      }
      if (siteSettings.ogImageUrl) {
        updateMetaTag('og:image', siteSettings.ogImageUrl, true);
      }
      if (siteSettings.seoTitle) {
        updateMetaTag('og:title', siteSettings.seoTitle, true);
      }
    }
  }, [siteSettings]);

  const handleOpenCounselingModal = (serviceType = 'Counselling') => {
    setSelectedCourseForModal('');
    setSelectedServiceForModal(serviceType);
    setCounselingModalOpen(true);
  };

  const handleSelectCourseToApply = (courseTitle: string) => {
    setSelectedCourseForModal(courseTitle);
    setSelectedServiceForModal('Admission Support');
    setCounselingModalOpen(true);
  };

  const handleExploreCourses = () => {
    setActiveTab('courses');
    const element = document.getElementById('courses');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenGallery = () => {
    setActiveTab('gallery');
    const element = document.getElementById('gallery');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const newQueriesCount = queries.filter((q) => q.status === 'New').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950 flex flex-col justify-between transition-colors duration-300">
      
      {/* Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenStudentPortal={() => setStudentPortalOpen(true)}
        onOpenCounselingModal={() => handleOpenCounselingModal('Counselling')}
        newQueriesCount={newQueriesCount}
        siteSettings={siteSettings}
        onToggleTheme={handleToggleTheme}
        themeMode={siteSettings.themeMode}
      />

      {/* Main Page Layout Sections */}
      <main className="flex-1">
        
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <HeroBanner
            onOpenCounselingModal={() => handleOpenCounselingModal('Counselling')}
            onExploreCourses={handleExploreCourses}
            onOpenGallery={handleOpenGallery}
            siteSettings={siteSettings}
          />
        </motion.div>

        {/* Quick Statistics Banner */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <QuickStats />
        </motion.div>

        {/* Why Students Trust Angel Institute */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <WhyTrustUs
            siteSettings={siteSettings}
            sectionTitle={siteSettings.whyTrustSectionTitle}
            sectionSubtitle={siteSettings.whyTrustSectionSubtitle}
          />
        </motion.div>

        {/* 4 Step Guidance Process */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <ProcessSteps
            sectionTitle={siteSettings.processSectionTitle}
            sectionSubtitle={siteSettings.processSectionSubtitle}
          />
        </motion.div>

        {/* Urgent Job Openings Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <JobOpeningsSection
            sectionTitle={siteSettings.jobsSectionTitle}
            sectionSubtitle={siteSettings.jobsSectionSubtitle}
            onApplyJob={(job) => {
              setSelectedCourseForModal(`Job Application: ${job.title}`);
              setSelectedServiceForModal('Counselling');
              setCounselingModalOpen(true);
            }}
            helplinePhone={siteSettings.helplinePhone}
            whatsappNumber={siteSettings.whatsappNumber}
          />
        </motion.div>

        {/* Featured Courses Catalog */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <FeaturedCourses
            courses={courses}
            onSelectCourseToApply={handleSelectCourseToApply}
            sectionTitle={siteSettings.coursesSectionTitle}
            sectionSubtitle={siteSettings.coursesSectionSubtitle}
          />
        </motion.div>

        {/* Complete Services & Financial Aid Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <ServicesSection
            onOpenCounselingModal={(serviceType) => handleOpenCounselingModal(serviceType || 'Education Loan')}
            sectionTitle={siteSettings.servicesSectionTitle}
            sectionSubtitle={siteSettings.servicesSectionSubtitle}
            financialAidBadge={siteSettings.financialAidBadge}
            financialAidTitle={siteSettings.financialAidTitle}
            financialAidDescription={siteSettings.financialAidDescription}
            financialAidFeatures={siteSettings.financialAidFeatures}
            financialAidCallDeskPhone={siteSettings.financialAidCallDeskPhone}
            financialAidCallDeskNotice={siteSettings.financialAidCallDeskNotice}
          />
        </motion.div>

        {/* Dynamic Custom Homepage Sections (WYSIWYG Section Builder) */}
        <CustomSectionsRenderer
          sections={siteSettings.customSections}
          onOpenCounselingModal={(serviceType) => handleOpenCounselingModal(serviceType || 'General Inquiry')}
        />

        {/* Cloudinary Campus Infrastructure & Media Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <CloudinaryGallery />
        </motion.div>

        {/* About Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <AboutSection
            siteSettings={siteSettings}
            sectionTitle={siteSettings.aboutSectionTitle}
            sectionSubtitle={siteSettings.aboutSectionSubtitle}
          />
        </motion.div>

        {/* Student Benefits Grid */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <StudentBenefits />
        </motion.div>

        {/* Career Paths & Counselling Criteria */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <CareerPaths
            onOpenCounselingModal={() => handleOpenCounselingModal('Counselling')}
          />
        </motion.div>

        {/* Student Testimonials & FAQ Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <TestimonialsFAQ
            onOpenCounselingModal={() => handleOpenCounselingModal('Counselling')}
          />
        </motion.div>

        {/* Contact Form Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <ContactSection
            onQuerySubmitted={refreshData}
            prefilledCourse={selectedCourseForModal}
            siteSettings={siteSettings}
            sectionTitle={siteSettings.contactSectionTitle}
            sectionSubtitle={siteSettings.contactSectionSubtitle}
            onOpenCounselingModal={(serviceType) => handleOpenCounselingModal(serviceType || 'Counselling')}
          />
        </motion.div>

      </main>

      {/* Site Footer */}
      <Footer onOpenAdmin={() => setAdminOpen(true)} siteSettings={siteSettings} />

      {/* Admin Content Manageable Panel Modal */}
      <AdminPanel
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        onDataChanged={refreshData}
      />

      {/* Pop-up Counselling Application Modal */}
      <CounsellingModal
        isOpen={counselingModalOpen}
        onClose={() => setCounselingModalOpen(false)}
        prefilledCourse={selectedCourseForModal}
        prefilledService={selectedServiceForModal}
        onQuerySubmitted={refreshData}
      />

      {/* Floating WhatsApp Contact & Chat Support Widget */}
      <WhatsAppWidget
        siteSettings={siteSettings}
        onOpenCounselingModal={handleOpenCounselingModal}
      />

      {/* Student & Candidate Job Portal Modal */}
      <StudentPortalModal
        isOpen={studentPortalOpen}
        onClose={() => setStudentPortalOpen(false)}
        siteSettings={siteSettings}
      />

    </div>
  );
}
