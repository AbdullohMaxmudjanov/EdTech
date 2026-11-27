import mongoose from 'mongoose';
const { Schema } = mongoose;

const facilitySchema = new Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['cafeteria', 'library', 'sports', 'fitness', 'study_room', 'healthcare', 'transport', 'recreation', 'other'],
      required: true,
    },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    campus: { type: Schema.Types.ObjectId, ref: 'Campus' },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    openingHours: { type: String, default: '' },
    image: { type: String, default: '' },
    features: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Facility', facilitySchema);
