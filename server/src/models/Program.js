import mongoose from 'mongoose';
const { Schema } = mongoose;

const programSchema = new Schema(
  {
    university: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    campus: { type: Schema.Types.ObjectId, ref: 'Campus' },
    name: { type: String, required: true, trim: true },
    degree: { type: String, enum: ['bachelor', 'master', 'doctorate', 'diploma', 'certificate'], default: 'bachelor' },
    field: { type: String, default: '' },
    durationYears: { type: Number, default: 4, min: 1 },
    tuitionPerYear: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'USD' },
    language: { type: String, default: 'English' },
    description: { type: String, default: '' },
    curriculum: [String],
    intakeMonths: [String],
    seats: { type: Number, default: 60, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

programSchema.index({ university: 1, degree: 1 });

export default mongoose.model('Program', programSchema);
