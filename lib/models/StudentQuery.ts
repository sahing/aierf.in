import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStudentQuery extends Document {
  id: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  district: string;
  courseInterest: string;
  qualification: string;
  wbsccRequired: boolean;
  message: string;
  submittedAt: string;
  status: 'New' | 'Contacted' | 'In Counselling' | 'Admitted' | 'Closed';
  notes: string;
  counselorAssigned: string;
}

const StudentQuerySchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    mobileNumber: { type: String, required: true },
    email: { type: String, default: '' },
    district: { type: String, default: '' },
    courseInterest: { type: String, required: true },
    qualification: { type: String, default: '' },
    wbsccRequired: { type: Boolean, default: false },
    message: { type: String, default: '' },
    submittedAt: { type: String, required: true },
    status: { 
      type: String, 
      enum: ['New', 'Contacted', 'In Counselling', 'Admitted', 'Closed'],
      default: 'New' 
    },
    notes: { type: String, default: '' },
    counselorAssigned: { type: String, default: 'Unassigned' },
  },
  { timestamps: true }
);

export const StudentQueryModel: Model<IStudentQuery> =
  mongoose.models.StudentQuery || mongoose.model<IStudentQuery>('StudentQuery', StudentQuerySchema);
