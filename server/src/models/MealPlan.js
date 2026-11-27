import mongoose from 'mongoose';
const { Schema } = mongoose;

const mealPlanSchema = new Schema(
  {
    name: { type: String, required: true },
    facility: { type: Schema.Types.ObjectId, ref: 'Facility' },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    pricePerMonth: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    mealsPerDay: { type: Number, default: 3 },
    menu: [String],
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('MealPlan', mealPlanSchema);
