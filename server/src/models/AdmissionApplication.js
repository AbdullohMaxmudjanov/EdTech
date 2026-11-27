import mongoose from 'mongoose';
const { Schema } = mongoose;

const documentSchema = new Schema(
  {
    type: { type: String, required: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: true }
);

const applicationSchema = new Schema(
  {
    applicant: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student' },
    university: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    program: { type: Schema.Types.ObjectId, ref: 'Program', required: true },
    intake: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending',
    },
    personalStatement: { type: String, default: '' },
    documents: [documentSchema],
    reviewNote: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

applicationSchema.index({ applicant: 1, program: 1 });

export default mongoose.model('AdmissionApplication', applicationSchema);
