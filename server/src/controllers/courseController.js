import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Review from '../models/Review.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Certificate from '../models/Certificate.js';
import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { assertObjectId } from '../utils/query.js';
import { crud } from './crudFactory.js';
import { notify } from '../services/notify.js';
import { ROLES } from '../constants.js';

const STAFF = [ROLES.ADMIN, ROLES.TEACHER];
const isStaff = (user) => STAFF.includes(user?.role);
const COURSE_POPULATE = [
  { path: 'teacher', populate: { path: 'user', select: 'name avatar' } },
  { path: 'university', select: 'name shortName country city' },
];

const studentFor = async (userId) => {
  const student = await Student.findOne({ user: userId });
  if (!student) throw new ApiError(403, 'Complete your student profile first');
  return student;
};

const teacherFor = async (userId) => {
  const teacher = await Teacher.findOne({ user: userId });
  if (!teacher) throw new ApiError(403, 'Teacher profile not found');
  return teacher;
};

const courseFor = async (id) => {
  const course = await Course.findById(assertObjectId(id, 'Invalid course'));
  if (!course) throw new ApiError(404, 'Course not found');
  return course;
};

const assertCourseOwner = async (req, course) => {
  if (!isStaff(req.user)) throw new ApiError(403, 'Only teachers and administrators can manage courses');
  if (req.user.role === ROLES.TEACHER) {
    const teacher = await teacherFor(req.user._id);
    if (String(course.teacher) !== String(teacher._id)) {
      throw new ApiError(403, 'You can only manage your own courses');
    }
  }
};

const baseCourses = crud(Course, {
  populate: COURSE_POPULATE,
  listOptions: {
    searchFields: ['title', 'subtitle', 'description', 'category', 'tags'],
    filterFields: ['category', 'level', 'language', 'university', 'teacher', 'isPublished'],
    rangeFields: ['price', 'durationHours'],
    defaultSort: '-createdAt',
  },
});

export const courses = {
  ...baseCourses,
  list: asyncHandler(async (req, res) => {
    if (!isStaff(req.user) && req.query.isPublished === undefined) req.query = { ...req.query, isPublished: 'true' };
    return baseCourses.list(req, res);
  }),
  get: asyncHandler(async (req, res) => {
    const course = await Course.findById(assertObjectId(req.params.id, 'Invalid course')).populate(COURSE_POPULATE).lean();
    if (!course) throw new ApiError(404, 'Course not found');
    if (!course.isPublished && !isStaff(req.user)) throw new ApiError(404, 'Course not found');
    ok(res, course);
  }),
  create: asyncHandler(async (req, res) => {
    const body = req.validated.body;
    if (req.user.role === ROLES.TEACHER) body.teacher = (await teacherFor(req.user._id))._id;
    return baseCourses.create({ ...req, validated: { body } }, res);
  }),
  update: asyncHandler(async (req, res) => {
    const course = await courseFor(req.params.id);
    await assertCourseOwner(req, course);
    return baseCourses.update(req, res);
  }),
  remove: asyncHandler(async (req, res) => {
    const course = await courseFor(req.params.id);
    await assertCourseOwner(req, course);
    await Promise.all([
      Lesson.deleteMany({ course: course._id }),
      Enrollment.deleteMany({ course: course._id }),
      Assignment.deleteMany({ course: course._id }),
      Quiz.deleteMany({ course: course._id }),
      Review.deleteMany({ course: course._id }),
    ]);
    await course.deleteOne();
    noContent(res);
  }),
};

/* ---------- Lessons ---------- */
const baseLessons = crud(Lesson, {
  listOptions: { filterFields: ['course', 'isLive'], defaultSort: 'order' },
});

export const lessons = {
  list: asyncHandler(async (req, res) => {
    const course = await courseFor(req.query.course || req.params.courseId);
    const student = req.user ? await Student.findOne({ user: req.user._id }) : null;
    const enrolled = student && await Enrollment.exists({ course: course._id, student: student._id });
    const filter = { course: course._id };
    if (!isStaff(req.user) && !enrolled) filter.isPreview = true;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const [items, total] = await Promise.all([
      Lesson.find(filter).sort('order').skip((page - 1) * limit).limit(limit).lean(),
      Lesson.countDocuments(filter),
    ]);
    ok(res, items, undefined, {
      page, limit, total,
      pages: Math.ceil(total / limit) || 0,
      hasNext: page * limit < total,
      hasPrev: page > 1,
    });
  }),
  get: asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(assertObjectId(req.params.id)).lean();
    if (!lesson) throw new ApiError(404, 'Lesson not found');
    if (!lesson.isPreview && !isStaff(req.user)) {
      const student = req.user ? await Student.findOne({ user: req.user._id }) : null;
      const enrolled = student && await Enrollment.exists({ course: lesson.course, student: student._id });
      if (!enrolled) throw new ApiError(403, 'Enroll in this course to access all lessons');
    }
    ok(res, lesson);
  }),
  create: asyncHandler(async (req, res) => {
    const course = await courseFor(req.validated.body.course);
    await assertCourseOwner(req, course);
    return baseLessons.create(req, res);
  }),
  update: asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(assertObjectId(req.params.id));
    if (!lesson) throw new ApiError(404, 'Lesson not found');
    await assertCourseOwner(req, await courseFor(lesson.course));
    return baseLessons.update(req, res);
  }),
  remove: asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(assertObjectId(req.params.id));
    if (!lesson) throw new ApiError(404, 'Lesson not found');
    await assertCourseOwner(req, await courseFor(lesson.course));
    return baseLessons.remove(req, res);
  }),
};

/* ---------- Enrollment & progress ---------- */
export const enroll = asyncHandler(async (req, res) => {
  const course = await courseFor(req.params.id);
  if (!course.isPublished) throw new ApiError(404, 'Course not found');
  const student = await studentFor(req.user._id);
  const existing = await Enrollment.findOne({ student: student._id, course: course._id });
  if (existing) throw new ApiError(409, 'You are already enrolled in this course');
  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  await Course.updateOne({ _id: course._id }, { $inc: { enrolledCount: 1 } });
  await notify(req.user._id, 'Enrollment confirmed', `You are now learning ${course.title}`, 'course', `/courses/${course._id}`);
  created(res, enrollment, 'Enrolled successfully');
});

export const myEnrollments = asyncHandler(async (req, res) => {
  const student = await studentFor(req.user._id);
  const items = await Enrollment.find({ student: student._id })
    .populate({ path: 'course', populate: COURSE_POPULATE })
    .sort('-createdAt').lean();
  ok(res, items);
});

export const completeLesson = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(assertObjectId(req.params.id));
  const student = await studentFor(req.user._id);
  if (!enrollment || String(enrollment.student) !== String(student._id)) throw new ApiError(404, 'Enrollment not found');
  const lesson = await Lesson.findById(assertObjectId(req.params.lessonId));
  if (!lesson || String(lesson.course) !== String(enrollment.course)) throw new ApiError(404, 'Lesson not found');
  if (!enrollment.completedLessons.some((id) => String(id) === String(lesson._id))) {
    enrollment.completedLessons.push(lesson._id);
  }
  const total = await Lesson.countDocuments({ course: enrollment.course });
  enrollment.progress = total ? Math.round((enrollment.completedLessons.length / total) * 100) : 0;
  enrollment.lastAccessed = new Date();
  if (enrollment.progress >= 100 && enrollment.status !== 'completed') {
    enrollment.status = 'completed';
    enrollment.completedAt = new Date();
    const course = await Course.findById(enrollment.course);
    const exists = await Certificate.exists({ student: student._id, course: course._id });
    if (!exists) {
      await Certificate.create({
        student: student._id,
        course: course._id,
        title: `Certificate of Completion — ${course.title}`,
        type: 'course',
        credentialId: `AUR-C-${course._id.toString().slice(-8)}-${student._id.toString().slice(-8)}`.toUpperCase(),
      });
    }
    await notify(req.user._id, 'Course completed!', `Your certificate for ${course.title} is ready`, 'success', '/dashboard/student');
  }
  await enrollment.save();
  ok(res, enrollment, 'Progress updated');
});

/* ---------- Reviews ---------- */
const baseReviews = crud(Review, {
  populate: [{ path: 'student', populate: { path: 'user', select: 'name avatar' } }],
  listOptions: { filterFields: ['course'], defaultSort: '-createdAt' },
});

export const reviews = {
  list: baseReviews.list,
  create: asyncHandler(async (req, res) => {
    const student = await studentFor(req.user._id);
    const { course, rating, comment } = req.validated.body;
    const enrolled = await Enrollment.exists({ student: student._id, course });
    if (!enrolled) throw new ApiError(403, 'Only enrolled students can review a course');
    const existing = await Review.findOne({ student: student._id, course });
    if (existing) throw new ApiError(409, 'You have already reviewed this course');
    const review = await Review.create({ student: student._id, course, rating, comment });
    const stats = await Review.aggregate([{ $match: { course: assertObjectId(course) } }, { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
    await Course.updateOne({ _id: course }, { rating: Math.round((stats[0]?.avg || 0) * 10) / 10, reviewCount: stats[0]?.count || 0 });
    created(res, review, 'Thank you for your review');
  }),
  update: asyncHandler(async (req, res) => {
    const review = await Review.findById(assertObjectId(req.params.id));
    const student = await studentFor(req.user._id);
    if (!review || String(review.student) !== String(student._id)) throw new ApiError(404, 'Review not found');
    Object.assign(review, req.validated.body);
    await review.save();
    ok(res, review, 'Review updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const review = await Review.findById(assertObjectId(req.params.id));
    const student = await studentFor(req.user._id);
    if (!review || String(review.student) !== String(student._id)) throw new ApiError(404, 'Review not found');
    await review.deleteOne();
    noContent(res);
  }),
};

/* ---------- Assignments & submissions ---------- */
const baseAssignments = crud(Assignment, {
  listOptions: { filterFields: ['course'], defaultSort: 'dueDate' },
});
export const assignments = {
  list: baseAssignments.list,
  get: baseAssignments.get,
  create: asyncHandler(async (req, res) => {
    await assertCourseOwner(req, await courseFor(req.validated.body.course));
    return baseAssignments.create(req, res);
  }),
  update: asyncHandler(async (req, res) => {
    const a = await Assignment.findById(assertObjectId(req.params.id));
    if (!a) throw new ApiError(404, 'Assignment not found');
    await assertCourseOwner(req, await courseFor(a.course));
    return baseAssignments.update(req, res);
  }),
  remove: asyncHandler(async (req, res) => {
    const a = await Assignment.findById(assertObjectId(req.params.id));
    if (!a) throw new ApiError(404, 'Assignment not found');
    await assertCourseOwner(req, await courseFor(a.course));
    await Submission.deleteMany({ assignment: a._id });
    return baseAssignments.remove(req, res);
  }),
};

export const submissions = {
  list: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.assignment) filter.assignment = req.query.assignment;
    if (req.user.role === ROLES.STUDENT) {
      const student = await studentFor(req.user._id);
      filter.student = student._id;
    }
    const items = await Submission.find(filter)
      .populate([{ path: 'assignment', select: 'title course dueDate' }, { path: 'student', populate: { path: 'user', select: 'name avatar' } }])
      .sort('-createdAt').lean();
    ok(res, items);
  }),
  upsert: asyncHandler(async (req, res) => {
    const student = await studentFor(req.user._id);
    const assignment = await Assignment.findById(assertObjectId(req.params.assignmentId));
    if (!assignment) throw new ApiError(404, 'Assignment not found');
    const enrolled = await Enrollment.exists({ student: student._id, course: assignment.course });
    if (!enrolled) throw new ApiError(403, 'Enroll in the course to submit assignments');
    const body = req.validated.body;
    const existing = await Submission.findOne({ assignment: assignment._id, student: student._id });
    if (existing && existing.status === 'graded') throw new ApiError(409, 'This assignment has already been graded');
    const submission = existing || new Submission({ assignment: assignment._id, student: student._id });
    submission.content = body.content || '';
    submission.fileUrl = body.fileUrl || '';
    submission.status = assignment.dueDate && new Date() > assignment.dueDate && !existing ? 'late' : 'submitted';
    await submission.save();
    created(res, submission, 'Assignment submitted');
  }),
  grade: asyncHandler(async (req, res) => {
    const submission = await Submission.findById(assertObjectId(req.params.id));
    if (!submission) throw new ApiError(404, 'Submission not found');
    const assignment = await Assignment.findById(submission.assignment);
    await assertCourseOwner(req, await courseFor(assignment.course));
    submission.score = req.validated.body.score;
    submission.feedback = req.validated.body.feedback;
    submission.status = 'graded';
    submission.gradedAt = new Date();
    await submission.save();
    const studentUser = await Student.findById(submission.student).select('user');
    await notify(studentUser?.user, 'Assignment graded', `${assignment.title}: ${submission.score} points`, 'course', '/dashboard/student');
    ok(res, submission, 'Grade saved');
  }),
};

/* ---------- Quizzes ---------- */
const baseQuizzes = crud(Quiz, {
  listOptions: { filterFields: ['course', 'isPublished'], defaultSort: '-createdAt' },
});
export const quizzes = {
  list: baseQuizzes.list,
  get: asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(assertObjectId(req.params.id)).lean();
    if (!quiz) throw new ApiError(404, 'Quiz not found');
    if (!isStaff(req.user)) {
      // Hide the answer key from students.
      quiz.questions = quiz.questions.map(({ prompt, options, points }) => ({ prompt, options, points }));
    }
    ok(res, quiz);
  }),
  create: asyncHandler(async (req, res) => {
    await assertCourseOwner(req, await courseFor(req.validated.body.course));
    return baseQuizzes.create(req, res);
  }),
  update: asyncHandler(async (req, res) => {
    const q = await Quiz.findById(assertObjectId(req.params.id));
    if (!q) throw new ApiError(404, 'Quiz not found');
    await assertCourseOwner(req, await courseFor(q.course));
    return baseQuizzes.update(req, res);
  }),
  remove: asyncHandler(async (req, res) => {
    const q = await Quiz.findById(assertObjectId(req.params.id));
    if (!q) throw new ApiError(404, 'Quiz not found');
    await assertCourseOwner(req, await courseFor(q.course));
    await QuizAttempt.deleteMany({ quiz: q._id });
    return baseQuizzes.remove(req, res);
  }),
  attempt: asyncHandler(async (req, res) => {
    const student = await studentFor(req.user._id);
    const quiz = await Quiz.findById(assertObjectId(req.params.quizId));
    if (!quiz || !quiz.isPublished) throw new ApiError(404, 'Quiz not found');
    const enrolled = await Enrollment.exists({ student: student._id, course: quiz.course });
    if (!enrolled) throw new ApiError(403, 'Enroll in the course to take this quiz');
    let score = 0;
    let maxScore = 0;
    for (const q of quiz.questions) {
      maxScore += q.points;
      const answer = req.validated.body.answers.find((a) => String(a.questionId) === String(q._id));
      if (answer && answer.selectedIndex === q.correctIndex) score += q.points;
    }
    const percent = maxScore ? Math.round((score / maxScore) * 100) : 0;
    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      student: student._id,
      answers: req.validated.body.answers,
      score,
      maxScore,
      percent,
      passed: percent >= quiz.passPercent,
    });
    created(res, attempt, attempt.passed ? 'Quiz passed!' : 'Quiz submitted');
  }),
  attempts: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === ROLES.STUDENT) filter.student = (await studentFor(req.user._id))._id;
    if (req.query.quiz) filter.quiz = req.query.quiz;
    const items = await QuizAttempt.find(filter).populate('quiz', 'title course').sort('-createdAt').lean();
    ok(res, items);
  }),
};
