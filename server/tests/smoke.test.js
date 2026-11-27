import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';

// Configure the test database before importing the app (config reads env once).
// The temporary MongoDB is started only by this test process; runtime code
// never starts one and never falls back to localhost.
process.env.NODE_ENV = 'test';
delete process.env.USE_IN_MEMORY_DB;
process.env.MONGOMS_START_TIMEOUT = process.env.MONGOMS_START_TIMEOUT || '120000';
process.env.JWT_SECRET = 'aurelia-smoke-test-secret-not-for-production';

const { MongoMemoryServer } = await import('mongodb-memory-server');
const memoryServer = await MongoMemoryServer.create();
process.env.MONGODB_URI = memoryServer.getUri('aurelia_smoke');

const { default: request } = await import('supertest');
const { default: app } = await import('../src/app.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { uploadDir } = await import('../src/controllers/uploadController.js');
const User = (await import('../src/models/User.js')).default;
const Student = (await import('../src/models/Student.js')).default;
const Teacher = (await import('../src/models/Teacher.js')).default;
const Room = (await import('../src/models/Room.js')).default;

const PASSWORD = 'TestPass123!';
const api = (url) => `/api/v1${url}`;
const auth = (token) => (token ? { Authorization: `Bearer ${token}` } : {});
const assertError = (response, status) => {
  assert.equal(response.status, status, JSON.stringify(response.body));
  assert.equal(typeof response.body.error, 'string');
  assert.ok(response.body.error.length > 0);
};

let adminToken;
let teacherToken;
let dormToken;
let studentToken;
let student2Token;
let studentProfile;
let universityId;
let programId;
let dormitoryId;
let roomId;
let courseId;

async function loginAs(email, password = PASSWORD) {
  const response = await request(app)
    .post(api('/auth/login'))
    .send({ email, password })
    .expect(200);
  return response.body.data.token;
}

before(async () => {
  await connectDB();

  const admin = await User.create({ name: 'Smoke Admin', email: 'admin@smoke.test', password: PASSWORD, role: 'admin' });
  const dormManager = await User.create({ name: 'Dorm Manager', email: 'dorm@smoke.test', password: PASSWORD, role: 'dormitory_manager' });
  const teacherUser = await User.create({ name: 'Smoke Teacher', email: 'teacher@smoke.test', password: PASSWORD, role: 'teacher' });
  const studentUser = await User.create({ name: 'Smoke Student', email: 'student@smoke.test', password: PASSWORD, role: 'student' });
  const student2User = await User.create({ name: 'Second Student', email: 'student2@smoke.test', password: PASSWORD, role: 'student' });

  studentProfile = await Student.create({ user: studentUser._id, studentId: 'SMK-001', status: 'active' });
  await Student.create({ user: student2User._id, studentId: 'SMK-002', status: 'active' });
  const teacher = await Teacher.create({ user: teacherUser._id, department: 'Testing' });

  adminToken = await loginAs(admin.email);
  dormToken = await loginAs(dormManager.email);
  teacherToken = await loginAs(teacherUser.email);
  studentToken = await loginAs(studentUser.email);
  student2Token = await loginAs(student2User.email);

  const university = await request(app)
    .post(api('/universities'))
    .set(auth(adminToken))
    .send({ name: 'Aurelia Test University', slug: 'aurelia-test-university', country: 'Uzbekistan', city: 'Tashkent' })
    .expect(201);
  universityId = university.body.data._id;

  const program = await request(app)
    .post(api('/programs'))
    .set(auth(adminToken))
    .send({ university: universityId, name: 'International Relations', degree: 'bachelor', tuitionPerYear: 5000 })
    .expect(201);
  programId = program.body.data._id;

  const dormitory = await request(app)
    .post(api('/dormitories'))
    .set(auth(adminToken))
    .send({ name: 'Smoke Dormitory', university: universityId, manager: String(dormManager._id) })
    .expect(201);
  dormitoryId = dormitory.body.data._id;

  const room = await request(app)
    .post(api('/rooms'))
    .set(auth(adminToken))
    .send({ dormitory: dormitoryId, roomNumber: 'SM-101', type: 'single', capacity: 1, pricePerMonth: 100 })
    .expect(201);
  roomId = room.body.data._id;

  const course = await request(app)
    .post(api('/courses'))
    .set(auth(teacherToken))
    .send({ title: 'Smoke Test Course', slug: 'smoke-test-course', category: 'Testing', teacher: String(teacher._id), price: 0, durationHours: 1 })
    .expect(201);
  courseId = course.body.data._id;
});

after(async () => {
  await disconnectDB();
  await memoryServer.stop();
});

test('health check, /api alias and JSON error contract', async () => {
  const health = await request(app).get(api('/health')).expect(200);
  assert.equal(health.body.status, 'ok');

  const alias = await request(app).get('/api/health').expect(200);
  assert.equal(alias.body.status, 'ok');

  const missing = await request(app).get(api('/does-not-exist')).expect(404);
  assertError(missing, 404);
});

test('registration, login, profile and password change', async () => {
  const email = `learner-${Date.now()}@example.test`;
  const registered = await request(app)
    .post(api('/auth/register'))
    .send({ name: 'New Learner', email, password: PASSWORD, role: 'admin' })
    .expect(201);
  assert.equal(registered.body.data.user.role, 'student', 'public registration must never create staff');
  assert.ok(registered.body.data.token);

  const duplicate = await request(app)
    .post(api('/auth/register'))
    .send({ name: 'New Learner', email, password: PASSWORD })
    .expect(409);
  assertError(duplicate, 409);

  const loggedIn = await request(app)
    .post(api('/auth/login'))
    .send({ email, password: PASSWORD })
    .expect(200);
  const token = loggedIn.body.data.token;

  const me = await request(app).get(api('/auth/me')).set(auth(token)).expect(200);
  assert.equal(me.body.data.email, email);

  const wrongPassword = await request(app)
    .post(api('/auth/change-password'))
    .set(auth(token))
    .send({ currentPassword: 'WrongPass123!', newPassword: 'NewPass123!' })
    .expect(400);
  assertError(wrongPassword, 400);

  await request(app)
    .post(api('/auth/change-password'))
    .set(auth(token))
    .send({ currentPassword: PASSWORD, newPassword: 'NewPass123!' })
    .expect(200);

  const oldLogin = await request(app).post(api('/auth/login')).send({ email, password: PASSWORD }).expect(401);
  assertError(oldLogin, 401);
  const newLogin = await request(app).post(api('/auth/login')).send({ email, password: 'NewPass123!' }).expect(200);

  const profile = await request(app)
    .patch(api('/profile'))
    .set(auth(newLogin.body.data.token))
    .send({ nationality: 'Uzbekistan', locale: 'en' })
    .expect(200);
  assert.equal(profile.body.success, true);
});

test('protected routes enforce server-side RBAC', async () => {
  const denied = await request(app).get(api('/users')).set(auth(studentToken)).expect(403);
  assertError(denied, 403);

  const allowed = await request(app).get(api('/users')).set(auth(adminToken)).expect(200);
  assert.ok(Array.isArray(allowed.body.data));

  const createDenied = await request(app)
    .post(api('/universities'))
    .set(auth(studentToken))
    .send({ name: 'Denied University', slug: 'denied-university', country: 'Uzbekistan', city: 'Bukhara' })
    .expect(403);
  assertError(createDenied, 403);

  const missingToken = await request(app).get(api('/dashboard')).expect(401);
  assertError(missingToken, 401);
});

test('university CRUD with search, filtering, sorting and pagination', async () => {
  const slug = `searchable-${Date.now()}`;
  const created = await request(app)
    .post(api('/universities'))
    .set(auth(adminToken))
    .send({ name: 'Searchable Institute', slug, country: 'Uzbekistan', city: 'Samarkand' })
    .expect(201);
  const id = created.body.data._id;

  const listed = await request(app)
    .get(api('/universities?q=Searchable&country=Uzbekistan&sort=-createdAt&page=1&limit=1'))
    .expect(200);
  assert.equal(listed.body.data.length, 1);
  assert.equal(listed.body.meta.page, 1);
  assert.equal(listed.body.meta.limit, 1);
  assert.ok(listed.body.meta.total >= 1);

  await request(app)
    .patch(api(`/universities/${id}`))
    .set(auth(adminToken))
    .send({ name: 'Renamed Institute' })
    .expect(200);

  const detail = await request(app).get(api(`/universities/${id}`)).expect(200);
  assert.equal(detail.body.data.name, 'Renamed Institute');

  await request(app).delete(api(`/universities/${id}`)).set(auth(adminToken)).expect(204);
  await request(app).get(api(`/universities/${id}`)).expect(404);
});

test('uploads enforce file type, 6 MB limit and return /uploads URLs', async () => {
  const noFile = await request(app).post(api('/uploads')).set(auth(studentToken)).expect(400);
  assertError(noFile, 400);

  const wrongType = await request(app)
    .post(api('/uploads'))
    .set(auth(studentToken))
    .attach('file', Buffer.from('plain text'), { filename: 'note.txt', contentType: 'text/plain' })
    .expect(400);
  assertError(wrongType, 400);

  const oversized = await request(app)
    .post(api('/uploads'))
    .set(auth(studentToken))
    .attach('file', Buffer.alloc(6 * 1024 * 1024 + 1), { filename: 'large.pdf', contentType: 'application/pdf' })
    .expect(413);
  assertError(oversized, 413);

  const uploaded = await request(app)
    .post(api('/uploads'))
    .set(auth(studentToken))
    .attach('file', Buffer.from('%PDF-1.4 smoke test'), { filename: 'passport.pdf', contentType: 'application/pdf' })
    .expect(201);
  assert.match(uploaded.body.data.url, /^\/uploads\/.+\.pdf$/);

  const served = await request(app).get(uploaded.body.data.url).expect(200);
  assert.ok(served.body.length > 0 || served.text);

  const filename = uploaded.body.data.url.split('/').pop();
  fs.rmSync(path.join(uploadDir, filename), { force: true });
});

test('role dashboards and statistics endpoints', async () => {
  const studentDash = await request(app).get(api('/dashboard')).set(auth(studentToken)).expect(200);
  assert.equal(typeof studentDash.body.stats.enrollments, 'number');

  const studentStats = await request(app).get(api('/student/stats')).set(auth(studentToken)).expect(200);
  assert.ok(studentStats.body.stats);

  const teacherStats = await request(app).get(api('/teacher/stats')).set(auth(teacherToken)).expect(200);
  assert.ok(teacherStats.body.stats.courses >= 1);

  const adminStats = await request(app).get(api('/admin/stats')).set(auth(adminToken)).expect(200);
  assert.ok(adminStats.body.stats.students >= 2);
  assert.equal(typeof adminStats.body.stats.simulatedPaymentTotal, 'number');

  const adminDash = await request(app).get(api('/dashboard')).set(auth(adminToken)).expect(200);
  assert.ok(adminDash.body.stats.students >= 2);

  const denied = await request(app).get(api('/admin/stats')).set(auth(studentToken)).expect(403);
  assertError(denied, 403);
});

test('learning: enrolment, course review and my enrollments', async () => {
  await request(app).post(api(`/courses/${courseId}/enroll`)).set(auth(studentToken)).expect(201);

  const mine = await request(app).get(api('/enrollments/mine')).set(auth(studentToken)).expect(200);
  assert.ok(mine.body.data.length >= 1);

  const review = await request(app)
    .post(api('/reviews'))
    .set(auth(studentToken))
    .send({ course: courseId, rating: 5, comment: 'Excellent course' })
    .expect(201);
  assert.equal(String(review.body.data.course), String(courseId));
});

test('admissions, scholarships and careers workflows', async () => {
  const application = await request(app)
    .post(api('/admissions'))
    .set(auth(studentToken))
    .send({ university: universityId, program: programId, intake: 'September 2026', personalStatement: 'I want to study internationally.' })
    .expect(201);
  const applicationId = application.body.data._id;

  const staffList = await request(app).get(api('/admissions')).set(auth(adminToken)).expect(200);
  assert.ok(staffList.body.data.some((item) => String(item._id) === String(applicationId)));

  await request(app)
    .patch(api(`/admissions/${applicationId}/status`))
    .set(auth(adminToken))
    .send({ status: 'approved', reviewNote: 'Meeting criteria' })
    .expect(200);

  const mine = await request(app).get(api('/admissions/mine')).set(auth(studentToken)).expect(200);
  assert.equal(mine.body.data[0].status, 'approved');

  const scholarship = await request(app)
    .post(api('/scholarships'))
    .set(auth(adminToken))
    .send({ title: 'Smoke Excellence Scholarship', provider: 'Aurelia', amount: 1000, currency: 'USD', seats: 5 })
    .expect(201);
  const scholarshipId = scholarship.body.data._id;

  const scholarshipApp = await request(app)
    .post(api('/scholarship-applications'))
    .set(auth(studentToken))
    .send({ scholarship: scholarshipId, statement: 'I would value this support.' })
    .expect(201);

  await request(app)
    .patch(api(`/scholarship-applications/${scholarshipApp.body.data._id}/status`))
    .set(auth(adminToken))
    .send({ status: 'awarded' })
    .expect(200);

  await request(app)
    .put(api('/careers/resume'))
    .set(auth(studentToken))
    .send({ summary: 'International relations student', skills: ['Research', 'English'] })
    .expect(200);

  const job = await request(app)
    .post(api('/jobs'))
    .set(auth(adminToken))
    .send({ title: 'Smoke Junior Analyst', company: 'Aurelia Partner', type: 'internship' })
    .expect(201);

  await request(app)
    .post(api('/job-applications'))
    .set(auth(studentToken))
    .send({ job: job.body.data._id, coverLetter: 'I am interested in this role.' })
    .expect(201);
});

test('simulated payments are explicitly labelled and use SIM- references', async () => {
  const created = await request(app)
    .post(api('/payments'))
    .set(auth(adminToken))
    .send({ student: String(studentProfile._id), amount: 250, method: 'simulated_card', description: 'Simulated test invoice' })
    .expect(201);
  assert.equal(created.body.data.simulated, true);
  assert.match(created.body.data.reference, /^SIM-/);

  const mine = await request(app).get(api('/payments')).set(auth(studentToken)).expect(200);
  assert.ok(mine.body.data.some((item) => String(item._id) === String(created.body.data._id)));
});

test('room reservations: capacity, duplicate guard, approval and cancellation', async () => {
  const checkIn = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const first = await request(app)
    .post(api('/reservations'))
    .set(auth(studentToken))
    .send({ room: roomId, checkIn, durationMonths: 1 })
    .expect(201);
  assert.equal(first.body.data.simulatedPayment, true);
  const reservationId = first.body.data._id;

  const secondStudent = await request(app)
    .post(api('/reservations'))
    .set(auth(student2Token))
    .send({ room: roomId, checkIn, durationMonths: 1 })
    .expect(409);
  assertError(secondStudent, 409);

  const duplicate = await request(app)
    .post(api('/reservations'))
    .set(auth(studentToken))
    .send({ room: roomId, checkIn, durationMonths: 1 })
    .expect(409);
  assertError(duplicate, 409);

  const approved = await request(app)
    .patch(api(`/reservations/${reservationId}/status`))
    .set(auth(dormToken))
    .send({ status: 'approved', reviewNote: 'Verified' })
    .expect(200);
  assert.equal(approved.body.data.status, 'approved');

  const room = await Room.findById(roomId);
  assert.equal(room.occupied, 1, 'approval must increment occupied atomically');

  const invoice = await request(app).get(api('/payments')).set(auth(studentToken)).expect(200);
  const simulatedInvoice = invoice.body.data.find((item) => String(item.relatedReservation?._id || item.relatedReservation) === String(reservationId));
  assert.ok(simulatedInvoice, 'approval must create a simulated accommodation invoice');
  assert.equal(simulatedInvoice.simulated, true);
  assert.match(simulatedInvoice.reference, /^SIM-/);

  const stillFull = await request(app)
    .post(api('/reservations'))
    .set(auth(student2Token))
    .send({ room: roomId, checkIn, durationMonths: 1 })
    .expect(409);
  assertError(stillFull, 409);

  const cancelled = await request(app)
    .post(api(`/reservations/${reservationId}/cancel`))
    .set(auth(studentToken))
    .expect(200);
  assert.equal(cancelled.body.data.status, 'cancelled');

  const released = await Room.findById(roomId);
  assert.equal(released.occupied, 0, 'cancellation must restore capacity');

  const rebooked = await request(app)
    .post(api('/reservations'))
    .set(auth(student2Token))
    .send({ room: roomId, checkIn, durationMonths: 1 })
    .expect(201);
  assert.ok(rebooked.body.data._id);

  const stats = await request(app).get(api('/reservations/stats')).set(auth(dormToken)).expect(200);
  assert.equal(typeof stats.body.data.availableRooms, 'number');
  assert.ok(stats.body.data.capacity >= 1);
});
