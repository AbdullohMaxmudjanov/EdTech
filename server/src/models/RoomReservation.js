import mongoose from 'mongoose';
const { Schema } = mongoose;

const reservationSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
    dormitory: { type: Schema.Types.ObjectId, ref: 'Dormitory', required: true },
    checkIn: { type: Date, required: true },
    durationMonths: { type: Number, required: true, min: 1, max: 60 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'overdue', 'refunded'],
      default: 'pending',
    },
    simulatedPayment: { type: Boolean, default: true },
    totalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    notes: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

// A student cannot hold multiple active reservations for the same room.
reservationSchema.index(
  { student: 1, room: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['pending', 'approved'] } } }
);

export default mongoose.model('RoomReservation', reservationSchema);
