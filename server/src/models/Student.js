import mongoose from 'mongoose';
const { Schema } = mongoose;

const studentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    studentId: { type: String, unique: true, sparse: true },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    campus: { type: Schema.Types.ObjectId, ref: 'Campus' },
    program: { type: Schema.Types.ObjectId, ref: 'Program' },
    nationality: { type: String, default: '' },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], default: 'prefer_not_to_say' },
    address: { type: String, default: '' },
    passportNumber: { type: String, default: '' },
    enrollmentYear: { type: Number },
    status: { type: String, enum: ['prospective', 'active', 'graduated', 'suspended'], default: 'prospective' },
    gpa: { type: Number, min: 0, max: 4, default: 0 },
    skills: [String],
    bio: { type: String, default: '' },
    emergencyContact: {
      name: String,
      phone: String,
      relation: String,
    },
    resume: {
      summary: { type: String, default: '' },
      experience: [{ company: String, role: String, period: String, description: String }],
      education: [{ school: String, degree: String, period: String }],
      languages: [String],
      certifications: [String],
      portfolioUrl: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

studentSchema.index({ university: 1, status: 1 });

export default mongoose.model('Student', studentSchema);
