import mongoose from 'mongoose';
const { Schema } = mongoose;

const jobSchema = new Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    type: { type: String, enum: ['internship', 'full_time', 'part_time', 'graduate'], default: 'internship' },
    location: { type: String, default: '' },
    remote: { type: Boolean, default: false },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    description: { type: String, default: '' },
    responsibilities: [String],
    requirements: [String],
    salary: { type: String, default: '' },
    duration: { type: String, default: '' },
    deadline: { type: Date },
    logo: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
