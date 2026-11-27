import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../utils/validate.js';
import * as V from '../validators/index.js';
import { ROLES } from '../constants.js';

import * as auth from '../controllers/authController.js';
import * as users from '../controllers/userController.js';
import * as catalog from '../controllers/catalogController.js';
import * as courses from '../controllers/courseController.js';
import * as admissions from '../controllers/admissionController.js';
import * as accommodation from '../controllers/accommodationController.js';
import * as finance from '../controllers/financeController.js';
import * as careers from '../controllers/careerController.js';
import * as communication from '../controllers/communicationController.js';
import * as attendance from '../controllers/attendanceController.js';
import * as dashboard from '../controllers/dashboardController.js';
import { globalSearch } from '../controllers/searchController.js';
import { upload, uploadFile } from '../controllers/uploadController.js';

const router = Router();
const { ADMIN, STUDENT, TEACHER, ADMISSION_MANAGER, DORMITORY_MANAGER } = ROLES;
const adminOnly = [ADMIN];
const admissionStaff = [ADMIN, ADMISSION_MANAGER];
const dormStaff = [ADMIN, DORMITORY_MANAGER];
const teachingStaff = [ADMIN, TEACHER];
const financeStaff = [ADMIN, ADMISSION_MANAGER];

/* ---------- System ---------- */
router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'aurelia-api', time: new Date().toISOString() }));
router.get('/search', globalSearch);
router.post('/uploads', protect, upload.single('file'), uploadFile);

/* ---------- Authentication ---------- */
router.post('/auth/register', validate(V.registerSchema), auth.register);
router.post('/auth/login', validate(V.loginSchema), auth.login);
router.get('/auth/me', protect, auth.me);
router.post('/auth/change-password', protect, validate(V.passwordChangeSchema), auth.changePassword);

/* ---------- Users & profiles ---------- */
router.get('/users', protect, authorize(...adminOnly), users.users.list);
router.get('/users/:id', protect, authorize(...adminOnly), users.users.get);
router.post('/users', protect, authorize(...adminOnly), validate(V.registerSchema), users.users.create);
router.patch('/users/:id', protect, authorize(...adminOnly), validate(V.userUpdateSchema), users.users.update);
router.delete('/users/:id', protect, authorize(...adminOnly), users.users.remove);

router.get('/students', protect, authorize(ADMIN, ADMISSION_MANAGER, TEACHER), users.students.list);
router.get('/students/directory', protect, communication.studentDirectory);
router.get('/students/:id', protect, authorize(ADMIN, ADMISSION_MANAGER, TEACHER), users.students.get);
router.post('/students', protect, authorize(...adminOnly), users.students.create);
router.patch('/students/:id', protect, authorize(...adminOnly), users.students.update);
router.delete('/students/:id', protect, authorize(...adminOnly), users.students.remove);

router.get('/teachers', users.teachers.list);
router.get('/teachers/:id', users.teachers.get);
router.post('/teachers', protect, authorize(...adminOnly), users.teachers.create);
router.patch('/teachers/:id', protect, authorize(...adminOnly), users.teachers.update);
router.delete('/teachers/:id', protect, authorize(...adminOnly), users.teachers.remove);

router.get('/profile', protect, users.getMyProfile);
router.patch('/profile', protect, validate(V.profileSchema), users.updateMyProfile);

/* ---------- Institutions & campus life ---------- */
router.get('/universities', catalog.universities.list);
router.get('/universities/:id', catalog.universities.get);
router.post('/universities', protect, authorize(...adminOnly), validate(V.universitySchema), catalog.universities.create);
router.patch('/universities/:id', protect, authorize(...adminOnly), validate(V.universityUpdateSchema), catalog.universities.update);
router.delete('/universities/:id', protect, authorize(...adminOnly), catalog.universities.remove);

router.get('/campuses', catalog.campuses.list);
router.get('/campuses/:id', catalog.campuses.get);
router.post('/campuses', protect, authorize(...adminOnly), validate(V.campusSchema), catalog.campuses.create);
router.patch('/campuses/:id', protect, authorize(...adminOnly), validate(V.campusUpdateSchema), catalog.campuses.update);
router.delete('/campuses/:id', protect, authorize(...adminOnly), catalog.campuses.remove);

router.get('/programs', catalog.programs.list);
router.get('/programs/:id', catalog.programs.get);
router.post('/programs', protect, authorize(...admissionStaff), validate(V.programSchema), catalog.programs.create);
router.patch('/programs/:id', protect, authorize(...admissionStaff), validate(V.programUpdateSchema), catalog.programs.update);
router.delete('/programs/:id', protect, authorize(...adminOnly), catalog.programs.remove);

router.get('/facilities', catalog.facilities.list);
router.get('/facilities/:id', catalog.facilities.get);
router.post('/facilities', protect, authorize(...adminOnly), validate(V.facilitySchema), catalog.facilities.create);
router.patch('/facilities/:id', protect, authorize(...adminOnly), validate(V.facilityUpdateSchema), catalog.facilities.update);
router.delete('/facilities/:id', protect, authorize(...adminOnly), catalog.facilities.remove);

router.get('/meal-plans', catalog.mealPlans.list);
router.get('/meal-plans/:id', catalog.mealPlans.get);
router.post('/meal-plans', protect, authorize(...adminOnly), validate(V.mealPlanSchema), catalog.mealPlans.create);
router.patch('/meal-plans/:id', protect, authorize(...adminOnly), validate(V.mealPlanUpdateSchema), catalog.mealPlans.update);
router.delete('/meal-plans/:id', protect, authorize(...adminOnly), catalog.mealPlans.remove);

router.get('/clubs', catalog.clubs.list);
router.get('/clubs/:id', catalog.clubs.get);
router.post('/clubs', protect, authorize(...adminOnly), validate(V.clubSchema), catalog.clubs.create);
router.patch('/clubs/:id', protect, authorize(...adminOnly), validate(V.clubUpdateSchema), catalog.clubs.update);
router.delete('/clubs/:id', protect, authorize(...adminOnly), catalog.clubs.remove);

router.get('/events', catalog.events.list);
router.get('/events/:id', catalog.events.get);
router.post('/events', protect, authorize(...adminOnly), validate(V.eventSchema), catalog.events.create);
router.patch('/events/:id', protect, authorize(...adminOnly), validate(V.eventUpdateSchema), catalog.events.update);
router.delete('/events/:id', protect, authorize(...adminOnly), catalog.events.remove);

/* ---------- Online learning ---------- */
router.get('/courses', courses.courses.list);
router.get('/courses/:id', courses.courses.get);
router.post('/courses', protect, authorize(...teachingStaff), validate(V.courseSchema), courses.courses.create);
router.patch('/courses/:id', protect, authorize(...teachingStaff), validate(V.courseUpdateSchema), courses.courses.update);
router.delete('/courses/:id', protect, authorize(...teachingStaff), courses.courses.remove);

router.get('/lessons', courses.lessons.list);
router.get('/lessons/:id', protect, courses.lessons.get);
router.post('/lessons', protect, authorize(...teachingStaff), validate(V.lessonSchema), courses.lessons.create);
router.patch('/lessons/:id', protect, authorize(...teachingStaff), validate(V.lessonUpdateSchema), courses.lessons.update);
router.delete('/lessons/:id', protect, authorize(...teachingStaff), courses.lessons.remove);

router.post('/courses/:id/enroll', protect, authorize(STUDENT), courses.enroll);
router.get('/enrollments/mine', protect, authorize(STUDENT), courses.myEnrollments);
router.post('/enrollments/:id/lessons/:lessonId/complete', protect, authorize(STUDENT), courses.completeLesson);

router.get('/reviews', courses.reviews.list);
router.post('/reviews', protect, authorize(STUDENT), validate(V.reviewSchema), courses.reviews.create);
router.patch('/reviews/:id', protect, authorize(STUDENT), validate(V.reviewUpdateSchema), courses.reviews.update);
router.delete('/reviews/:id', protect, authorize(STUDENT), courses.reviews.remove);

router.get('/assignments', protect, courses.assignments.list);
router.get('/assignments/:id', protect, courses.assignments.get);
router.post('/assignments', protect, authorize(...teachingStaff), validate(V.assignmentSchema), courses.assignments.create);
router.patch('/assignments/:id', protect, authorize(...teachingStaff), validate(V.assignmentUpdateSchema), courses.assignments.update);
router.delete('/assignments/:id', protect, authorize(...teachingStaff), courses.assignments.remove);

router.get('/submissions', protect, courses.submissions.list);
router.put('/submissions/:assignmentId', protect, authorize(STUDENT), validate(V.submissionSchema), courses.submissions.upsert);
router.patch('/submissions/:id/grade', protect, authorize(...teachingStaff), validate(V.gradeSchema), courses.submissions.grade);

router.get('/quizzes/attempts', protect, courses.quizzes.attempts);
router.get('/quizzes', protect, courses.quizzes.list);
router.get('/quizzes/:id', protect, courses.quizzes.get);
router.post('/quizzes', protect, authorize(...teachingStaff), validate(V.quizSchema), courses.quizzes.create);
router.patch('/quizzes/:id', protect, authorize(...teachingStaff), validate(V.quizUpdateSchema), courses.quizzes.update);
router.delete('/quizzes/:id', protect, authorize(...teachingStaff), courses.quizzes.remove);
router.post('/quizzes/:quizId/attempt', protect, authorize(STUDENT), validate(V.quizAttemptSchema), courses.quizzes.attempt);

/* ---------- Admissions ---------- */
router.post('/admissions', protect, authorize(STUDENT), validate(V.admissionSchema), admissions.admissions.create);
router.get('/admissions/mine', protect, authorize(STUDENT), admissions.admissions.mine);
router.get('/admissions', protect, authorize(...admissionStaff), admissions.admissions.list);
router.get('/admissions/:id', protect, admissions.admissions.get);
router.patch('/admissions/:id', protect, validate(V.admissionUpdateSchema), admissions.admissions.update);
router.patch('/admissions/:id/status', protect, authorize(...admissionStaff), validate(V.statusSchema), admissions.admissions.status);
router.delete('/admissions/:id', protect, authorize(...admissionStaff), admissions.admissions.remove);

/* ---------- Accommodation ---------- */
router.get('/dormitories', accommodation.dormitories.list);
router.get('/dormitories/:id', accommodation.dormitories.get);
router.post('/dormitories', protect, authorize(...dormStaff), validate(V.dormitorySchema), accommodation.dormitories.create);
router.patch('/dormitories/:id', protect, authorize(...dormStaff), validate(V.dormitoryUpdateSchema), accommodation.dormitories.update);
router.delete('/dormitories/:id', protect, authorize(...dormStaff), accommodation.dormitories.remove);

router.get('/rooms', accommodation.rooms.list);
router.get('/rooms/:id', accommodation.rooms.get);
router.post('/rooms', protect, authorize(...dormStaff), validate(V.roomSchema), accommodation.rooms.create);
router.patch('/rooms/:id', protect, authorize(...dormStaff), validate(V.roomUpdateSchema), accommodation.rooms.update);
router.delete('/rooms/:id', protect, authorize(...dormStaff), accommodation.rooms.remove);

router.get('/reservations/stats', protect, authorize(...dormStaff), accommodation.reservations.stats);
router.get('/reservations', protect, accommodation.reservations.list);
router.get('/reservations/:id', protect, accommodation.reservations.get);
router.post('/reservations', protect, authorize(STUDENT), validate(V.reservationSchema), accommodation.reservations.create);
router.patch('/reservations/:id/status', protect, authorize(...dormStaff), validate(V.reservationStatusSchema), accommodation.reservations.status);
router.post('/reservations/:id/cancel', protect, accommodation.reservations.cancel);
router.delete('/reservations/:id', protect, authorize(...adminOnly), accommodation.reservations.remove);

/* ---------- Finance ---------- */
router.get('/scholarships', finance.scholarships.list);
router.get('/scholarships/:id', finance.scholarships.get);
router.post('/scholarships', protect, authorize(...adminOnly), validate(V.scholarshipSchema), finance.scholarships.create);
router.patch('/scholarships/:id', protect, authorize(...adminOnly), validate(V.scholarshipUpdateSchema), finance.scholarships.update);
router.delete('/scholarships/:id', protect, authorize(...adminOnly), finance.scholarships.remove);

router.get('/scholarship-applications', protect, finance.scholarshipApplications.list);
router.post('/scholarship-applications', protect, authorize(STUDENT), validate(V.scholarshipAppSchema), finance.scholarshipApplications.create);
router.patch('/scholarship-applications/:id/status', protect, authorize(...financeStaff), validate(V.scholarshipAppStatusSchema), finance.scholarshipApplications.status);
router.delete('/scholarship-applications/:id', protect, authorize(...financeStaff), finance.scholarshipApplications.remove);

router.get('/payments/summary', protect, finance.payments.summary);
router.get('/payments', protect, finance.payments.list);
router.get('/payments/:id', protect, finance.payments.get);
router.post('/payments', protect, authorize(...financeStaff), validate(V.paymentSchema), finance.payments.create);
router.patch('/payments/:id/status', protect, authorize(...financeStaff), validate(V.paymentStatusSchema), finance.payments.status);
router.patch('/payments/:id', protect, authorize(...financeStaff), validate(V.paymentUpdateSchema), finance.payments.update);
router.delete('/payments/:id', protect, authorize(...financeStaff), finance.payments.remove);

router.get('/certificates/verify/:credentialId', finance.certificates.verify);
router.get('/certificates', protect, finance.certificates.list);
router.get('/certificates/:id', protect, finance.certificates.get);
router.post('/certificates', protect, authorize(ADMIN, TEACHER, ADMISSION_MANAGER), validate(V.certificateSchema), finance.certificates.create);
router.patch('/certificates/:id', protect, authorize(...adminOnly), finance.certificates.update);
router.delete('/certificates/:id', protect, authorize(...adminOnly), finance.certificates.remove);

/* ---------- Careers ---------- */
router.get('/jobs', careers.jobs.list);
router.get('/jobs/:id', careers.jobs.get);
router.post('/jobs', protect, authorize(...adminOnly), validate(V.jobSchema), careers.jobs.create);
router.patch('/jobs/:id', protect, authorize(...adminOnly), validate(V.jobUpdateSchema), careers.jobs.update);
router.delete('/jobs/:id', protect, authorize(...adminOnly), careers.jobs.remove);

router.get('/job-applications', protect, careers.jobApplications.list);
router.post('/job-applications', protect, authorize(STUDENT), validate(V.jobAppSchema), careers.jobApplications.create);
router.patch('/job-applications/:id/status', protect, authorize(...financeStaff), validate(V.jobAppStatusSchema), careers.jobApplications.status);
router.delete('/job-applications/:id', protect, careers.jobApplications.remove);

router.get('/careers/graduates', careers.graduates);
router.get('/careers/resume', protect, authorize(STUDENT), careers.getResume);
router.put('/careers/resume', protect, authorize(STUDENT), validate(V.resumeSchema), careers.saveResume);
router.get('/careers/certificates', protect, authorize(STUDENT), careers.myCertificates);

/* ---------- Communication ---------- */
router.get('/notifications/unread', protect, communication.notifications.unreadCount);
router.get('/notifications', protect, communication.notifications.list);
router.patch('/notifications/read-all', protect, communication.notifications.markAllRead);
router.patch('/notifications/:id/read', protect, communication.notifications.markRead);
router.delete('/notifications/:id', protect, communication.notifications.remove);

router.get('/messages/contacts', protect, communication.messages.contacts);
router.get('/messages', protect, communication.messages.list);
router.post('/messages', protect, validate(V.messageSchema), communication.messages.send);
router.patch('/messages/:id/read', protect, communication.messages.markRead);
router.delete('/messages/:id', protect, communication.messages.remove);

/* ---------- Attendance ---------- */
router.get('/attendance/summary', protect, attendance.attendance.summary);
router.get('/attendance', protect, attendance.attendance.list);
router.post('/attendance', protect, authorize(...teachingStaff), validate(V.attendanceSchema), attendance.attendance.create);

/* ---------- Dashboards ---------- */
router.get('/dashboard', protect, dashboard.roleStats);
router.get('/admin/stats', protect, authorize(...adminOnly), dashboard.adminStats);
router.get('/teacher/stats', protect, authorize(...teachingStaff), dashboard.teacherStats);
router.get('/student/stats', protect, authorize(STUDENT), dashboard.studentStats);

export default router;
