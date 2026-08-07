import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISiteSettings extends Document {
  settingId: string;
  heroTitle: string;
  heroSubtitle: string;
  announcementBar: string;
  helplinePhone: string;
  helplineEmail: string;
  emergencyNotice: string;
  primaryAccentColor: string;
  heroImageUrl: string;
  instituteName: string;
  instituteTagline: string;
}

const SiteSettingsSchema: Schema = new Schema(
  {
    settingId: { type: String, required: true, unique: true, default: 'default_site_config' },
    heroTitle: { type: String, required: true },
    heroSubtitle: { type: String, required: true },
    announcementBar: { type: String, required: true },
    helplinePhone: { type: String, required: true },
    helplineEmail: { type: String, required: true },
    emergencyNotice: { type: String, default: '' },
    primaryAccentColor: { type: String, default: 'blue' },
    heroImageUrl: { type: String, default: '' },
    instituteName: { type: String, default: 'Angel Institute (AIERF)' },
    instituteTagline: { type: String, default: 'Educational Research & Foundation' },
  },
  { timestamps: true }
);

export const SiteSettingsModel: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
