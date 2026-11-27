import mongoose from 'mongoose';
const { Schema } = mongoose;

const courseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    category: { type: String, default: 'General' },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    teacher: { type: Schema.Types.ObjectId, ref: 'Teacher' },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    thumbnail: { type: String, default: '' },
    price: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'USD' },
    durationHours: { type: Number, default: 0, min: 0 },
    language: { type: String, enum: ['en', 'uz', 'ru'], default: 'en' },
    tags: [String],
    outcomes: [String],
    requirements: [String],
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, default: 0 },
    enrolledCount: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courseSchema.index({ category: 1, level: 1, isPublished: 1 });

export default mongoose.model('Course', courseSchema);
