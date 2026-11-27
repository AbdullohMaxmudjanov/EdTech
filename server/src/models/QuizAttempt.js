import mongoose from 'mongoose';
const { Schema } = mongoose;

const attemptSchema = new Schema(
  {
    quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    answers: [{ questionId: Schema.Types.ObjectId, selectedIndex: Number }],
    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    percent: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('QuizAttempt', attemptSchema);
