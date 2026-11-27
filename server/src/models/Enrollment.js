import mongoose from 'mongoose';
const { Schema } = mongoose;

const enrollmentSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    status: { type: String, enum: ['active', 'completed', 'dropped'], default: 'active' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    completedLessons: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
    completedAt: { type: Date },
    lastAccessed: { type: Date },
  },
  { timestamps: true }
);

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model('Enrollment', enrollmentSchema);
