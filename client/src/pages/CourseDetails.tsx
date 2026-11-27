import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Globe2, PlayCircle, Star, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useDetail, useList } from '../hooks/useApi';
import { apiPost, errorMessage } from '../lib/api';
import { money } from '../lib/utils';
import type { Course, Enrollment, Lesson } from '../types';
import { Badge, Button, Card, ErrorState, Field, ImageCover, Modal, Spinner, StatusBadge, Tabs, Textarea } from '../components/ui';

export default function CourseDetails() {
  const { id } = useParams();
  const { t } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState('overview');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const course = useDetail<any>(`course-${id}`, `/courses/${id}`);
  const lessons = useList<Lesson>('lessons', '/lessons', { course: id });
  const reviews = useList<any>('reviews', '/reviews', { course: id });
  const enrollments = useList<Enrollment>('my-enrollments', '/enrollments/mine', undefined, !!user && user.role === 'student');

  const enrolled = enrollments.data?.items.find((e) => String((e.course as Course)?._id || e.course) === id);
  const data: Course | undefined = course.data?.data;

  const enrollMutation = useMutation({
    mutationFn: () => apiPost(`/courses/${id}/enroll`),
    onSuccess: () => { toast.success('You are enrolled!'); qc.invalidateQueries({ queryKey: ['my-enrollments'] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const reviewMutation = useMutation({
    mutationFn: () => apiPost('/reviews', { course: id, rating, comment }),
    onSuccess: () => { toast.success('Thank you for your review'); setReviewOpen(false); qc.invalidateQueries({ queryKey: ['reviews'] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (course.isLoading) return <Spinner />;
  if (course.isError || !data) return <div className="container-aurelia py-12"><ErrorState message={course.error?.message || 'Course not found'} /></div>;

  const teacherName = typeof data.teacher === 'object' ? (data.teacher as any)?.user?.name : 'Aurelia faculty';
  const universityName = typeof data.university === 'object' ? (data.university as any)?.name : '';

  return (
    <>
      <div className="bg-navy-950 py-10 text-white">
        <div className="container-aurelia grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <div className="flex flex-wrap gap-2"><Badge tone="gold">{data.level}</Badge><Badge tone="royal">{data.category}</Badge>{universityName && <Badge>{universityName}</Badge>}</div>
            <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">{data.title}</h1>
            <p className="mt-3 max-w-3xl text-lg text-slate-300">{data.subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300">
              <span className="flex items-center gap-2"><Star size={16} className="fill-gold-300 text-gold-400" /> {data.rating || 'New'} ({data.reviewCount || 0} reviews)</span>
              <span className="flex items-center gap-2"><Users size={16} /> {data.enrolledCount || 0} learners</span>
              <span className="flex items-center gap-2"><Clock size={16} /> {data.durationHours || 0} hours</span>
              <span className="flex items-center gap-2"><Globe2 size={16} /> {data.language?.toUpperCase()}</span>
            </div>
            <p className="mt-5 text-sm text-slate-400">Taught by <span className="font-semibold text-white">{teacherName}</span></p>
          </div>
          <Card className="h-fit overflow-hidden border-0 p-0">
            <div className="relative h-48"><ImageCover src={data.thumbnail} alt={data.title} className="h-full w-full" fallback={data.title} /><div className="absolute inset-0 flex items-center justify-center bg-navy-950/30"><span className="rounded-full bg-white/90 p-4 text-royal-600"><PlayCircle size={28} /></span></div></div>
            <div className="p-6">
              <p className="font-display text-3xl font-bold text-navy-900 dark:text-white">{data.price === 0 ? t('common.free') : money(data.price, data.currency)}</p>
              {enrolled ? (
                <div className="mt-4"><StatusBadge status={enrolled.status} /><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800"><div className="h-full bg-royal-500" style={{ width: `${enrolled.progress}%` }} /></div><p className="mt-2 text-xs text-slate-500">{t('courses.progress')}: {enrolled.progress}%</p></div>
              ) : (
                <Button full size="lg" className="mt-4" loading={enrollMutation.isPending} onClick={() => user ? enrollMutation.mutate() : window.location.assign('/login')}>{t('courses.enroll')}</Button>
              )}
              <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500" /> {lessons.data?.items.length || 0} video lessons</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500" /> Assignments and quizzes</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500" /> Certificate of completion</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>

      <div className="container-aurelia py-10">
        <Tabs active={tab} onChange={setTab} tabs={[
          { id: 'overview', label: t('courses.overview') },
          { id: 'curriculum', label: t('courses.curriculum') },
          { id: 'reviews', label: t('courses.reviews') },
        ]} />
        <div className="grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
          <div>
            {tab === 'overview' && (
              <div className="prose prose-slate max-w-none dark:prose-invert">
                <h2 className="font-display text-2xl font-bold">{t('courses.whatYouLearn')}</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">{data.outcomes?.map((o) => <li key={o} className="flex gap-2 rounded-xl bg-slate-50 p-3 text-sm dark:bg-navy-900"><CheckCircle2 size={17} className="shrink-0 text-emerald-500" /> {o}</li>)}</ul>
                <h2 className="mt-8 font-display text-2xl font-bold">{t('common.description')}</h2>
                <p className="mt-3 leading-8 text-slate-600 dark:text-slate-300">{data.description}</p>
                {data.requirements?.length ? <><h2 className="mt-8 font-display text-2xl font-bold">{t('common.requirements')}</h2><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">{data.requirements.map((r) => <li key={r}>{r}</li>)}</ul></> : null}
              </div>
            )}
            {tab === 'curriculum' && (
              <div>
                <h2 className="font-display text-2xl font-bold">{t('courses.curriculum')}</h2>
                <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 dark:divide-navy-800 dark:border-navy-800">
                  {lessons.isLoading ? <Spinner /> : lessons.data?.items.map((lesson, i) => (
                    <div key={lesson._id} className="flex items-center gap-4 p-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-royal-50 text-xs font-bold text-royal-600 dark:bg-royal-900/30">{i + 1}</span>
                      <div className="min-w-0 flex-1"><p className="font-semibold text-navy-900 dark:text-white">{lesson.title}</p><p className="text-xs text-slate-500">{lesson.description}</p></div>
                      {lesson.isPreview && <Badge tone="emerald">Preview</Badge>}
                      {lesson.isLive && <Badge tone="rose">Live</Badge>}
                      <span className="flex items-center gap-1 text-xs text-slate-500"><Clock size={13} /> {lesson.durationMinutes}m</span>
                      {enrolled && <Link to={`/dashboard/student/courses?course=${id}`} className="text-royal-600 dark:text-royal-300"><PlayCircle size={20} /></Link>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === 'reviews' && (
              <div>
                <div className="flex items-center justify-between"><h2 className="font-display text-2xl font-bold">{t('courses.reviews')}</h2>{enrolled && <Button variant="outline" size="sm" onClick={() => setReviewOpen(true)}>Write a review</Button>}</div>
                <div className="mt-5 space-y-4">
                  {reviews.data?.items.length ? reviews.data.items.map((r) => (
                    <Card key={r._id} className="p-5"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-royal-100 text-xs font-bold text-royal-700">{(r.student?.user?.name || 'S').slice(0, 1)}</span><div><p className="text-sm font-bold">{r.student?.user?.name || 'Student'}</p><p className="flex gap-0.5 text-gold-400">{Array.from({ length: r.rating }, (_, i) => <Star key={i} size={12} className="fill-current" />)}</p></div></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p></Card>
                  )) : <p className="text-sm text-slate-500">No reviews yet.</p>}
                </div>
              </div>
            )}
          </div>
          <aside>
            <Card className="p-6"><Award size={26} className="mb-3 text-gold-500" /><h3 className="font-display text-lg font-bold">Earn a certificate</h3><p className="mt-2 text-sm text-slate-500">Complete all lessons and pass the quiz to receive a verifiable Aurelia certificate.</p></Card>
          </aside>
        </div>
      </div>

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Write a review" footer={<><Button variant="outline" onClick={() => setReviewOpen(false)}>{t('common.cancel')}</Button><Button loading={reviewMutation.isPending} onClick={() => reviewMutation.mutate()}>{t('common.submit')}</Button></>}>
        <Field label="Your rating"><div className="flex gap-1">{Array.from({ length: 5 }, (_, i) => <button key={i} onClick={() => setRating(i + 1)} className="p-1"><Star size={28} className={i < rating ? 'fill-gold-300 text-gold-400' : 'text-slate-300'} /></button>)}</div></Field>
        <Field label={t('common.message')} className="mt-4"><Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did you think of this course?" /></Field>
      </Modal>
    </>
  );
}
