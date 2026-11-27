import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import { ApiError, asyncHandler, created, ok } from '../utils/api.js';
import { signToken } from '../middleware/auth.js';
import { ROLES } from '../constants.js';

const publicUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

const withProfile = async (user) => {
  const base = publicUser(user);
  if (base.role === ROLES.STUDENT) {
    base.student = await Student.findOne({ user: base._id }).populate('university program campus').lean();
  }
  if (base.role === ROLES.TEACHER) {
    base.teacher = await Teacher.findOne({ user: base._id }).populate('university').lean();
  }
  return base;
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, locale, phone } = req.validated.body;
  // Public self-registration can only create students. Staff accounts are created
  // by an administrator; this is enforced here rather than only in the UI.
  const role = req.user?.role === ROLES.ADMIN && req.validated.body.role
    ? req.validated.body.role
    : ROLES.STUDENT;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password, locale, phone, role });
  if (role === ROLES.STUDENT) {
    const count = await Student.countDocuments();
    await Student.create({
      user: user._id,
      studentId: `AU-${String(1001 + count).padStart(5, '0')}`,
      status: 'prospective',
    });
  }
  const token = signToken(user);
  created(res, { token, user: await withProfile(user) }, 'Welcome to Aurelia');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  const token = signToken(user);
  ok(res, { token, user: await withProfile(user) }, 'Signed in successfully');
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(401, 'Account no longer exists');
  ok(res, await withProfile(user));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  ok(res, null, 'Password changed successfully');
});
