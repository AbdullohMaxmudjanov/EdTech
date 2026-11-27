import crypto from 'node:crypto';
import Scholarship from '../models/Scholarship.js';
import ScholarshipApplication from '../models/ScholarshipApplication.js';
import Payment from '../models/Payment.js';
import Certificate from '../models/Certificate.js';
import Student from '../models/Student.js';
import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { assertObjectId } from '../utils/query.js';
import { crud } from './crudFactory.js';
import { notify } from '../services/notify.js';
import { ROLES } from '../constants.js';

const isStaff = (u) => [ROLES.ADMIN, ROLES.ADMISSION_MANAGER].includes(u?.role);
const studentFor = async (userId) => {
  const student = await Student.findOne({ user: userId });
  if (!student) throw new ApiError(403, 'Complete your student profile first');
  return student;
};

export const scholarships = crud(Scholarship, {
  populate: [{ path: 'university', select: 'name shortName country' }],
  listOptions: {
    searchFields: ['title', 'provider', 'description', 'coverage'],
    filterFields: ['university', 'type', 'isActive'],
    rangeFields: ['amount'],
    defaultSort: '-createdAt',
  },
});

export const scholarshipApplications = {
  create: asyncHandler(async (req, res) => {
    const student = await studentFor(req.user._id);
    const { scholarship: id, statement, documents } = req.validated.body;
    const scholarship = await Scholarship.findById(assertObjectId(id, 'Invalid scholarship'));
    if (!scholarship || !scholarship.isActive) throw new ApiError(404, 'Scholarship not found');
    if (scholarship.deadline && new Date() > scholarship.deadline) throw new ApiError(400, 'The application deadline has passed');
    if (scholarship.awarded >= scholarship.seats) throw new ApiError(409, 'No scholarship seats remain');
    const exists = await ScholarshipApplication.exists({ scholarship: scholarship._id, student: student._id });
    if (exists) throw new ApiError(409, 'You have already applied for this scholarship');
    const application = await ScholarshipApplication.create({ scholarship: scholarship._id, student: student._id, statement, documents });
    await notify(req.user._id, 'Scholarship application submitted', `Your application for ${scholarship.title} is under review`, 'scholarship', '/dashboard/student');
    created(res, application, 'Application submitted');
  }),

  list: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === ROLES.STUDENT) filter.student = (await studentFor(req.user._id))._id;
    if (req.query.scholarship) filter.scholarship = req.query.scholarship;
    if (req.query.status) filter.status = req.query.status;
    const items = await ScholarshipApplication.find(filter)
      .populate([{ path: 'scholarship', select: 'title amount currency deadline' }, { path: 'student', populate: { path: 'user', select: 'name email' } }])
      .sort('-createdAt').lean();
    ok(res, items);
  }),

  status: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only staff can review scholarship applications');
    const application = await ScholarshipApplication.findById(assertObjectId(req.params.id));
    if (!application) throw new ApiError(404, 'Application not found');
    const previous = application.status;
    application.status = req.validated.body.status;
    application.reviewNote = req.validated.body.reviewNote;
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    await application.save();
    if (application.status === 'awarded' && previous !== 'awarded') {
      const scholarship = await Scholarship.findById(application.scholarship);
      if (scholarship && scholarship.awarded < scholarship.seats) {
        scholarship.awarded += 1;
        await scholarship.save();
      } else {
        throw new ApiError(409, 'No scholarship seats remain');
      }
      const studentUser = await Student.findById(application.student).select('user');
      await notify(studentUser?.user, 'Scholarship awarded!', `Congratulations! You received ${scholarship?.title}`, 'scholarship', '/dashboard/student');
    }
    ok(res, application, 'Application updated');
  }),

  remove: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only staff can delete scholarship applications');
    const application = await ScholarshipApplication.findByIdAndDelete(assertObjectId(req.params.id));
    if (!application) throw new ApiError(404, 'Application not found');
    noContent(res);
  }),
};

/* ---------- Payments (always simulated) ---------- */
const basePayments = crud(Payment, {
  populate: [{ path: 'student', populate: { path: 'user', select: 'name email' } }, { path: 'relatedReservation', select: 'status totalAmount' }],
  listOptions: {
    searchFields: ['reference', 'description'],
    filterFields: ['student', 'type', 'status', 'method'],
    dateFields: ['dueDate'],
    defaultSort: '-createdAt',
  },
});

export const payments = {
  ...basePayments,
  list: asyncHandler(async (req, res) => {
    if (req.user.role === ROLES.STUDENT) {
      const student = await studentFor(req.user._id);
      req.query = { ...req.query, student: String(student._id) };
    }
    return basePayments.list(req, res);
  }),
  create: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only staff can create payment records');
    const body = req.validated.body;
    body.reference = `SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    body.simulated = true;
    if (body.status === 'paid') body.paidAt = new Date();
    return basePayments.create({ ...req, validated: { body } }, res);
  }),
  status: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only staff can update payment statuses');
    const payment = await Payment.findById(assertObjectId(req.params.id));
    if (!payment) throw new ApiError(404, 'Payment record not found');
    payment.status = req.validated.body.status;
    payment.paidAt = payment.status === 'paid' ? new Date() : undefined;
    await payment.save();
    ok(res, payment, 'Simulated payment status updated');
  }),
  remove: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only staff can delete payment records');
    return basePayments.remove(req, res);
  }),
  summary: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === ROLES.STUDENT) filter.student = (await studentFor(req.user._id))._id;
    const rows = await Payment.aggregate([
      { $match: filter },
      { $group: { _id: { status: '$status', currency: '$currency' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    ok(res, rows.map((r) => ({ status: r._id.status, currency: r._id.currency, total: r.total, count: r.count })));
  }),
};

/* ---------- Certificates ---------- */
const baseCertificates = crud(Certificate, {
  populate: [{ path: 'student', populate: { path: 'user', select: 'name email' } }, { path: 'course', select: 'title' }, { path: 'program', select: 'name degree' }],
  listOptions: {
    searchFields: ['title', 'credentialId'],
    filterFields: ['student', 'course', 'program', 'type'],
    defaultSort: '-issuedAt',
  },
});

export const certificates = {
  ...baseCertificates,
  list: asyncHandler(async (req, res) => {
    if (req.user.role === ROLES.STUDENT) {
      req.query = { ...req.query, student: String((await studentFor(req.user._id))._id) };
    }
    return baseCertificates.list(req, res);
  }),
  create: asyncHandler(async (req, res) => {
    if (!isStaff(req.user) && req.user.role !== ROLES.TEACHER) throw new ApiError(403, 'Only staff can issue certificates');
    return baseCertificates.create(req, res);
  }),
  verify: asyncHandler(async (req, res) => {
    const cert = await Certificate.findOne({ credentialId: req.params.credentialId })
      .populate([{ path: 'student', populate: { path: 'user', select: 'name' } }, { path: 'course', select: 'title' }])
      .lean();
    if (!cert) throw new ApiError(404, 'Certificate not found or invalid');
    ok(res, cert);
  }),
};
