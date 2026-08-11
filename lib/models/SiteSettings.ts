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
  whatsappSupportAgentRole?: string;
  themeMode?: 'light' | 'dark';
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
    instituteName: { type: String, default: 'Angel Institute (AIERF)' },
    instituteTagline: { type: String, default: 'Educational Research & Foundation' },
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
  },
  { timestamps: true, strict: false }
);

export const SiteSettingsModel: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);

