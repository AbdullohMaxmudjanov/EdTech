import mongoose from 'mongoose';
const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    prompt: { type: String, required: true },
    options: { type: [String], validate: [(v) => v.length >= 2, 'At least two options are required'] },
    correctIndex: { type: Number, required: true, min: 0 },
    points: { type: Number, default: 1 },
  },
  { _id: true }
);

const quizSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    questions: [questionSchema],
    passPercent: { type: Number, default: 60, min: 0, max: 100 },
    timeLimitMinutes: { type: Number, default: 30, min: 1 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Quiz', quizSchema);
