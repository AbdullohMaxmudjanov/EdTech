export type Role = 'guest' | 'student' | 'teacher' | 'admin' | 'dormitory_manager' | 'admission_manager';

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiList<T> {
  success: boolean;
  data: T[];
  meta?: ApiMeta;
  message?: string;
}

export interface ApiSingle<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  phone?: string;
  locale?: 'en' | 'uz' | 'ru';
  isActive?: boolean;
  student?: Student;
  teacher?: Teacher;
}

export interface Student {
  _id: string;
  user: string | User;
  studentId?: string;
  university?: University | string;
  campus?: Campus | string;
  program?: Program | string;
  nationality?: string;
  status?: string;
  gpa?: number;
  skills?: string[];
  bio?: string;
  resume?: Resume;
}

export interface Teacher {
  _id: string;
  user: string | User;
  title?: string;
  department?: string;
  university?: University | string;
  rating?: number;
  bio?: string;
}

export interface University {
  _id: string;
  name: string;
  shortName?: string;
  slug: string;
  country: string;
  city: string;
  description?: string;
  coverImage?: string;
  logo?: string;
  ranking?: number;
  founded?: number;
  accreditation?: string;
  facilities?: string[];
}

export interface Campus {
  _id: string;
  name: string;
  city: string;
  address?: string;
  description?: string;
  university?: University | string;
  image?: string;
  facilities?: string[];
  capacity?: number;
}

export interface Program {
  _id: string;
  name: string;
  degree: string;
  field?: string;
  durationYears?: number;
  tuitionPerYear?: number;
  currency?: string;
  language?: string;
  description?: string;
  university?: University | string;
  campus?: Campus | string;
  seats?: number;
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  description?: string;
  category?: string;
  level?: string;
  teacher?: Teacher | string;
  university?: University | string;
  thumbnail?: string;
  price?: number;
  currency?: string;
  durationHours?: number;
  language?: string;
  rating?: number;
  reviewCount?: number;
  enrolledCount?: number;
  tags?: string[];
  outcomes?: string[];
  requirements?: string[];
}

export interface Lesson {
  _id: string;
  course: string;
  title: string;
  description?: string;
  videoUrl?: string;
  durationMinutes?: number;
  order: number;
  isPreview?: boolean;
  isLive?: boolean;
}

export interface Enrollment {
  _id: string;
  course: Course | string;
  student: string;
  progress: number;
  status: string;
  completedAt?: string;
}

export interface Dormitory {
  _id: string;
  name: string;
  university?: University | string;
  campus?: Campus | string;
  description?: string;
  address?: string;
  images?: string[];
  facilities?: string[];
  rules?: string[];
  rooms?: Room[];
  roomCount?: number;
  availableRooms?: number;
}

export interface Room {
  _id: string;
  dormitory?: Dormitory | string;
  roomNumber: string;
  floor?: number;
  type: 'single' | 'double' | 'triple' | 'quad';
  capacity: number;
  occupied: number;
  available?: number;
  pricePerMonth: number;
  currency: string;
  description?: string;
  facilities?: string[];
  images?: string[];
}

export interface Reservation {
  _id: string;
  student: Student | string;
  room: Room | string;
  dormitory: Dormitory | string;
  checkIn: string;
  durationMonths: number;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  currency: string;
}

export interface Scholarship {
  _id: string;
  title: string;
  provider?: string;
  university?: University | string;
  type: string;
  amount: number;
  currency: string;
  coverage?: string;
  deadline?: string;
  requirements?: string[];
  description?: string;
  seats?: number;
  awarded?: number;
}

export interface AdmissionApplication {
  _id: string;
  university: University | string;
  program: Program | string;
  intake?: string;
  status: string;
  personalStatement?: string;
  documents?: { type: string; name: string; url: string }[];
  reviewNote?: string;
  createdAt?: string;
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  type: string;
  location?: string;
  remote?: boolean;
  description?: string;
  requirements?: string[];
  salary?: string;
  deadline?: string;
  university?: University | string;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Message {
  _id: string;
  from: User | string;
  to: User | string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface CampusEvent {
  _id: string;
  title: string;
  description?: string;
  type: string;
  start: string;
  end?: string;
  location?: string;
}

export interface Club {
  _id: string;
  name: string;
  university?: University | string;
  category?: string;
  description?: string;
  image?: string;
  meetingSchedule?: string;
  leader?: string;
  memberCount?: number;
}

export interface Facility {
  _id: string;
  name: string;
  type: string;
  description?: string;
  location?: string;
  openingHours?: string;
  image?: string;
  features?: string[];
}

export interface Certificate {
  _id: string;
  title: string;
  credentialId: string;
  type: string;
  issuedAt: string;
  course?: Course | string;
}

export interface Payment {
  _id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  type: string;
  simulated: boolean;
  description?: string;
  dueDate?: string;
}

export interface Resume {
  summary?: string;
  experience?: { company: string; role: string; period: string; description?: string }[];
  education?: { school: string; degree: string; period: string }[];
  languages?: string[];
  certifications?: string[];
  portfolioUrl?: string;
  skills?: string[];
}

export interface DashboardData {
  [key: string]: any;
}
