import mongoose from 'mongoose';
const { Schema } = mongoose;

const jobApplicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    coverLetter: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['submitted', 'reviewing', 'interview', 'offered', 'rejected'],
      default: 'submitted',
    },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ job: 1, student: 1 }, { unique: true });

export default mongoose.model('JobApplication', jobApplicationSchema);
