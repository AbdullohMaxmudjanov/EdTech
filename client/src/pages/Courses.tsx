import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Star, Users } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { Course } from '../types';
import { money, truncate } from '../lib/utils';
import { Badge, Button, Card, EmptyState, ErrorState, ImageCover, PageHeader, Pagination, SearchInput, Select, Spinner } from '../components/ui';

export default function Courses() {
  const { t } = useLocale();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);

  const params = { q, category, level, sort, page, limit: 9 };
  const query = useList<Course>('courses', '/courses', params);

  return (
    <>
      <PageHeader eyebrow="Aurelia online" title={t('courses.title')} subtitle={t('courses.subtitle')} />
      <div className="container-aurelia py-10">
        <Card className="mb-8 p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_180px_180px_180px_auto]">
            <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={t('courses.search')} />
            <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}><option value="">{t('courses.allCategories')}</option><option>Computer Science</option><option>Business</option><option>Data Science</option><option>Languages</option><option>Design</option></Select>
            <Select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }}><option value="">{t('courses.allLevels')}</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)}><option value="-createdAt">Newest</option><option value="rating">Highest rated</option><option value="price">Price: low to high</option><option value="-enrolledCount">Most popular</option></Select>
            <Button variant="outline" onClick={() => { setQ(''); setCategory(''); setLevel(''); setSort('-createdAt'); setPage(1); }}>{t('common.all')}</Button>
          </div>
        </Card>

        {query.isLoading ? <Spinner label={t('common.loading')} /> : query.isError ? <ErrorState message={query.error?.message || t('common.error')} onRetry={() => query.refetch()} /> : query.data?.items.length === 0 ? (
          <EmptyState icon={BookOpen} title={t('common.noResults')} description="Try different filters or search terms." />
        ) : (
          <>
            <p className="mb-5 text-sm text-slate-500">{query.data?.meta?.total || 0} courses</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {query.data?.items.map((course) => (
                <Link key={course._id} to={`/courses/${course._id}`} className="card card-hover group flex flex-col overflow-hidden">
                  <div className="relative h-44 overflow-hidden">
                    <ImageCover src={course.thumbnail} alt={course.title} className="h-full w-full transition duration-500 group-hover:scale-105" fallback={course.title} />
                    <span className="absolute left-3 top-3"><Badge tone="royal">{course.category || 'General'}</Badge></span>
                    {course.price === 0 && <span className="absolute right-3 top-3"><Badge tone="emerald">{t('common.free')}</Badge></span>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-3 text-xs text-slate-500"><span className="flex items-center gap-1"><Star size={13} className="fill-gold-300 text-gold-400" /> {course.rating || '—'}</span><span className="flex items-center gap-1"><Users size={13} /> {course.enrolledCount || 0}</span><span className="flex items-center gap-1"><Clock size={13} /> {course.durationHours || 0}h</span></div>
                    <h3 className="mt-3 font-display text-xl font-bold leading-snug text-navy-900 dark:text-white">{course.title}</h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-500">{truncate(course.subtitle || course.description, 120)}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-navy-800">
                      <span className="font-display text-xl font-bold text-navy-900 dark:text-white">{course.price === 0 ? t('common.free') : money(course.price, course.currency)}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-royal-600 dark:text-royal-300">{t('common.view')} <ArrowRight size={15} /></span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={page} pages={query.data?.meta?.pages || 0} onPage={setPage} />
          </>
        )}
      </div>
    </>
  );
}
