import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  id: string;
  code: string;
  title: string;
  shortName: string;
  category: 'Nursing' | 'Medical' | 'Engineering' | 'Pharmacy' | 'Management' | 'Paramedical';
  degreeType: 'Diploma' | 'Bachelor' | 'Master' | 'Post Graduate';
  duration: string;
  eligibility: string;
  approxFee: string;
  wbsccApproved: boolean;
  featured: boolean;
  overview: string;
  careerProspects: string[];
  popularColleges: string[];
}

const CourseSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    title: { type: String, required: true },
    shortName: { type: String, required: true },
    category: { type: String, required: true },
    degreeType: { type: String, required: true },
    duration: { type: String, required: true },
    eligibility: { type: String, required: true },
    approxFee: { type: String, required: true },
    wbsccApproved: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    overview: { type: String, default: '' },
    careerProspects: [{ type: String }],
    popularColleges: [{ type: String }],
  },
  { timestamps: true }
);

export const CourseModel: Model<ICourse> =
  mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
