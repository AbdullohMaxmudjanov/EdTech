import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Teacher from '../models/Teacher.js';
import { ApiError, asyncHandler, created, ok } from '../utils/api.js';
import { assertObjectId } from '../utils/query.js';
import { ROLES } from '../constants.js';

const isStaff = (u) => [ROLES.ADMIN, ROLES.TEACHER].includes(u?.role);

export const attendance = {
  list: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      filter.student = student?._id;
    }
    if (req.query.student) filter.student = req.query.student;
    if (req.query.course) filter.course = req.query.course;
    const items = await Attendance.find(filter)
      .populate([{ path: 'student', populate: { path: 'user', select: 'name avatar' } }, { path: 'course', select: 'title' }])
      .sort('-date').limit(200).lean();
    ok(res, items);
  }),

  create: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only teachers can record attendance');
    const body = req.validated.body;
    if (req.user.role === ROLES.TEACHER) {
      const teacher = await Teacher.findOne({ user: req.user._id });
      const course = await Course.findById(body.course);
      if (!course || String(course.teacher) !== String(teacher?._id)) {
        throw new ApiError(403, 'You can only record attendance for your own courses');
      }
    }
    body.recordedBy = req.user._id;
    const existing = await Attendance.findOne({ student: body.student, course: body.course, date: body.date });
    if (existing) {
      Object.assign(existing, body);
      await existing.save();
      return ok(res, existing, 'Attendance updated');
    }
    created(res, await Attendance.create(body), 'Attendance saved');
  }),

  summary: asyncHandler(async (req, res) => {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) throw new ApiError(404, 'Student profile not found');
    const rows = await Attendance.aggregate([
      { $match: { student: student._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
    const total = rows.reduce((sum, r) => sum + r.count, 0);
    ok(res, { total, ...counts, percent: total ? Math.round(((counts.present || 0) + (counts.late || 0)) / total * 100) : 0 });
  }),
};
