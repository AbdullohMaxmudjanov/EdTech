import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import * as M from '../models/index.js';

const password = process.env.SEED_DEMO_PASSWORD || 'Aurelia2026!';
const img = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const IMAGE = {
  campus: img('photo-1541339907198-e08756dedf3f'),
  library: img('photo-1498243691581-b145c3f54a5a'),
  students: img('photo-1523240795612-9a054b0db644'),
  lecture: img('photo-1517486808906-6ca8b3f04846'),
  dorm: img('photo-1555854877-bab0e564b8d5'),
  sports: img('photo-1534438327276-14e5300c3a48'),
  career: img('photo-1521737711867-e3b97375f902'),
  science: img('photo-1532094349884-543bc11b234d'),
  code: img('photo-1498050108023-c5249f4df085'),
  business: img('photo-1454165804606-c3d57bc86b40'),
  art: img('photo-1513364776144-60967b0f800f'),
};

const reset = process.env.SEED_RESET === 'true';

async function main() {
  await connectDB();
  const db = mongoose.connection.db;
  if (reset) {
    for (const collection of await db.collections()) await collection.deleteMany({});
    console.log('[seed] Existing data cleared');
  }
  if (await M.User.countDocuments()) {
    console.log('[seed] Database already contains data. Set SEED_RESET=true to rebuild it.');
    await disconnectDB();
    return;
  }

  /* Users */
  const users = {};
  const defs = [
    ['admin', 'Amelia Hart', 'admin@aurelia.edu', 'admin'],
    ['student', 'Dilshod Karimov', 'student@aurelia.edu', 'student'],
    ['student2', 'Madina Yusupova', 'student2@aurelia.edu', 'student'],
    ['student3', 'Wei Chen', 'student3@aurelia.edu', 'student'],
    ['teacher', 'Dr. Robert Morgan', 'teacher@aurelia.edu', 'teacher'],
    ['teacher2', 'Prof.Sarah Reynolds', 'teacher2@aurelia.edu', 'teacher'],
    ['teacher3', 'Dr. Aziz Rahmatov', 'teacher3@aurelia.edu', 'teacher'],
    ['dorm', 'Dormitory Manager', 'dorm@aurelia.edu', 'dormitory_manager'],
    ['admission', 'Admission Manager', 'admission@aurelia.edu', 'admission_manager'],
  ];
  for (const [key, name, email, role] of defs) {
    users[key] = await M.User.create({ name, email, password, role, locale: 'en' });
  }
  console.log('[seed] Users created');

  /* Universities & campuses */
  const uni1 = await M.University.create({
    name: 'Aurelia International University', slug: 'aurelia-international', shortName: 'AIU',
    country: 'United Kingdom', city: 'London', address: '12 Regent Street, London SW1Y 4PX',
    description: 'A leading international university connecting students from more than 90 countries through research-led teaching, global partnerships and an inclusive campus community.',
    website: 'https://example.org/au', logo: '', coverImage: IMAGE.campus, founded: 1908,
    ranking: 41, accreditation: 'UK Quality Assurance Agency', facilities: ['Library', 'Sports centre', 'Health clinic', 'Innovation lab', 'Cafeteria'], languages: ['English'],
  });
  const uni2 = await M.University.create({
    name: 'Tashkent Global University', slug: 'tashkent-global', shortName: 'TGU',
    country: 'Uzbekistan', city: 'Tashkent', address: '42 University Boulevard, Tashkent',
    description: 'A modern regional university offering internationally recognised degrees, industry-connected programmes and affordable student accommodation.',
    website: 'https://example.org/tgu', coverImage: IMAGE.students, founded: 1994,
    ranking: 118, accreditation: 'Uzbek Ministry of Higher Education', facilities: ['Library', 'Dormitories', 'Sports complex', 'Medical centre'], languages: ['English', 'Uzbek', 'Russian'],
  });
  const uni3 = await M.University.create({
    name: 'Nordic Institute of Technology', slug: 'nordic-tech', shortName: 'NIT',
    country: 'Germany', city: 'Berlin', address: '8 Wissenschaftsplatz, Berlin',
    description: 'A technology-focused institution pairing rigorous engineering education with applied research and direct industry placement pathways.',
    coverImage: IMAGE.science, founded: 1972, ranking: 76,
    accreditation: 'German Accreditation Council', facilities: ['Research labs', 'Library', 'Co-working spaces'], languages: ['English', 'German'],
  });
  const campuses = await M.Campus.insertMany([
    { university: uni1._id, name: 'Central Campus', city: 'London', address: '12 Regent Street', image: IMAGE.campus, facilities: ['Library', 'Sports hall', 'Clinic'], capacity: 8000 },
    { university: uni1._id, name: 'Riverside Campus', city: 'London', address: ' Thames Embankment', image: IMAGE.library, facilities: ['Study rooms', 'Cafeteria'], capacity: 3500 },
    { university: uni2._id, name: 'Main Campus', city: 'Tashkent', address: '42 University Boulevard', image: IMAGE.students, facilities: ['Dormitories', 'Sports complex'], capacity: 6000 },
    { university: uni3._id, name: 'Innovation Campus', city: 'Berlin', address: '8 Wissenschaftsplatz', image: IMAGE.science, facilities: ['Labs', 'Library'], capacity: 4000 },
  ]);
  console.log('[seed] Universities and campuses created');

  /* Programs */
  const programs = await M.Program.insertMany([
    { university: uni1._id, campus: campuses[0]._id, name: 'Computer Science BSc', degree: 'bachelor', field: 'Computer Science', durationYears: 3, tuitionPerYear: 12500, description: 'A rigorous programme in algorithms, software engineering, data and AI with a professional placement year.', curriculum: ['Algorithms', 'Data structures', 'Machine learning', 'Software engineering'], intakeMonths: ['September', 'January'], seats: 120 },
    { university: uni1._id, campus: campuses[1]._id, name: 'Business Administration BSc', degree: 'bachelor', field: 'Business', durationYears: 3, tuitionPerYear: 11500, description: 'A global business programme combining finance, marketing and strategic management.', intakeMonths: ['September'], seats: 90 },
    { university: uni1._id, campus: campuses[0]._id, name: 'Applied Data Science MSc', degree: 'master', field: 'Data Science', durationYears: 2, tuitionPerYear: 14900, description: 'Advanced statistics, machine learning and applied analytics for real-world decision making.', intakeMonths: ['September', 'February'], seats: 60 },
    { university: uni2._id, campus: campuses[2]._id, name: 'International Relations BA', degree: 'bachelor', field: 'Social Sciences', durationYears: 4, tuitionPerYear: 3200, language: 'English', description: 'Diplomacy, global governance and cross-cultural communication in a multilingual environment.', intakeMonths: ['September'], seats: 80 },
    { university: uni2._id, campus: campuses[2]._id, name: 'Computer Engineering BSc', degree: 'bachelor', field: 'Engineering', durationYears: 4, tuitionPerYear: 3600, description: 'Hardware, networks and software foundations for the next generation of engineers.', intakeMonths: ['September'], seats: 100 },
    { university: uni3._id, campus: campuses[3]._id, name: 'Artificial Intelligence MSc', degree: 'master', field: 'Computer Science', durationYears: 2, tuitionPerYear: 9800, description: 'Deep learning, robotics and responsible AI, taught in partnership with industry labs.', intakeMonths: ['October'], seats: 45 },
  ]);

  /* Teachers, students */
  const teachers = await M.Teacher.insertMany([
    { user: users.teacher._id, employeeId: 'T-1001', university: uni1._id, department: 'Computer Science', title: 'professor', bio: 'Professor Morgan researches machine learning and has taught international cohorts for 18 years.', specializations: ['Machine Learning', 'Distributed Systems'], rating: 4.9 },
    { user: users.teacher2._id, employeeId: 'T-1002', university: uni1._id, department: 'Business', title: 'associate_professor', bio: 'Sarah Reynolds specialises in international marketing and entrepreneurship.', specializations: ['Marketing', 'Strategy'], rating: 4.8 },
    { user: users.teacher3._id, employeeId: 'T-1003', university: uni2._id, department: 'Engineering', title: 'lecturer', bio: 'Dr. Rahmatov teaches programming and computer networks.', specializations: ['Networks', 'Programming'], rating: 4.7 },
  ]);
  const students = await M.Student.insertMany([
    { user: users.student._id, studentId: 'AU-01001', university: uni1._id, campus: campuses[0]._id, program: programs[0]._id, nationality: 'Uzbekistan', enrollmentYear: 2024, status: 'active', gpa: 3.7, skills: ['JavaScript', 'Python', 'SQL'], bio: 'Computer science student interested in machine learning and product design.' },
    { user: users.student2._id, studentId: 'AU-01002', university: uni1._id, campus: campuses[1]._id, program: programs[1]._id, nationality: 'Uzbekistan', enrollmentYear: 2025, status: 'active', gpa: 3.4, skills: ['Marketing', 'Analytics'] },
    { user: users.student3._id, studentId: 'AU-01003', university: uni2._id, campus: campuses[2]._id, program: programs[4]._id, nationality: 'China', enrollmentYear: 2023, status: 'active', gpa: 3.9, skills: ['C++', 'Networking'] },
  ]);
  console.log('[seed] Teachers and students created');

  /* Courses */
  const courses = await M.Course.insertMany([
    { title: 'Introduction to Machine Learning', slug: 'introduction-to-machine-learning', subtitle: 'Build a strong foundation in modern ML', description: 'Learn the core ideas behind machine learning: supervised and unsupervised learning, model evaluation and practical Python workflows.', category: 'Computer Science', level: 'beginner', teacher: teachers[0]._id, university: uni1._id, thumbnail: IMAGE.code, price: 0, durationHours: 24, tags: ['AI', 'Python', 'Data'], outcomes: ['Understand core ML algorithms', 'Build and evaluate models', 'Use Python tooling'], rating: 4.9, reviewCount: 128, enrolledCount: 342 },
    { title: 'Full-Stack Web Development', slug: 'full-stack-web-development', subtitle: 'From interface to database', description: 'A project-based course covering React, Node.js, REST APIs and MongoDB deployment.', category: 'Computer Science', level: 'intermediate', teacher: teachers[2]._id, university: uni2._id, thumbnail: IMAGE.code, price: 79, durationHours: 42, tags: ['React', 'Node.js', 'MongoDB'], outcomes: ['Build responsive interfaces', 'Design REST APIs', 'Deploy a full-stack app'], rating: 4.8, reviewCount: 94, enrolledCount: 215 },
    { title: 'Global Marketing Strategy', slug: 'global-marketing-strategy', subtitle: 'Grow brands across borders', description: 'Explore segmentation, positioning, digital channels and brand strategy in international markets.', category: 'Business', level: 'intermediate', teacher: teachers[1]._id, university: uni1._id, thumbnail: IMAGE.business, price: 49, durationHours: 18, tags: ['Marketing', 'Strategy'], rating: 4.7, reviewCount: 61, enrolledCount: 178 },
    { title: 'English for Academic Purposes', slug: 'english-for-academic-purposes', subtitle: 'Excel in international study', description: 'Academic writing, research reading and presentation skills for university students.', category: 'Languages', level: 'beginner', teacher: teachers[1]._id, university: uni1._id, thumbnail: IMAGE.lecture, price: 0, durationHours: 16, tags: ['English', 'Academic'], rating: 4.6, reviewCount: 45, enrolledCount: 420 },
    { title: 'Data Analytics with Python', slug: 'data-analytics-with-python', subtitle: 'Turn data into decisions', description: 'Pandas, visualisation and statistical thinking for business and research.', category: 'Data Science', level: 'beginner', teacher: teachers[0]._id, university: uni1._id, thumbnail: IMAGE.science, price: 39, durationHours: 20, tags: ['Python', 'Analytics'], rating: 4.8, reviewCount: 73, enrolledCount: 264 },
    { title: 'Creative Design Thinking', slug: 'creative-design-thinking', subtitle: 'Ideate, prototype, present', description: 'A practical design thinking process for products, services and social innovation.', category: 'Design', level: 'beginner', teacher: teachers[2]._id, university: uni2._id, thumbnail: IMAGE.art, price: 29, durationHours: 12, tags: ['Design', 'Innovation'], rating: 4.5, reviewCount: 32, enrolledCount: 121 },
  ]);
  const lessons = await M.Lesson.insertMany(courses.flatMap((c, ci) => [0, 1, 2].map((i) => ({
    course: c._id,
    title: ['Foundations and orientation', 'Core concepts in practice', 'Project and assessment'][i],
    description: `Lesson ${i + 1} of ${c.title}`,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    durationMinutes: 25 + i * 10,
    order: i,
    isPreview: i === 0,
  }))));
  await M.Assignment.insertMany(courses.slice(0, 4).map((c) => ({
    course: c._id, title: `Practical assignment — ${c.title}`,
    description: 'Apply the concepts from the lessons and submit a short report.',
    dueDate: new Date(Date.now() + 14 * 86400000), maxScore: 100,
  })));
  const quiz = await M.Quiz.create({
    course: courses[0]._id, title: 'Machine Learning foundations quiz',
    description: 'Ten quick questions on the core concepts.',
    questions: [
      { prompt: 'Which task uses labelled training data?', options: ['Supervised learning', 'Unsupervised learning', 'Clustering', 'Dimensionality reduction'], correctIndex: 0, points: 1 },
      { prompt: 'What is used to measure model performance on unseen data?', options: ['Training set', 'Test set', 'Raw data', 'Source code'], correctIndex: 1, points: 1 },
      { prompt: 'Which library is commonly used for machine learning in Python?', options: ['scikit-learn', 'Bootstrap', 'Django', 'Sass'], correctIndex: 0, points: 1 },
    ],
    passPercent: 60, timeLimitMinutes: 15,
  });
  await M.Enrollment.insertMany([
    { student: students[0]._id, course: courses[0]._id, status: 'active', progress: 66, completedLessons: [lessons[0]._id, lessons[1]._id], lastAccessed: new Date() },
    { student: students[0]._id, course: courses[4]._id, status: 'active', progress: 33, completedLessons: [lessons[12]._id] },
    { student: students[0]._id, course: courses[3]._id, status: 'completed', progress: 100, completedAt: new Date() },
    { student: students[1]._id, course: courses[2]._id, status: 'active', progress: 45 },
    { student: students[2]._id, course: courses[1]._id, status: 'active', progress: 80 },
  ]);
  await M.Review.insertMany([
    { course: courses[0]._id, student: students[0]._id, rating: 5, comment: 'Clear explanations and practical examples. Excellent starting point.' },
    { course: courses[4]._id, student: students[2]._id, rating: 4, comment: 'Very useful for research work.' },
  ]);
  await M.Certificate.create({
    student: students[0]._id, course: courses[3]._id,
    title: 'Certificate of Completion — English for Academic Purposes',
    type: 'course', credentialId: 'AUR-C-DEMO-0001',
  });
  for (let i = 0; i < 15; i++) {
    await M.Attendance.create({
      student: students[0]._id, course: courses[0]._id,
      date: new Date(Date.now() - (15 - i) * 7 * 86400000),
      status: i % 7 === 0 ? 'late' : i % 11 === 0 ? 'absent' : 'present',
      recordedBy: users.teacher._id,
    });
  }
  console.log('[seed] Courses, lessons and learning records created');

  /* Accommodation */
  const dorms = await M.Dormitory.insertMany([
    { name: 'Regent Hall', university: uni1._id, campus: campuses[0]._id, address: '18 Regent Street, London', description: 'A modern residence in the heart of the city with secure access, communal kitchens and study areas.', images: [IMAGE.dorm, IMAGE.library], facilities: ['Wi-Fi', 'Laundry', 'Kitchen', 'Study rooms', '24/7 security'], rules: ['No smoking inside the building', 'Quiet hours after 23:00', 'Guests must be registered at reception'], manager: users.dorm._id, contactPhone: '+44 20 7946 0101' },
    { name: 'Riverside Residence', university: uni1._id, campus: campuses[1]._id, address: '5 Thames Walk, London', description: 'Calm riverside living with single and shared rooms, five minutes from the library.', images: [IMAGE.dorm], facilities: ['Wi-Fi', 'Laundry', 'Study rooms', 'Bike storage'], rules: ['Quiet hours after 22:30', 'Keep shared areas clean'], manager: users.dorm._id },
    { name: 'Tashkent Student House', university: uni2._id, campus: campuses[2]._id, address: '42 University Boulevard, Tashkent', description: 'Affordable on-campus housing with a friendly international community.', images: [IMAGE.students], facilities: ['Wi-Fi', 'Kitchen', 'Laundry', 'Sports access'], rules: ['No smoking', 'Respect roommates'], manager: users.dorm._id, contactPhone: '+998 71 200 00 00' },
  ]);
  const roomDefs = [];
  for (const dorm of dorms) {
    const types = [['single', 1, 420], ['double', 2, 260], ['triple', 3, 190], ['quad', 4, 150]];
    for (let floor = 1; floor <= 3; floor++) {
      types.forEach(([type, capacity, price], ti) => {
        roomDefs.push({
          dormitory: dorm._id, roomNumber: `${floor}0${ti + 1}`, floor, type, capacity,
          pricePerMonth: price, currency: 'USD',
          description: `Bright ${type} room with desk, wardrobe and high-speed Wi-Fi.`,
          facilities: ['Wi-Fi', 'Desk', 'Wardrobe', ...(floor > 1 ? ['Balcony'] : [])],
          images: [IMAGE.dorm],
        });
      });
    }
  }
  const rooms = await M.Room.insertMany(roomDefs);
  await M.RoomReservation.insertMany([
    { student: students[0]._id, room: rooms[0]._id, dormitory: dorms[0]._id, checkIn: new Date(Date.now() + 30 * 86400000), durationMonths: 9, status: 'approved', paymentStatus: 'pending', simulatedPayment: true, totalAmount: 420 * 9, currency: 'USD' },
    { student: students[1]._id, room: rooms[4]._id, dormitory: dorms[0]._id, checkIn: new Date(Date.now() + 20 * 86400000), durationMonths: 6, status: 'pending', paymentStatus: 'pending', simulatedPayment: true, totalAmount: 260 * 6, currency: 'USD' },
    { student: students[2]._id, room: rooms[8]._id, dormitory: dorms[1]._id, checkIn: new Date(Date.now() + 10 * 86400000), durationMonths: 12, status: 'approved', paymentStatus: 'paid', simulatedPayment: true, totalAmount: 190 * 12, currency: 'USD' },
  ]);
  await M.Room.updateOne({ _id: rooms[0]._id }, { occupied: 1 });
  await M.Room.updateOne({ _id: rooms[8]._id }, { occupied: 1 });
  await M.Payment.insertMany([
    { student: students[0]._id, type: 'accommodation', reference: 'SIM-DEMO0001', amount: 3780, status: 'pending', method: 'simulated_bank_transfer', simulated: true, description: 'Simulated accommodation invoice — no real payment was made', relatedReservation: (await M.RoomReservation.findOne({ student: students[0]._id }))._id },
    { student: students[0]._id, type: 'tuition', reference: 'SIM-DEMO0002', amount: 12500, status: 'paid', method: 'simulated_bank_transfer', simulated: true, paidAt: new Date(), description: 'Simulated tuition payment — no real transaction occurred', dueDate: new Date(Date.now() + 60 * 86400000) },
    { student: students[1]._id, type: 'tuition', reference: 'SIM-DEMO0003', amount: 11500, status: 'pending', method: 'simulated_card', simulated: true, description: 'Simulated tuition invoice — no real transaction occurred' },
  ]);
  console.log('[seed] Dormitories, rooms and reservations created');

  /* Admissions, scholarships, careers */
  await M.AdmissionApplication.insertMany([
    { applicant: users.student._id, student: students[0]._id, university: uni1._id, program: programs[0]._id, intake: 'September 2026', status: 'approved', personalStatement: 'I want to study machine learning and contribute to research in my home country.', documents: [{ type: 'Passport', name: 'passport.pdf', url: '#' }], reviewedBy: users.admission._id, reviewedAt: new Date() },
    { applicant: users.student2._id, student: students[1]._id, university: uni1._id, program: programs[2]._id, intake: 'February 2027', status: 'under_review', personalStatement: 'My background in analytics motivates me to apply for this master programme.' },
    { applicant: users.student3._id, student: students[2]._id, university: uni3._id, program: programs[5]._id, intake: 'October 2026', status: 'pending', personalStatement: 'I am interested in applied artificial intelligence research.' },
  ]);
  const scholarships = await M.Scholarship.insertMany([
    { title: 'Global Excellence Scholarship', provider: 'Aurelia International University', university: uni1._id, type: 'merit', amount: 6000, currency: 'USD', coverage: '50% of tuition', deadline: new Date(Date.now() + 70 * 86400000), requirements: ['GPA 3.5 or higher', 'Two reference letters', 'Personal statement'], description: 'Awarded to outstanding international students entering undergraduate programmes.', seats: 20, awarded: 3 },
    { title: 'International Student Grant', provider: 'Aurelia Foundation', type: 'need_based', amount: 2500, currency: 'USD', coverage: 'Partial tuition', deadline: new Date(Date.now() + 45 * 86400000), requirements: ['Financial need documentation', 'Enrollment proof'], description: 'Need-based support for students from under-represented regions.', seats: 40, awarded: 12 },
    { title: 'Research Innovation Award', provider: 'Nordic Institute of Technology', university: uni3._id, type: 'research', amount: 9000, currency: 'USD', coverage: 'Full tuition for one semester', deadline: new Date(Date.now() + 90 * 86400000), requirements: ['Research proposal', 'Supervisor consent'], description: 'For graduate researchers working on applied AI and sustainability.', seats: 8, awarded: 1 },
  ]);
  await M.ScholarshipApplication.insertMany([
    { scholarship: scholarships[0]._id, student: students[0]._id, statement: 'I have maintained a strong academic record and hope to contribute to my community.', status: 'awarded' },
    { scholarship: scholarships[1]._id, student: students[1]._id, statement: 'I would greatly benefit from financial support during my studies.', status: 'pending' },
  ]);
  const jobs = await M.Job.insertMany([
    { title: 'Machine Learning Intern', company: 'Northstar Analytics', type: 'internship', location: 'London, UK', remote: false, university: uni1._id, description: 'Join our applied ML team to build models for real customer problems.', responsibilities: ['Explore datasets', 'Prototype models', 'Present findings'], requirements: ['Python', 'Basic ML knowledge'], salary: '£2,200 / month', duration: '6 months', deadline: new Date(Date.now() + 40 * 86400000), logo: '' },
    { title: 'Frontend Developer (Graduate)', company: 'Orbit Digital', type: 'graduate', location: 'Remote', remote: true, description: 'Build accessible, high-quality web experiences with a modern React stack.', requirements: ['React', 'TypeScript', 'Portfolio'], salary: '€48,000 / year', deadline: new Date(Date.now() + 60 * 86400000) },
    { title: 'Business Development Associate', company: 'Silk Road Ventures', type: 'full_time', location: 'Tashkent, Uzbekistan', remote: false, university: uni2._id, description: 'Support market research and partnerships across Central Asia.', requirements: ['English and Uzbek', 'Analytical thinking'], salary: '$900 / month' },
  ]);
  await M.JobApplication.insertMany([
    { job: jobs[0]._id, student: students[0]._id, coverLetter: 'I am excited to apply my ML knowledge to real products.', status: 'reviewing' },
    { job: jobs[1]._id, student: students[2]._id, coverLetter: 'My full-stack course gave me strong React foundations.', status: 'submitted' },
  ]);
  console.log('[seed] Admissions, scholarships and careers created');

  /* Campus life, events, messages */
  await M.Facility.insertMany([
    { name: 'University Library', type: 'library', university: uni1._id, campus: campuses[0]._id, description: 'Quiet study spaces, 500,000+ books and 24/5 access during term.', location: 'Central Campus, Building A', openingHours: '08:00–23:00', image: IMAGE.library, features: ['Wi-Fi', 'Study rooms', 'Printing'] },
    { name: 'Central Cafeteria', type: 'cafeteria', university: uni1._id, campus: campuses[0]._id, description: 'Affordable international meals, vegetarian and halal options daily.', location: 'Central Campus, Ground floor', openingHours: '07:30–20:00', image: IMAGE.students, features: ['Halal', 'Vegetarian', 'Card payments'] },
    { name: 'Sports & Fitness Centre', type: 'sports', university: uni1._id, campus: campuses[0]._id, description: 'Gym, swimming pool, basketball courts and group classes.', image: IMAGE.sports, features: ['Gym', 'Pool', 'Courts'] },
    { name: 'Student Health Clinic', type: 'healthcare', university: uni1._id, campus: campuses[0]._id, description: 'General consultations, mental health support and health advice for international students.', image: IMAGE.campus, features: ['Consultations', 'Counselling'] },
    { name: 'Campus Shuttle', type: 'transport', university: uni2._id, campus: campuses[2]._id, description: 'Free shuttle between campus, dormitories and the city centre.', features: ['Free', 'Accessible'] },
  ]);
  await M.MealPlan.insertMany([
    { name: 'Standard Meal Plan', university: uni1._id, pricePerMonth: 180, currency: 'USD', mealsPerDay: 2, menu: ['Breakfast', 'Lunch', 'Weekly international dinner'], description: 'Two meals a day during term time.' },
    { name: 'Premium Meal Plan', university: uni1._id, pricePerMonth: 260, currency: 'USD', mealsPerDay: 3, menu: ['Breakfast', 'Lunch', 'Dinner', 'Weekend brunch'], description: 'Three meals a day with flexible dining times.' },
  ]);
  await M.Club.insertMany([
    { name: 'International Students Society', university: uni1._id, category: 'community', description: 'A welcoming community organising cultural nights, city tours and peer support.', image: IMAGE.students, meetingSchedule: 'Every Thursday, 18:00', leader: 'Aisha Rahman', memberCount: 240 },
    { name: 'Robotics Club', university: uni3._id, category: 'technology', description: 'Design and build robots, participate in competitions and learn together.', image: IMAGE.science, memberCount: 86 },
    { name: 'Photography Circle', university: uni1._id, category: 'arts', description: 'Weekly photo walks and exhibitions open to all students.', memberCount: 64 },
  ]);
  await M.Event.insertMany([
    { title: 'International Orientation Week', description: 'Campus tours, registration help and social events for new international students.', type: 'orientation', start: new Date(Date.now() + 12 * 86400000), end: new Date(Date.now() + 16 * 86400000), location: 'Central Campus', university: uni1._id, image: IMAGE.campus },
    { title: 'Research & Innovation Symposium', description: 'Student research posters, keynote talks and networking with industry partners.', type: 'academic', start: new Date(Date.now() + 25 * 86400000), location: 'Innovation Hall', university: uni1._id, image: IMAGE.science },
    { title: 'Global Culture Festival', description: 'Music, food and performances from more than 40 countries.', type: 'cultural', start: new Date(Date.now() + 38 * 86400000), location: 'Main Square', university: uni2._id, image: IMAGE.students },
    { title: 'Career Fair 2026', description: 'Meet partner companies offering internships and graduate roles.', type: 'career', start: new Date(Date.now() + 18 * 86400000), location: 'Sports Centre', image: IMAGE.career },
  ]);
  await M.Message.insertMany([
    { from: users.teacher._id, to: users.student._id, subject: 'Welcome to the course', body: 'Hello Dilshod, I am looking forward to seeing your project work. Please reach out if you need any help.', isRead: false },
    { from: users.dorm._id, to: users.student._id, subject: 'Your room application', body: 'We have received your accommodation request and will review it shortly.', isRead: true },
  ]);
  await M.Notification.insertMany([
    { user: users.student._id, title: 'Admission approved', message: 'Your application to Computer Science BSc was approved. Welcome to Aurelia!', type: 'admission', link: '/dashboard/student' },
    { user: users.student._id, title: 'Scholarship awarded', message: 'You were awarded the Global Excellence Scholarship.', type: 'scholarship', link: '/dashboard/student' },
    { user: users.student._id, title: 'New course recommendation', message: 'Data Analytics with Python may match your interests.', type: 'course', link: '/courses' },
  ]);
  console.log('[seed] Campus life and communications created');

  console.log('\n[seed] Demo accounts (password: ' + password + ')');
  console.log('  admin@aurelia.edu | student@aurelia.edu | teacher@aurelia.edu | dorm@aurelia.edu | admission@aurelia.edu');
  await disconnectDB();
}

main().catch(async (error) => {
  console.error('[seed] Failed:', error);
  await disconnectDB();
  process.exit(1);
});
