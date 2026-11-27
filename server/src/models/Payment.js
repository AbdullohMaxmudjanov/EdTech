import mongoose from 'mongoose';
const { Schema } = mongoose;

// Every payment in Aurelia is a SIMULATED ledger record. No real bank or card
// transaction is ever initiated by this application.
const paymentSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    type: {
      type: String,
      enum: ['tuition', 'accommodation', 'course', 'application_fee', 'other'],
      default: 'tuition',
    },
    reference: { type: String, unique: true, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    method: { type: String, enum: ['simulated_bank_transfer', 'simulated_card', 'scholarship_credit'], default: 'simulated_bank_transfer' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue', 'refunded'],
      default: 'pending',
    },
    simulated: { type: Boolean, default: true },
    description: { type: String, default: '' },
    dueDate: { type: Date },
    paidAt: { type: Date },
    relatedReservation: { type: Schema.Types.ObjectId, ref: 'RoomReservation' },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
