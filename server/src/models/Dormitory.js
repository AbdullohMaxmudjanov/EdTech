import mongoose from 'mongoose';
const { Schema } = mongoose;

const dormitorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    university: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    campus: { type: Schema.Types.ObjectId, ref: 'Campus' },
    address: { type: String, default: '' },
    description: { type: String, default: '' },
    images: [String],
    facilities: [String],
    rules: [String],
    manager: { type: Schema.Types.ObjectId, ref: 'User' },
    contactPhone: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

dormitorySchema.index({ university: 1, name: 1 }, { unique: true });

export default mongoose.model('Dormitory', dormitorySchema);
