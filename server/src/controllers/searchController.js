import Course from '../models/Course.js';
import University from '../models/University.js';
import Program from '../models/Program.js';
import Dormitory from '../models/Dormitory.js';
import Scholarship from '../models/Scholarship.js';
import Job from '../models/Job.js';
import Event from '../models/Event.js';
import { asyncHandler } from '../utils/api.js';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const globalSearch = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ query: q, results: [], total: 0 });
  const rx = new RegExp(escape(q), 'i');
  const limit = 6;
  const [courses, universities, programs, dormitories, scholarships, jobs, events] = await Promise.all([
    Course.find({ isPublished: true, $or: [{ title: rx }, { description: rx }, { category: rx }] }).select('title slug subtitle category price currency thumbnail').limit(limit).lean(),
    University.find({ $or: [{ name: rx }, { country: rx }, { city: rx }] }).select('name shortName country city logo').limit(limit).lean(),
    Program.find({ $or: [{ name: rx }, { field: rx }] }).select('name degree field university').populate('university', 'name').limit(limit).lean(),
    Dormitory.find({ $or: [{ name: rx }, { description: rx }] }).select('name university description images').populate('university', 'name').limit(limit).lean(),
    Scholarship.find({ $or: [{ title: rx }, { description: rx }] }).select('title amount currency type deadline').limit(limit).lean(),
    Job.find({ isActive: true, $or: [{ title: rx }, { company: rx }, { location: rx }] }).select('title company type location').limit(limit).lean(),
    Event.find({ $or: [{ title: rx }, { description: rx }] }).select('title start location type').limit(limit).lean(),
  ]);
  const results = [
    ...courses.map((x) => ({ type: 'course', title: x.title, subtitle: x.category, href: `/courses/${x._id}` })),
    ...universities.map((x) => ({ type: 'university', title: x.name, subtitle: `${x.city}, ${x.country}`, href: '/universities' })),
    ...programs.map((x) => ({ type: 'program', title: x.name, subtitle: x.university?.name || '', href: '/offline-education' })),
    ...dormitories.map((x) => ({ type: 'dormitory', title: x.name, subtitle: x.university?.name || '', href: `/dormitories/${x._id}` })),
    ...scholarships.map((x) => ({ type: 'scholarship', title: x.title, subtitle: `${x.amount} ${x.currency}`, href: '/scholarships' })),
    ...jobs.map((x) => ({ type: 'job', title: x.title, subtitle: x.company, href: '/career' })),
    ...events.map((x) => ({ type: 'event', title: x.title, subtitle: x.location, href: '/student-life' })),
  ];
  res.json({ query: q, results, total: results.length });
});
