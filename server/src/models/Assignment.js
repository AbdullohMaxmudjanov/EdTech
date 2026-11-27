import mongoose from 'mongoose';
const { Schema } = mongoose;

const assignmentSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dueDate: { type: Date },
    maxScore: { type: Number, default: 100 },
    attachmentUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Assignment', assignmentSchema);
