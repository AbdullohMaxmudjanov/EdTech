import mongoose from 'mongoose';
const { Schema } = mongoose;

const campusSchema = new Schema(
  {
    university: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true },
    address: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    facilities: [String],
    capacity: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

campusSchema.index({ university: 1, name: 1 }, { unique: true });

export default mongoose.model('Campus', campusSchema);
