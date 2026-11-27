import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BedDouble, BookOpen, BriefcaseBusiness, CalendarDays,
  GraduationCap, Globe2, LibraryBig, MapPin, Sparkles, Star, Users,
} from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { CampusEvent, Course, University } from '../types';
import { money, truncate } from '../lib/utils';
import { Badge, Button, Card, ImageCover, SectionHeading, Spinner } from '../components/ui';

const journey = [
  { icon: BookOpen, title: 'Learn', text: 'Take online courses from international educators.', to: '/courses', color: 'from-royal-500 to-royal-700' },
  { icon: GraduationCap, title: 'Study on campus', text: 'Apply to universities and attend classes in person.', to: '/universities', color: 'from-navy-600 to-navy-800' },
  { icon: BedDouble, title: 'Live well', text: 'Find verified accommodation and campus facilities.', to: '/dormitories', color: 'from-gold-400 to-gold-600' },
  { icon: BriefcaseBusiness, title: 'Build a career', text: 'Find internships, jobs and graduate opportunities.', to: '/career', color: 'from-emerald-500 to-emerald-700' },
];

export default function Home() {
  const { t } = useLocale();
  const courses = useList<Course>('home-courses', '/courses', { limit: 3, sort: '-rating' });
  const universities = useList<University>('home-universities', '/universities', { limit: 3 });
  const events = useList<CampusEvent>('home-events', '/events', { limit: 3, startFrom: new Date().toISOString() });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1920&q=80" alt="Graduating students" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/30" />
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-royal-500/20 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-gold-400/10 blur-3xl" />
        </div>
        <div className="container-aurelia relative grid gap-12 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gold-200">
              <Sparkles size={14} /> {t('hero.eyebrow')}
            </div>
            <h1 className="max-w-3xl font-display text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              {t('hero.title')}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{t('hero.subtitle')}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/courses"><Button variant="gold" size="lg">{t('hero.primary')} <ArrowRight size={18} /></Button></Link>
              <Link to="/universities"><Button size="lg" className="border border-white/20 bg-white/10 text-white hover:bg-white/20">{t('hero.secondary')}</Button></Link>
            </div>
            <div className="mt-12 grid max-w-xl grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4">
              {[
                ['48K+', t('home.stats.students')], ['90+', t('home.stats.countries')],
                ['1.2K+', t('home.stats.courses')], ['120+', t('home.stats.partners')],
              ].map(([value, label]) => (
                <div key={label}><p className="font-display text-2xl font-bold text-gold-200">{value}</p><p className="mt-1 text-xs text-slate-400">{label}</p></div>
              ))}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute right-0 top-4 w-[420px] rotate-2 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur">
              <ImageCover src="https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=900&q=80" alt="University library" className="h-72 w-full rounded-xl" />
              <div className="p-4 text-right"><p className="font-display text-lg font-bold text-white">Aurelia International University</p><p className="text-xs text-slate-300">London, United Kingdom</p></div>
            </div>
            <div className="absolute -left-4 bottom-0 w-64 -rotate-3 rounded-2xl border border-gold-300/30 bg-navy-900/90 p-5 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-2 text-gold-300"><Award size={20} /><span className="text-xs font-bold uppercase tracking-wider">Scholarships</span></div>
              <p className="mt-2 font-display text-3xl font-bold text-white">$6,000</p>
              <p className="mt-1 text-xs text-slate-300">Global Excellence Scholarship</p>
            </div>
          </div>
        </div>
      </section>

      {/* Journey */}
      <section className="container-aurelia py-20">
        <SectionHeading eyebrow="The Aurelia journey" title={t('home.path.title')} subtitle={t('home.path.subtitle')} center />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {journey.map((step, i) => (
            <Link key={step.title} to={step.to} className="card card-hover group p-6">
              <div className={`mb-5 inline-flex rounded-xl bg-gradient-to-br ${step.color} p-3 text-white`}><step.icon size={24} /></div>
              <p className="text-xs font-bold text-gold-600">0{i + 1}</p>
              <h3 className="mt-1 font-display text-xl font-bold text-navy-900 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{step.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal-600 group-hover:gap-2 dark:text-royal-300">Explore <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section className="bg-slate-50 py-20 dark:bg-navy-900/40">
        <div className="container-aurelia">
          <SectionHeading eyebrow="Online learning" title={t('home.featured')} subtitle={t('home.featuredSubtitle')} action={<Link to="/courses"><Button variant="outline">{t('common.viewAll')} <ArrowRight size={16} /></Button></Link>} />
          {courses.isLoading ? <Spinner /> : courses.isError ? <p className="text-rose-500">{t('common.error')}</p> : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.data?.items.map((course) => (
                <Link key={course._id} to={`/courses/${course._id}`} className="card card-hover group overflow-hidden">
                  <div className="relative h-44 overflow-hidden">
                    <ImageCover src={course.thumbnail} alt={course.title} className="h-full w-full transition duration-500 group-hover:scale-105" fallback={course.title} />
                    <span className="absolute left-3 top-3"><Badge tone="gold">{course.level || 'beginner'}</Badge></span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-royal-600 dark:text-royal-300">{course.category}</p>
                    <h3 className="mt-2 font-display text-xl font-bold leading-snug text-navy-900 dark:text-white">{course.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">{truncate(course.subtitle || course.description, 100)}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-navy-800">
                      <div className="flex items-center gap-1 text-sm font-semibold"><Star size={15} className="fill-gold-300 text-gold-400" /> {course.rating || 'New'} <span className="font-normal text-slate-400">({course.reviewCount || 0})</span></div>
                      <span className="font-display text-lg font-bold text-navy-900 dark:text-white">{(course.price || 0) === 0 ? t('common.free') : money(course.price, course.currency)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Universities */}
      <section className="container-aurelia py-20">
        <SectionHeading eyebrow="Global network" title={t('home.universities')} subtitle={t('home.universitiesSubtitle')} action={<Link to="/universities"><Button variant="outline">{t('common.viewAll')} <ArrowRight size={16} /></Button></Link>} />
        <div className="grid gap-6 md:grid-cols-3">
          {universities.data?.items.map((uni) => (
            <Link key={uni._id} to={`/universities?country=${encodeURIComponent(uni.country)}`} className="card card-hover group relative h-72 overflow-hidden">
              <ImageCover src={uni.coverImage} alt={uni.name} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-110" fallback={uni.name} />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-gold-200"><MapPin size={13} /> {uni.city}, {uni.country}</p>
                <h3 className="mt-2 font-display text-2xl font-bold leading-tight">{uni.name}</h3>
                {uni.ranking ? <p className="mt-2 text-xs text-slate-300">World ranking #{uni.ranking}</p> : null}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Events */}
      <section className="bg-navy-950 py-20 text-white">
        <div className="container-aurelia">
          <SectionHeading eyebrow="Campus calendar" title={t('home.events')} action={<Link to="/student-life"><Button variant="outline" className="border-white/20 text-white hover:bg-white/10">{t('common.viewAll')}</Button></Link>} />
          <div className="grid gap-5 md:grid-cols-3">
            {events.data?.items.map((event) => (
              <div key={event._id} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-gold-300/40">
                <div className="flex items-center gap-2 text-gold-300"><CalendarDays size={17} /><span className="text-xs font-bold uppercase tracking-wider">{event.type}</span></div>
                <h3 className="mt-4 font-display text-xl font-bold">{event.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-slate-300">{event.description}</p>
                <p className="mt-4 flex items-center gap-2 text-xs text-slate-400"><MapPin size={13} /> {event.location || 'Campus'} • {new Date(event.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-aurelia py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <Globe2 className="mx-auto mb-5 text-gold-500" size={40} />
          <h2 className="font-display text-4xl font-bold text-navy-900 dark:text-white">{t('home.cta')}</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">{t('home.ctaSubtitle')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register"><Button size="lg">{t('nav.register')} <ArrowRight size={18} /></Button></Link>
            <Link to="/international-students"><Button variant="outline" size="lg"><LibraryBig size={18} /> {t('nav.international')}</Button></Link>
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400"><Users size={14} /> <Star size={14} className="fill-gold-300 text-gold-400" /> 4.8 / 5 average student experience</p>
        </div>
      </section>
    </>
  );
}
