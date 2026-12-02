import mongoose, { Schema } from 'mongoose';

export const LEAD_STATUSES = ['חדש', 'בטיפול', 'נסגר'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** What a visitor submits through the contact form (already validated). */
export interface LeadInput {
  fullName: string;
  phone: string;
  email?: string;
  project?: string;
  topic?: string;
  message: string;
}

/** A stored lead, in the same shape whichever storage backend saved it. */
export interface Lead extends LeadInput {
  id: string;
  status: LeadStatus;
  createdAt: string; // ISO 8601
}

const leadSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    project: { type: String, trim: true },
    topic: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: LEAD_STATUSES, default: 'חדש' },
  },
  // createdAt comes from Mongoose timestamps; updatedAt isn't needed yet
  { timestamps: { createdAt: true, updatedAt: false } },
);

leadSchema.index({ createdAt: -1 });

export const LeadModel = mongoose.model('Lead', leadSchema);
