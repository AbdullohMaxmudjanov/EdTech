import mongoose from 'mongoose';
const { Schema } = mongoose;

const lessonSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    durationMinutes: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    isPreview: { type: Boolean, default: false },
    resources: [{ title: String, url: String }],
    isLive: { type: Boolean, default: false },
    liveStart: { type: Date },
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 });

export default mongoose.model('Lesson', lessonSchema);
