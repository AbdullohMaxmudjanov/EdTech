import mongoose from 'mongoose';
const { Schema } = mongoose;

const scholarshipSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    provider: { type: String, default: '' },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    type: { type: String, enum: ['merit', 'need_based', 'research', 'sports', 'international'], default: 'merit' },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    coverage: { type: String, default: '' },
    deadline: { type: Date },
    requirements: [String],
    description: { type: String, default: '' },
    seats: { type: Number, default: 20, min: 0 },
    awarded: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Scholarship', scholarshipSchema);
