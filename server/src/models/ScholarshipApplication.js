import mongoose from 'mongoose';
const { Schema } = mongoose;

const applicationSchema = new Schema(
  {
    scholarship: { type: Schema.Types.ObjectId, ref: 'Scholarship', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    statement: { type: String, default: '' },
    documents: [{ type: String }],
    status: {
      type: String,
      enum: ['pending', 'under_review', 'awarded', 'rejected'],
      default: 'pending',
    },
    reviewNote: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

applicationSchema.index({ scholarship: 1, student: 1 }, { unique: true });

export default mongoose.model('ScholarshipApplication', applicationSchema);
