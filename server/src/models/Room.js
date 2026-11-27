import mongoose from 'mongoose';
const { Schema } = mongoose;

const roomSchema = new Schema(
  {
    dormitory: { type: Schema.Types.ObjectId, ref: 'Dormitory', required: true },
    roomNumber: { type: String, required: true, trim: true },
    floor: { type: Number, default: 1 },
    type: {
      type: String,
      enum: ['single', 'double', 'triple', 'quad'],
      required: true,
    },
    capacity: { type: Number, required: true, min: 1, max: 10 },
    // occupied is derived from approved, active reservations and is only changed
    // through atomic conditional updates in the reservation service.
    occupied: { type: Number, default: 0, min: 0 },
    pricePerMonth: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    description: { type: String, default: '' },
    facilities: [String],
    images: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roomSchema.index({ dormitory: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ type: 1, pricePerMonth: 1 });

roomSchema.virtual('available').get(function () {
  return Math.max(0, this.capacity - this.occupied);
});

roomSchema.set('toJSON', { virtuals: true });
roomSchema.set('toObject', { virtuals: true });

export default mongoose.model('Room', roomSchema);
