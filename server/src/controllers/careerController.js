import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import Student from '../models/Student.js';
import Certificate from '../models/Certificate.js';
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

export const jobs = crud(Job, {
  populate: [{ path: 'university', select: 'name shortName country' }],
  listOptions: {
    searchFields: ['title', 'company', 'location', 'description', 'requirements'],
    filterFields: ['type', 'university', 'remote', 'isActive'],
    dateFields: ['deadline'],
    defaultSort: '-createdAt',
  },
});

export const jobApplications = {
  create: asyncHandler(async (req, res) => {
    const student = await studentFor(req.user._id);
    const { job: id, coverLetter, resumeUrl } = req.validated.body;
    const job = await Job.findById(assertObjectId(id, 'Invalid job'));
    if (!job || !job.isActive) throw new ApiError(404, 'Opportunity not found');
    if (job.deadline && new Date() > job.deadline) throw new ApiError(400, 'The application deadline has passed');
    const exists = await JobApplication.exists({ job: job._id, student: student._id });
    if (exists) throw new ApiError(409, 'You have already applied for this opportunity');
    const application = await JobApplication.create({ job: job._id, student: student._id, coverLetter, resumeUrl });
    await notify(req.user._id, 'Application submitted', `Your application to ${job.company} was sent`, 'career', '/dashboard/student');
    created(res, application, 'Application submitted');
  }),
  list: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === ROLES.STUDENT) filter.student = (await studentFor(req.user._id))._id;
    if (req.query.job) filter.job = req.query.job;
    const items = await JobApplication.find(filter)
      .populate([{ path: 'job', select: 'title company type location' }, { path: 'student', populate: { path: 'user', select: 'name email' } }])
      .sort('-createdAt').lean();
    ok(res, items);
  }),
  status: asyncHandler(async (req, res) => {
    if (!isStaff(req.user)) throw new ApiError(403, 'Only staff can review applications');
    const application = await JobApplication.findById(assertObjectId(req.params.id));
    if (!application) throw new ApiError(404, 'Application not found');
    application.status = req.validated.body.status;
    application.note = req.validated.body.note;
    await application.save();
    const studentUser = await Student.findById(application.student).select('user');
    await notify(studentUser?.user, 'Application update', `Your career application is now: ${application.status}`, 'career', '/dashboard/student');
    ok(res, application, 'Status updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const application = await JobApplication.findById(assertObjectId(req.params.id));
    if (!application) throw new ApiError(404, 'Application not found');
    if (!isStaff(req.user) && String(application.student) !== String((await studentFor(req.user._id))._id)) {
      throw new ApiError(403, 'You cannot delete this application');
    }
    await application.deleteOne();
    noContent(res);
  }),
};

export const getResume = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email');
  if (!student) throw new ApiError(404, 'Student profile not found');
  ok(res, { resume: student.resume || {}, student: { studentId: student.studentId, gpa: student.gpa, skills: student.skills, bio: student.bio }, user: { name: student.user?.name, email: student.user?.email } });
});

export const saveResume = asyncHandler(async (req, res) => {
  const student = await studentFor(req.user._id);
  student.resume = req.validated.body;
  if (req.validated.body.skills) student.skills = req.validated.body.skills;
  await student.save();
  ok(res, student.resume, 'Resume saved');
});

export const graduates = asyncHandler(async (req, res) => {
  const items = await Student.find({ status: 'graduated' })
    .populate([{ path: 'user', select: 'name avatar' }, { path: 'program', select: 'name degree' }, { path: 'university', select: 'name country' }])
    .limit(50).lean();
  ok(res, items.map((s) => ({
    name: s.user?.name,
    avatar: s.user?.avatar,
    studentId: s.studentId,
    program: s.program,
    university: s.university,
    skills: s.skills,
    bio: s.bio,
    resume: s.resume,
  })));
});

export const myCertificates = asyncHandler(async (req, res) => {
  const student = await studentFor(req.user._id);
  const items = await Certificate.find({ student: student._id }).populate('course program').sort('-issuedAt').lean();
  ok(res, items);
});
