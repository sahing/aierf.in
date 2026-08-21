import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISiteSettings extends Document {
  settingId: string;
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
  primaryAccentColor: string;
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

const SiteSettingsSchema: Schema = new Schema(
  {
    settingId: { type: String, required: true, unique: true, default: 'default_site_config' },
    heroTitle: { type: String, required: true },
    heroSubtitle: { type: String, required: true },
    announcementBar: { type: String, required: true },
    helplinePhone: { type: String, required: true },
    secondaryPhone: { type: String, default: '' },
    helplineEmail: { type: String, required: true },
    officeAddress: { type: String, default: '' },
    regionalBranchAddress: { type: String, default: '' },
    officeHours: { type: String, default: '' },
    emergencyNotice: { type: String, default: '' },
    primaryAccentColor: { type: String, default: 'blue' },
    heroImageUrl: { type: String, default: '' },
    instituteName: { type: String, default: 'Career Lift Consultancy' },
    instituteTagline: { type: String, default: 'LIFTING CAREERS, EMPOWERING FUTURE' },
    jobsSectionTitle: { type: String, default: 'Current Job Openings & Placement Drives' },
    jobsSectionSubtitle: { type: String, default: 'Explore verified job opportunities across Healthcare, BPO, IT, Hospitality, and Corporate sectors.' },
    coursesSectionTitle: { type: String, default: 'Explore Popular Courses & Direct Admissions' },
    coursesSectionSubtitle: { type: String, default: 'Comprehensive undergraduate, diploma, and postgraduate courses with direct institute admission guidance and seat booking.' },
    servicesSectionTitle: { type: String, default: 'Our Expert Consultancy Services' },
    servicesSectionSubtitle: { type: String, default: 'From direct college admission guidance to educational loans, scholarship applications, and job placements, we support your entire career path.' },
    whyTrustSectionTitle: { type: String, default: 'Why Choose Career Lift Consultancy?' },
    whyTrustSectionSubtitle: { type: String, default: 'We provide transparent, student-first educational guidance and job recruitment services with guaranteed career support.' },
    processSectionTitle: { type: String, default: 'Four Simple Steps to Academic & Career Success' },
    processSectionSubtitle: { type: String, default: 'We guide you smoothly from career discovery to final college admission or job placement.' },
    aboutSectionTitle: { type: String, default: 'About Career Lift Consultancy' },
    aboutSectionSubtitle: { type: String, default: 'Your trusted partner in educational admissions and professional career placement across India.' },
    contactSectionTitle: { type: String, default: 'Send Us Your Educational Query' },
    contactSectionSubtitle: { type: String, default: 'Fill in your details below and our senior counsellors will contact you within 24 hours.' },
    facebookUrl: { type: String, default: '' },
    instagramUrl: { type: String, default: '' },
    youtubeUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    seoKeywords: { type: String, default: '' },
    seoAuthor: { type: String, default: '' },
    ogImageUrl: { type: String, default: '' },
    canonicalUrl: { type: String, default: '' },
    whatsappEnabled: { type: Boolean, default: true },
    whatsappNumber: { type: String, default: '' },
    whatsappDefaultMessage: { type: String, default: '' },
    whatsappSupportAgentName: { type: String, default: '' },
    whatsappSupportAgentRole: { type: String, default: '' },
    themeMode: { type: String, default: 'light' },
    smtpEnabled: { type: Boolean, default: false },
    smtpHost: { type: String, default: '' },
    smtpPort: { type: Number, default: 587 },
    smtpUser: { type: String, default: '' },
    smtpPass: { type: String, default: '' },
    smtpSecure: { type: Boolean, default: false },
    smtpFromEmail: { type: String, default: '' },
    smtpFromName: { type: String, default: '' },
  },
  { timestamps: true, strict: false }
);

export const SiteSettingsModel: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);

