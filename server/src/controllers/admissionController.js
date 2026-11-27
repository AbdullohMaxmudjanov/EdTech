import AdmissionApplication from '../models/AdmissionApplication.js';
import University from '../models/University.js';
import Program from '../models/Program.js';
import Student from '../models/Student.js';
import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { assertObjectId } from '../utils/query.js';
import { crud } from './crudFactory.js';
import { notify } from '../services/notify.js';
import { ROLES } from '../constants.js';

const isAdmissionStaff = (u) => [ROLES.ADMIN, ROLES.ADMISSION_MANAGER].includes(u?.role);

const APPLICATION_POPULATE = [
    { path: 'applicant', select: 'name email avatar' },
    { path: 'student', populate: { path: 'user', select: 'name' } },
    { path: 'university', select: 'name country city' },
    { path: 'program', select: 'name degree durationYears' },
    { path: 'reviewedBy', select: 'name' },
];

const base = crud(AdmissionApplication, {
  populate: APPLICATION_POPULATE,
  listOptions: {
    searchFields: ['intake', 'personalStatement'],
    filterFields: ['status', 'university', 'program', 'applicant'],
    dateFields: ['createdAt'],
    defaultSort: '-createdAt',
  },
});

export const admissions = {
  create: asyncHandler(async (req, res) => {
    const { university, program, intake, personalStatement, documents } = req.validated.body;
    const [u, p] = await Promise.all([
      University.findById(assertObjectId(university, 'Invalid university')),
      Program.findById(assertObjectId(program, 'Invalid program')),
    ]);
    if (!u || !p) throw new ApiError(404, 'University or program not found');
    if (String(p.university) !== String(u._id)) throw new ApiError(400, 'This program does not belong to the selected university');
    const duplicate = await AdmissionApplication.findOne({ applicant: req.user._id, program: p._id, status: { $in: ['pending', 'under_review'] } });
    if (duplicate) throw new ApiError(409, 'You already have a pending application for this program');
    const student = await Student.findOne({ user: req.user._id });
    const application = await AdmissionApplication.create({
      applicant: req.user._id,
      student: student?._id,
      university: u._id,
      program: p._id,
      intake,
      personalStatement,
      documents,
    });
    if (student && !student.university) {
      student.university = u._id;
      student.campus = p.campus;
      student.program = p._id;
      await student.save();
    }
    await notify(req.user._id, 'Application submitted', `Your application to ${u.name} was received`, 'admission', '/dashboard/student');
    created(res, application, 'Admission application submitted');
  }),

  list: asyncHandler(async (req, res) => {
    if (!isAdmissionStaff(req.user)) req.query = { ...req.query, applicant: String(req.user._id) };
    return base.list(req, res);
  }),

  mine: asyncHandler(async (req, res) => {
    const items = await AdmissionApplication.find({ applicant: req.user._id })
      .populate(APPLICATION_POPULATE)
      .sort('-createdAt').lean();
    ok(res, items);
  }),

  get: asyncHandler(async (req, res) => {
    const application = await AdmissionApplication.findById(assertObjectId(req.params.id))
      .populate('applicant student university program reviewedBy')
      .lean();
    if (!application) throw new ApiError(404, 'Application not found');
    const owned = String(application.applicant?._id || application.applicant) === String(req.user._id);
    if (!isAdmissionStaff(req.user) && !owned) throw new ApiError(403, 'You cannot view this application');
    ok(res, application);
  }),

  status: asyncHandler(async (req, res) => {
    if (!isAdmissionStaff(req.user)) throw new ApiError(403, 'Only admissions staff can review applications');
    const application = await AdmissionApplication.findById(assertObjectId(req.params.id));
    if (!application) throw new ApiError(404, 'Application not found');
    application.status = req.validated.body.status;
    application.reviewNote = req.validated.body.reviewNote;
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    await application.save();
    if (application.status === 'approved') {
      const student = await Student.findOne({ user: application.applicant });
      if (student) {
        student.university = application.university;
        student.program = application.program;
        student.status = 'active';
        await student.save();
      }
    }
    await notify(application.applicant, 'Admission update', `Your application is now ${req.validated.body.status.replace('_', ' ')}`, 'admission', '/dashboard/student');
    ok(res, application, 'Application status updated');
  }),

  update: asyncHandler(async (req, res) => {
    const application = await AdmissionApplication.findById(assertObjectId(req.params.id));
    if (!application) throw new ApiError(404, 'Application not found');
    if (!isAdmissionStaff(req.user) && String(application.applicant) !== String(req.user._id)) {
      throw new ApiError(403, 'You cannot edit this application');
    }
    if (!isAdmissionStaff(req.user) && application.status !== 'pending') {
      throw new ApiError(400, 'Only pending applications can be edited');
    }
    Object.assign(application, req.validated.body);
    await application.save();
    ok(res, application, 'Application updated');
  }),

  remove: asyncHandler(async (req, res) => {
    if (!isAdmissionStaff(req.user)) throw new ApiError(403, 'Only admissions staff can delete applications');
    const deleted = await AdmissionApplication.findByIdAndDelete(assertObjectId(req.params.id));
    if (!deleted) throw new ApiError(404, 'Application not found');
    noContent(res);
  }),
};
