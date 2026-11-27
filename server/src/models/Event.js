import mongoose from 'mongoose';
const { Schema } = mongoose;

const eventSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['academic', 'cultural', 'sports', 'career', 'orientation', 'holiday'],
      default: 'academic',
    },
    start: { type: Date, required: true },
    end: { type: Date },
    location: { type: String, default: '' },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    campus: { type: Schema.Types.ObjectId, ref: 'Campus' },
    image: { type: String, default: '' },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
