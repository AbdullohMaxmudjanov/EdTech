import mongoose from 'mongoose';
const { Schema } = mongoose;

const universitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    shortName: { type: String, default: '' },
    country: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    description: { type: String, default: '' },
    website: { type: String, default: '' },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    founded: { type: Number },
    ranking: { type: Number, default: 0 },
    accreditation: { type: String, default: '' },
    facilities: [String],
    languages: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

universitySchema.index({ country: 1, city: 1 });

export default mongoose.model('University', universitySchema);
