import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Course from '../models/Course.js';
import University from '../models/University.js';
import Campus from '../models/Campus.js';
import Dormitory from '../models/Dormitory.js';
import Room from '../models/Room.js';
import RoomReservation from '../models/RoomReservation.js';
import AdmissionApplication from '../models/AdmissionApplication.js';
import ScholarshipApplication from '../models/ScholarshipApplication.js';
import Payment from '../models/Payment.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Certificate from '../models/Certificate.js';
import JobApplication from '../models/JobApplication.js';
import Notification from '../models/Notification.js';
import Event from '../models/Event.js';
import Attendance from '../models/Attendance.js';
import { asyncHandler } from '../utils/api.js';
import { ROLES } from '../constants.js';

const lastSixMonths = () => {
  const out = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en', { month: 'short' }) });
  }
  return out;
};

const monthly = async (Model, field = 'createdAt', match = {}) => {
  const months = lastSixMonths();
  return Promise.all(months.map(async (month) => {
    const [year, monthNumber] = month.key.split('-').map(Number);
    const start = new Date(Date.UTC(year, monthNumber - 1, 1));
    const end = new Date(Date.UTC(year, monthNumber, 1));
    const value = await Model.countDocuments({ ...match, [field]: { $gte: start, $lt: end } });
    return { label: month.label, value };
  }));
};

export const adminStats = asyncHandler(async (_req, res) => {
  const [
    students, teachers, courses, universities, campuses, dormitories, rooms,
    availableRooms, pendingAdmissions, approvedAdmissions, pendingReservations,
    approvedReservations, scholarshipApps, awards, payments, paymentTotal,
    usersByRole, recentAdmissions, recentReservations,
  ] = await Promise.all([
    Student.countDocuments(), Teacher.countDocuments(), Course.countDocuments(),
    University.countDocuments(), Campus.countDocuments(), Dormitory.countDocuments(),
    Room.countDocuments(), Room.countDocuments({ $expr: { $lt: ['$occupied', '$capacity'] } }),
    AdmissionApplication.countDocuments({ status: 'pending' }),
    AdmissionApplication.countDocuments({ status: 'approved' }),
    RoomReservation.countDocuments({ status: 'pending' }),
    RoomReservation.countDocuments({ status: 'approved' }),
    ScholarshipApplication.countDocuments(),
    ScholarshipApplication.countDocuments({ status: 'awarded' }),
    Payment.countDocuments(),
    Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    AdmissionApplication.find().populate([{ path: 'applicant', select: 'name email' }, { path: 'university', select: 'name' }]).sort('-createdAt').limit(6).lean(),
    RoomReservation.find({ status: 'pending' }).populate([{ path: 'student', populate: { path: 'user', select: 'name' } }, { path: 'room', select: 'roomNumber' }]).sort('-createdAt').limit(6).lean(),
  ]);

  const [userTrend, enrollmentTrend, admissionTrend, applicationStatus, reservationStatus] = await Promise.all([
    monthly(User), monthly(Enrollment), monthly(AdmissionApplication),
    AdmissionApplication.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    RoomReservation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.json({
    stats: {
      students, teachers, courses, universities, campuses, dormitories, rooms,
      availableRooms, pendingAdmissions, approvedAdmissions, pendingReservations,
      approvedReservations, scholarshipApps, awards, payments,
      simulatedPaymentTotal: paymentTotal[0]?.total || 0,
    },
    usersByRole: usersByRole.map((r) => ({ role: r._id, count: r.count })),
    applicationStatus: applicationStatus.map((r) => ({ name: r._id, value: r.count })),
    reservationStatus: reservationStatus.map((r) => ({ name: r._id, value: r.count })),
    trends: { users: userTrend, enrollments: enrollmentTrend, admissions: admissionTrend },
    recentAdmissions, recentReservations,
  });
});

export const studentStats = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.json({ empty: true });
  const [
    enrollments, completed, applications, admissionApproved, reservations,
    scholarships, awards, certificates, jobApps, notifications, attendanceRows,
    upcomingEvents,
  ] = await Promise.all([
    Enrollment.find({ student: student._id }).populate({ path: 'course', populate: { path: 'teacher', populate: { path: 'user', select: 'name' } } }).sort('-createdAt').lean(),
    Enrollment.countDocuments({ student: student._id, status: 'completed' }),
    AdmissionApplication.find({ applicant: req.user._id }).populate(['university', 'program']).sort('-createdAt').lean(),
    AdmissionApplication.countDocuments({ applicant: req.user._id, status: 'approved' }),
    RoomReservation.find({ student: student._id }).populate(['room', 'dormitory']).sort('-createdAt').lean(),
    ScholarshipApplication.find({ student: student._id }).populate('scholarship').sort('-createdAt').lean(),
    ScholarshipApplication.countDocuments({ student: student._id, status: 'awarded' }),
    Certificate.find({ student: student._id }).populate('course').sort('-issuedAt').lean(),
    JobApplication.find({ student: student._id }).populate('job').sort('-createdAt').lean(),
    Notification.find({ user: req.user._id }).sort('-createdAt').limit(8).lean(),
    Attendance.find({ student: student._id }).lean(),
    Event.find({ start: { $gte: new Date() } }).sort('start').limit(5).lean(),
  ]);
  const attendancePercent = attendanceRows.length
    ? Math.round(attendanceRows.filter((a) => ['present', 'late'].includes(a.status)).length / attendanceRows.length * 100)
    : 0;

  const categories = [...new Set(enrollments.map((e) => e.course?.category).filter(Boolean))];
  const enrolledIds = new Set(enrollments.map((e) => String(e.course?._id)));
  const recommendations = await Course.find({ isPublished: true, ...(categories.length ? { category: { $in: categories } } : {}) })
    .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } })
    .sort('-rating').limit(4).lean();
  const filtered = recommendations.filter((c) => !enrolledIds.has(String(c._id)));
  const fallback = filtered.length ? filtered : await Course.find({ isPublished: true }).sort('-rating').limit(4).lean();

  res.json({
    student: { studentId: student.studentId, gpa: student.gpa, status: student.status },
    stats: {
      enrollments: enrollments.length,
      completed,
      averageProgress: enrollments.length ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length) : 0,
      attendancePercent,
      admissions: applications.length,
      admissionApproved,
      scholarships: scholarships.length,
      awards,
      certificates: certificates.length,
      jobApplications: jobApps.length,
    },
    enrollments, applications, reservations, scholarships, certificates, jobApps,
    notifications, upcomingEvents,
    recommendations: fallback,
    performance: enrollments.slice(0, 6).map((e) => ({ name: (e.course?.title || 'Course').slice(0, 18), progress: e.progress })),
  });
});

export const teacherStats = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.json({ empty: true });
  const courses = await Course.find({ teacher: teacher._id }).lean();
  const courseIds = courses.map((c) => c._id);
  const [enrollments, assignments, submissions, pending, attempts, notifications] = await Promise.all([
    Enrollment.find({ course: { $in: courseIds } }).populate(['student', 'course']).lean(),
    Assignment.find({ course: { $in: courseIds } }).sort('-dueDate').lean(),
    Submission.find({ assignment: { $in: await Assignment.find({ course: { $in: courseIds } }).distinct('_id') } })
      .populate([{ path: 'student', populate: { path: 'user', select: 'name' } }, { path: 'assignment', select: 'title maxScore' }])
      .sort('-createdAt').limit(20).lean(),
    Submission.countDocuments({ status: 'submitted' }),
    QuizAttempt.find().populate('quiz', 'title course').sort('-createdAt').limit(20).lean(),
    Notification.find({ user: req.user._id }).sort('-createdAt').limit(8).lean(),
  ]);
  const enrolledStudents = new Set(enrollments.map((e) => String(e.student))).size;
  res.json({
    teacher: { name: req.user.name, title: teacher.title, department: teacher.department, rating: teacher.rating },
    stats: {
      courses: courses.length,
      students: enrolledStudents,
      assignments: assignments.length,
      submissions: submissions.length,
      pendingGrading: pending,
      averageQuizScore: attempts.length ? Math.round(attempts.reduce((s, a) => s + a.percent, 0) / attempts.length) : 0,
    },
    courses: courses.map((c) => ({
      ...c,
      enrolled: enrollments.filter((e) => String(e.course) === String(c._id)).length,
    })),
    assignments, submissions, attempts, notifications,
    performance: courses.slice(0, 6).map((c) => ({
      name: c.title.slice(0, 18),
      students: enrollments.filter((e) => String(e.course) === String(c._id)).length,
    })),
  });
});

export const roleStats = asyncHandler(async (req, res) => {
  switch (req.user.role) {
    case ROLES.ADMIN: return adminStats(req, res);
    case ROLES.TEACHER: return teacherStats(req, res);
    default: return studentStats(req, res);
  }
});
