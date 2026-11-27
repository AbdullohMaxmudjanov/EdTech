import mongoose from 'mongoose';
const { Schema } = mongoose;

const certificateSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course' },
    program: { type: Schema.Types.ObjectId, ref: 'Program' },
    title: { type: String, required: true },
    type: { type: String, enum: ['course', 'diploma', 'degree', 'achievement'], default: 'course' },
    credentialId: { type: String, required: true, unique: true },
    issuedAt: { type: Date, default: Date.now },
    issuedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    documentUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Certificate', certificateSchema);
