import { z } from 'zod';
import { ROLE_LIST, ROOM_TYPES, LANGUAGES } from '../constants.js';

const id = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier');
const optionalId = id.optional().or(z.literal('')).nullable();
const text = (max = 2000) => z.string().trim().max(max);
const nonEmpty = (label, max = 200) => z.string().trim().min(2, `${label} is required`).max(max);
const url = z.string().trim().max(500).refine((v) => !v || /^(https?:\/\/|\/)/.test(v), 'Must be a valid URL or path');
const date = z.coerce.date({ invalid_type_error: 'Invalid date' });
const positiveNumber = z.number().min(0, 'Cannot be negative');
const tags = z.array(z.string().trim().min(1)).default([]);
export const updatable = (schema) => schema.partial().refine((v) => Object.keys(v).length > 0, 'No changes were supplied');

/* ---------- Auth & users ---------- */
export const registerSchema = z.object({
  name: nonEmpty('Name', 80),
  email: z.string().trim().email('Enter a valid email address').max(120),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(ROLE_LIST).default('student'),
  locale: z.enum(LANGUAGES).default('en'),
  phone: text(40).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const userUpdateSchema = updatable(z.object({
  name: nonEmpty('Name', 80),
  email: z.string().trim().email('Enter a valid email address'),
  role: z.enum(ROLE_LIST),
  phone: text(40),
  avatar: url,
  locale: z.enum(LANGUAGES),
  isActive: z.boolean(),
}));

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

/* ---------- Institutions ---------- */
const universityBase = z.object({
  name: nonEmpty('University name', 120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and hyphens'),
  shortName: text(40).optional().default(''),
  country: nonEmpty('Country', 80),
  city: nonEmpty('City', 80),
  address: text(200).optional().default(''),
  description: text(5000).optional().default(''),
  website: url.optional().default(''),
  logo: url.optional().default(''),
  coverImage: url.optional().default(''),
  founded: z.number().int().min(1000).max(2100).optional(),
  ranking: z.number().int().min(0).optional().default(0),
  accreditation: text(150).optional().default(''),
  facilities: tags.optional(),
  languages: tags.optional(),
  isActive: z.boolean().optional().default(true),
});
export const universitySchema = universityBase;
export const universityUpdateSchema = updatable(universityBase);

export const campusSchema = z.object({
  university: id,
  name: nonEmpty('Campus name', 100),
  city: nonEmpty('City', 80),
  address: text(200).optional().default(''),
  description: text(3000).optional().default(''),
  image: url.optional().default(''),
  facilities: tags.optional(),
  capacity: positiveNumber.optional().default(0),
  isActive: z.boolean().optional().default(true),
});
export const campusUpdateSchema = updatable(campusSchema);

const programBase = z.object({
  university: id,
  campus: optionalId.optional(),
  name: nonEmpty('Program name', 150),
  degree: z.enum(['bachelor', 'master', 'doctorate', 'diploma', 'certificate']).default('bachelor'),
  field: text(100).optional().default(''),
  durationYears: z.number().int().min(1).max(12).default(4),
  tuitionPerYear: positiveNumber.default(0),
  currency: z.string().trim().length(3).default('USD'),
  language: text(60).optional().default('English'),
  description: text(5000).optional().default(''),
  curriculum: tags.optional(),
  intakeMonths: tags.optional(),
  seats: z.number().int().min(0).default(60),
  isActive: z.boolean().optional().default(true),
});
export const programSchema = programBase;
export const programUpdateSchema = updatable(programBase);

/* ---------- Online learning ---------- */
const courseBase = z.object({
  title: nonEmpty('Course title', 150),
  slug: z.string().trim().min(2).max(150).regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and hyphens'),
  subtitle: text(200).optional().default(''),
  description: text(8000).optional().default(''),
  category: text(80).optional().default('General'),
  level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  teacher: optionalId.optional(),
  university: optionalId.optional(),
  thumbnail: url.optional().default(''),
  price: positiveNumber.default(0),
  currency: z.string().trim().length(3).default('USD'),
  durationHours: positiveNumber.default(0),
  language: z.enum(LANGUAGES).default('en'),
  tags: tags.optional(),
  outcomes: tags.optional(),
  requirements: tags.optional(),
  isPublished: z.boolean().optional().default(true),
});
export const courseSchema = courseBase;
export const courseUpdateSchema = updatable(courseBase);

export const lessonSchema = z.object({
  course: id,
  title: nonEmpty('Lesson title', 150),
  description: text(3000).optional().default(''),
  videoUrl: url.optional().default(''),
  durationMinutes: positiveNumber.optional().default(0),
  order: z.number().int().min(0).default(0),
  isPreview: z.boolean().optional().default(false),
  resources: z.array(z.object({ title: text(120), url })).optional().default([]),
  isLive: z.boolean().optional().default(false),
  liveStart: date.optional().nullable(),
});
export const lessonUpdateSchema = updatable(lessonSchema);

export const assignmentSchema = z.object({
  course: id,
  title: nonEmpty('Assignment title', 150),
  description: text(5000).optional().default(''),
  dueDate: date.optional().nullable(),
  maxScore: z.number().min(1).max(1000).default(100),
  attachmentUrl: url.optional().default(''),
});
export const assignmentUpdateSchema = updatable(assignmentSchema);

export const submissionSchema = z.object({
  content: text(10000).optional().default(''),
  fileUrl: url.optional().default(''),
}).refine((v) => v.content.trim() || v.fileUrl, 'Add written work or a file link');

export const gradeSchema = z.object({
  score: z.number().min(0, 'Score cannot be negative'),
  feedback: text(3000).optional().default(''),
});

const questionSchema = z.object({
  prompt: nonEmpty('Question', 500),
  options: z.array(nonEmpty('Option', 200)).min(2, 'At least two options are required'),
  correctIndex: z.number().int().min(0),
  points: z.number().min(1).default(1),
}).refine((q) => q.correctIndex < q.options.length, 'Correct answer must be one of the options');

export const quizSchema = z.object({
  course: id,
  title: nonEmpty('Quiz title', 150),
  description: text(2000).optional().default(''),
  questions: z.array(questionSchema).min(1, 'Add at least one question'),
  passPercent: z.number().min(0).max(100).default(60),
  timeLimitMinutes: z.number().int().min(1).max(300).default(30),
  isPublished: z.boolean().optional().default(true),
});
export const quizUpdateSchema = updatable(quizSchema);

export const quizAttemptSchema = z.object({
  answers: z.array(z.object({
    questionId: id,
    selectedIndex: z.number().int().min(0),
  })),
});

export const reviewSchema = z.object({
  course: id,
  rating: z.number().int().min(1).max(5),
  comment: text(1000).optional().default(''),
});
export const reviewUpdateSchema = updatable(reviewSchema);

/* ---------- Admissions ---------- */
export const admissionSchema = z.object({
  university: id,
  program: id,
  intake: text(80).optional().default(''),
  personalStatement: text(5000).optional().default(''),
  documents: z.array(z.object({
    type: nonEmpty('Document type', 60),
    name: nonEmpty('Document name', 150),
    url,
  })).optional().default([]),
});
export const admissionUpdateSchema = updatable(admissionSchema);
export const statusSchema = z.object({
  status: z.enum(['pending', 'under_review', 'approved', 'rejected']),
  reviewNote: text(2000).optional().default(''),
});

/* ---------- Accommodation ---------- */
export const dormitorySchema = z.object({
  name: nonEmpty('Dormitory name', 120),
  university: id,
  campus: optionalId.optional(),
  address: text(200).optional().default(''),
  description: text(4000).optional().default(''),
  images: z.array(url).optional().default([]),
  facilities: tags.optional(),
  rules: tags.optional(),
  manager: optionalId.optional(),
  contactPhone: text(40).optional().default(''),
  isActive: z.boolean().optional().default(true),
});
export const dormitoryUpdateSchema = updatable(dormitorySchema);

export const roomSchema = z.object({
  dormitory: id,
  roomNumber: nonEmpty('Room number', 30),
  floor: z.number().int().min(0).default(1),
  type: z.enum(ROOM_TYPES),
  capacity: z.number().int().min(1).max(10),
  pricePerMonth: positiveNumber,
  currency: z.string().trim().length(3).default('USD'),
  description: text(3000).optional().default(''),
  facilities: tags.optional(),
  images: z.array(url).optional().default([]),
  isActive: z.boolean().optional().default(true),
});
export const roomUpdateSchema = updatable(roomSchema.omit({ dormitory: true, type: true, capacity: true }));

export const reservationSchema = z.object({
  room: id,
  checkIn: date,
  durationMonths: z.number().int().min(1).max(60),
  notes: text(1000).optional().default(''),
});
export const reservationStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'cancelled', 'completed']),
  reviewNote: text(1000).optional().default(''),
});
export const paymentStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'overdue', 'refunded']),
});

/* ---------- Finance ---------- */
export const scholarshipSchema = z.object({
  title: nonEmpty('Scholarship title', 150),
  provider: text(120).optional().default(''),
  university: optionalId.optional(),
  type: z.enum(['merit', 'need_based', 'research', 'sports', 'international']).default('merit'),
  amount: positiveNumber,
  currency: z.string().trim().length(3).default('USD'),
  coverage: text(120).optional().default(''),
  deadline: date.optional().nullable(),
  requirements: tags.optional(),
  description: text(5000).optional().default(''),
  seats: z.number().int().min(0).default(20),
  isActive: z.boolean().optional().default(true),
});
export const scholarshipUpdateSchema = updatable(scholarshipSchema);

export const scholarshipAppSchema = z.object({
  scholarship: id,
  statement: text(5000).optional().default(''),
  documents: z.array(url).optional().default([]),
});
export const scholarshipAppStatusSchema = statusSchema.extend({
  status: z.enum(['pending', 'under_review', 'awarded', 'rejected']),
});

export const paymentSchema = z.object({
  student: id.optional(),
  type: z.enum(['tuition', 'accommodation', 'course', 'application_fee', 'other']).default('tuition'),
  amount: z.number().min(0.01, 'Amount must be greater than zero'),
  currency: z.string().trim().length(3).default('USD'),
  method: z.enum(['simulated_bank_transfer', 'simulated_card', 'scholarship_credit']).default('simulated_bank_transfer'),
  status: z.enum(['pending', 'paid', 'overdue', 'refunded']).default('pending'),
  description: text(300).optional().default(''),
  dueDate: date.optional().nullable(),
  relatedReservation: optionalId.optional(),
});
export const paymentUpdateSchema = updatable(paymentSchema);

export const certificateSchema = z.object({
  student: id,
  course: optionalId.optional(),
  program: optionalId.optional(),
  title: nonEmpty('Certificate title', 150),
  type: z.enum(['course', 'diploma', 'degree', 'achievement']).default('course'),
  documentUrl: url.optional().default(''),
});

/* ---------- Careers ---------- */
export const jobSchema = z.object({
  title: nonEmpty('Job title', 150),
  company: nonEmpty('Company name', 120),
  type: z.enum(['internship', 'full_time', 'part_time', 'graduate']).default('internship'),
  location: text(100).optional().default(''),
  remote: z.boolean().optional().default(false),
  university: optionalId.optional(),
  description: text(8000).optional().default(''),
  responsibilities: tags.optional(),
  requirements: tags.optional(),
  salary: text(80).optional().default(''),
  duration: text(80).optional().default(''),
  deadline: date.optional().nullable(),
  logo: url.optional().default(''),
  isActive: z.boolean().optional().default(true),
});
export const jobUpdateSchema = updatable(jobSchema);

export const jobAppSchema = z.object({
  job: id,
  coverLetter: text(6000).optional().default(''),
  resumeUrl: url.optional().default(''),
});
export const jobAppStatusSchema = z.object({
  status: z.enum(['submitted', 'reviewing', 'interview', 'offered', 'rejected']),
  note: text(1000).optional().default(''),
});

/* ---------- Communication & campus life ---------- */
export const notificationSchema = z.object({
  user: id,
  title: nonEmpty('Title', 120),
  message: text(1000).min(2, 'Message is required'),
  type: z.enum(['info', 'success', 'warning', 'admission', 'accommodation', 'scholarship', 'career', 'course']).default('info'),
  link: text(300).optional().default(''),
});

export const messageSchema = z.object({
  to: id,
  subject: nonEmpty('Subject', 150),
  body: text(6000).min(2, 'Message is required'),
  attachmentUrl: url.optional().default(''),
});

export const eventSchema = z.object({
  title: nonEmpty('Event title', 150),
  description: text(5000).optional().default(''),
  type: z.enum(['academic', 'cultural', 'sports', 'career', 'orientation', 'holiday']).default('academic'),
  start: date,
  end: date.optional().nullable(),
  location: text(150).optional().default(''),
  university: optionalId.optional(),
  campus: optionalId.optional(),
  image: url.optional().default(''),
  isPublic: z.boolean().optional().default(true),
});
export const eventUpdateSchema = updatable(eventSchema);

export const attendanceSchema = z.object({
  student: id,
  course: id,
  date,
  status: z.enum(['present', 'absent', 'late', 'excused']).default('present'),
  note: text(300).optional().default(''),
});

export const facilitySchema = z.object({
  name: nonEmpty('Facility name', 120),
  type: z.enum(['cafeteria', 'library', 'sports', 'fitness', 'study_room', 'healthcare', 'transport', 'recreation', 'other']),
  university: optionalId.optional(),
  campus: optionalId.optional(),
  description: text(3000).optional().default(''),
  location: text(150).optional().default(''),
  openingHours: text(120).optional().default(''),
  image: url.optional().default(''),
  features: tags.optional(),
  isActive: z.boolean().optional().default(true),
});
export const facilityUpdateSchema = updatable(facilitySchema);

export const mealPlanSchema = z.object({
  name: nonEmpty('Meal plan name', 120),
  facility: optionalId.optional(),
  university: optionalId.optional(),
  pricePerMonth: positiveNumber,
  currency: z.string().trim().length(3).default('USD'),
  mealsPerDay: z.number().int().min(1).max(6).default(3),
  menu: tags.optional(),
  description: text(3000).optional().default(''),
  isActive: z.boolean().optional().default(true),
});
export const mealPlanUpdateSchema = updatable(mealPlanSchema);

export const clubSchema = z.object({
  name: nonEmpty('Club name', 120),
  university: optionalId.optional(),
  category: z.enum(['cultural', 'sports', 'academic', 'arts', 'community', 'technology']).default('academic'),
  description: text(4000).optional().default(''),
  image: url.optional().default(''),
  meetingSchedule: text(200).optional().default(''),
  leader: text(100).optional().default(''),
  memberCount: z.number().int().min(0).default(0),
  isActive: z.boolean().optional().default(true),
});
export const clubUpdateSchema = updatable(clubSchema);

export const resumeSchema = z.object({
  summary: text(3000).optional().default(''),
  experience: z.array(z.object({
    company: text(120), role: text(120), period: text(80), description: text(1500).optional().default(''),
  })).optional().default([]),
  education: z.array(z.object({
    school: text(150), degree: text(120), period: text(80),
  })).optional().default([]),
  languages: tags.optional(),
  certifications: tags.optional(),
  portfolioUrl: url.optional().default(''),
  skills: tags.optional(),
});

export const profileSchema = z.object({
  phone: text(40).optional().default(''),
  locale: z.enum(LANGUAGES).optional().default('en'),
  nationality: text(80).optional().default(''),
  dateOfBirth: date.optional().nullable(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional().default('prefer_not_to_say'),
  address: text(250).optional().default(''),
  passportNumber: text(60).optional().default(''),
  university: optionalId.optional(),
  campus: optionalId.optional(),
  program: optionalId.optional(),
  bio: text(2000).optional().default(''),
  skills: tags.optional(),
  emergencyContact: z.object({
    name: text(100).optional().default(''),
    phone: text(40).optional().default(''),
    relation: text(60).optional().default(''),
  }).optional(),
});
