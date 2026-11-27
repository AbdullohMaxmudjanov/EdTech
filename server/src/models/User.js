import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLE_LIST, LANGUAGES } from '../constants.js';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ROLE_LIST, default: 'student' },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    locale: { type: String, enum: LANGUAGES, default: 'en' },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    ret.id = ret._id;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
