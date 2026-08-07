import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStaffUser extends Document {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'Administrator' | 'Senior Counsellor' | 'Academic Director' | 'Admission Staff';
  permissions: {
    canManageLeads: boolean;
    canManageCourses: boolean;
    canManageMedia: boolean;
    canManageSiteContent: boolean;
    canManageStaff: boolean;
  };
  createdAt: string;
}

const StaffUserSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    role: { type: String, required: true },
    permissions: {
      canManageLeads: { type: Boolean, default: true },
      canManageCourses: { type: Boolean, default: false },
      canManageMedia: { type: Boolean, default: true },
      canManageSiteContent: { type: Boolean, default: false },
      canManageStaff: { type: Boolean, default: false },
    },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const StaffUserModel: Model<IStaffUser> =
  mongoose.models.StaffUser || mongoose.model<IStaffUser>('StaffUser', StaffUserSchema);
