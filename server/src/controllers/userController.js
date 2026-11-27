import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Notification from '../models/Notification.js';
import Message from '../models/Message.js';
import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { crud } from './crudFactory.js';
import { ROLES, ROLE_LIST } from '../constants.js';

const safeUser = (doc) => {
  const o = doc.toObject ? doc.toObject() : doc;
  delete o.password;
  return o;
};

export const users = {
  ...crud(User, {
    listOptions: {
      searchFields: ['name', 'email', 'role'],
      filterFields: ['role', 'isActive'],
      defaultSort: '-createdAt',
    },
    mapCreate: (body) => body,
    createMessage: 'User created',
  }),

  create: asyncHandler(async (req, res) => {
    const body = req.validated?.body || req.body;
    if (!ROLE_LIST.includes(body.role)) throw new ApiError(400, 'Invalid role');
    if (await User.exists({ email: body.email.toLowerCase() })) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    const user = await User.create(body);
    if (user.role === ROLES.STUDENT) {
      const count = await Student.countDocuments();
      await Student.create({ user: user._id, studentId: `AU-${String(1001 + count).padStart(5, '0')}` });
    }
    if (user.role === ROLES.TEACHER) await Teacher.create({ user: user._id });
    created(res, safeUser(user), 'User created successfully');
  }),

  get: asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).lean();
    if (!user) throw new ApiError(404, 'User not found');
    ok(res, safeUser(user));
  }),

  remove: asyncHandler(async (req, res) => {
    if (String(req.user._id) === String(req.params.id)) {
      throw new ApiError(400, 'You cannot delete your own account');
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw new ApiError(404, 'User not found');
    await Promise.all([
      Student.deleteOne({ user: user._id }),
      Teacher.deleteOne({ user: user._id }),
      Notification.deleteMany({ user: user._id }),
      Message.deleteMany({ $or: [{ from: user._id }, { to: user._id }] }),
    ]);
    noContent(res);
  }),
};

export const students = crud(Student, {
  populate: [{ path: 'user', select: 'name email avatar phone locale' }, { path: 'university', select: 'name country' }, { path: 'program', select: 'name degree' }, { path: 'campus', select: 'name city' }],
  listOptions: {
    searchFields: ['studentId', 'nationality'],
    filterFields: ['status', 'university', 'program', 'campus'],
    defaultSort: '-createdAt',
  },
  notFoundMessage: 'Student not found',
});

export const teachers = crud(Teacher, {
  populate: [{ path: 'user', select: 'name email avatar phone' }, { path: 'university', select: 'name country' }],
  listOptions: {
    filterFields: ['university', 'department', 'title'],
    defaultSort: '-rating',
  },
  notFoundMessage: 'Teacher not found',
});

export const getMyProfile = asyncHandler(async (req, res) => {
  const [user, student, teacher] = await Promise.all([
    User.findById(req.user._id).lean(),
    Student.findOne({ user: req.user._id }).populate('university program campus').lean(),
    Teacher.findOne({ user: req.user._id }).populate('university').lean(),
  ]);
  ok(res, { user: safeUser(user), student, teacher });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const body = req.validated.body;
  const user = await User.findById(req.user._id);
  if (body.phone !== undefined) user.phone = body.phone;
  if (body.locale !== undefined) user.locale = body.locale;
  await user.save();

  let student = await Student.findOne({ user: req.user._id });
  if (student) {
    const keys = ['nationality', 'dateOfBirth', 'gender', 'address', 'passportNumber', 'university', 'campus', 'program', 'bio', 'skills', 'emergencyContact'];
    for (const key of keys) if (body[key] !== undefined) student[key] = body[key];
    await student.save();
  }
  student = await Student.findOne({ user: req.user._id }).populate('university program campus').lean();
  ok(res, { user: safeUser(user.toObject()), student }, 'Profile updated successfully');
});
