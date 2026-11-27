import mongoose from 'mongoose';
const { Schema } = mongoose;

const clubSchema = new Schema(
  {
    name: { type: String, required: true },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    category: { type: String, enum: ['cultural', 'sports', 'academic', 'arts', 'community', 'technology'], default: 'academic' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    meetingSchedule: { type: String, default: '' },
    leader: { type: String, default: '' },
    memberCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Club', clubSchema);
