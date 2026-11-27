import mongoose from 'mongoose';
const { Schema } = mongoose;

const teacherSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, unique: true, sparse: true },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    department: { type: String, default: '' },
    title: { type: String, enum: ['lecturer', 'assistant_professor', 'associate_professor', 'professor'], default: 'lecturer' },
    bio: { type: String, default: '' },
    specializations: [String],
    rating: { type: Number, min: 0, max: 5, default: 0 },
    officeHours: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Teacher', teacherSchema);
