import mongoose from 'mongoose';
const { Schema } = mongoose;

const submissionSchema = new Schema(
  {
    assignment: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    content: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    status: { type: String, enum: ['submitted', 'graded', 'late'], default: 'submitted' },
    score: { type: Number, default: null },
    feedback: { type: String, default: '' },
    gradedAt: { type: Date },
  },
  { timestamps: true }
);

submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

export default mongoose.model('Submission', submissionSchema);
