import mongoose, { type InferSchemaType, Schema } from 'mongoose';

const adminSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'super_admin'],
      default: 'admin',
    },
  },
  {
    timestamps: true,
  },
);

adminSchema.index({ email: 1 }, { unique: true });

export type AdminDocument = InferSchemaType<typeof adminSchema>;

const Admin = mongoose.model<AdminDocument>('Admin', adminSchema);

export default Admin;
