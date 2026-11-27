import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, CalendarDays, CheckCircle2, FileText, MapPin, Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useDetail, useList } from '../hooks/useApi';
import { apiPost, errorMessage } from '../lib/api';
import { formatDate } from '../lib/utils';
import type { Job } from '../types';
import { Badge, Button, Card, EmptyState, ErrorState, Modal, PageHeader, Spinner, Textarea } from '../components/ui';

export default function Career() {
  const { t } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<Job | null>(null);
  const [letter, setLetter] = useState('');
  const jobs = useList<Job>('jobs', '/jobs', { limit: 50 });
  const certificates = useDetail<any>('my-certificates', '/careers/certificates', user?.role === 'student');

  const apply = useMutation({
    mutationFn: () => apiPost('/job-applications', { job: selected!._id, coverLetter: letter }),
    onSuccess: () => { toast.success('Application submitted'); setSelected(null); setLetter(''); qc.invalidateQueries({ queryKey: ['my-job-apps'] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <>
      <PageHeader eyebrow="From study to work" title={t('career.title')} subtitle={t('career.subtitle')} />
      <div className="container-aurelia py-10">
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { icon: BriefcaseBusiness, title: 'Explore roles', text: 'Internships and graduate positions from partner employers.' },
            { icon: FileText, title: t('career.resume'), text: 'Build a structured profile with experience, skills and certificates.' },
            { icon: CheckCircle2, title: 'Track applications', text: 'Follow every application from submitted to offered.' },
          ].map((f) => <Card key={f.title} className="p-5"><f.icon size={22} className="mb-3 text-royal-500" /><h3 className="font-display text-lg font-bold">{f.title}</h3><p className="mt-1 text-sm text-slate-500">{f.text}</p></Card>)}
        </div>
        {user?.role === 'student' && (
          <Card className="mt-8 flex flex-col items-start justify-between gap-4 bg-gradient-to-r from-navy-900 to-royal-800 p-6 text-white sm:flex-row sm:items-center">
            <div><h3 className="font-display text-xl font-bold">Your professional profile</h3><p className="mt-1 text-sm text-slate-300">{certificates.data?.data?.length || 0} certificates · Resume stored securely in your student profile</p></div>
            <Button variant="gold" onClick={() => navigate('/dashboard/student/profile')}>{t('career.resume')} <ArrowRight size={16} /></Button>
          </Card>
        )}
        <h2 className="mt-12 font-display text-2xl font-bold">{t('career.opportunities')}</h2>
        <div className="mt-5">
          {jobs.isLoading ? <Spinner /> : jobs.isError ? <ErrorState message={jobs.error?.message || t('common.error')} onRetry={() => jobs.refetch()} /> : jobs.data?.items.length === 0 ? (
            <EmptyState icon={BriefcaseBusiness} title={t('common.noData')} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {jobs.data?.items.map((job) => (
                <Card key={job._id} hover className="p-6">
                  <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600 dark:bg-royal-900/30 dark:text-royal-300"><BriefcaseBusiness size={20} /></div><div><h3 className="font-display text-lg font-bold">{job.title}</h3><p className="text-sm text-slate-500">{job.company}</p></div></div><Badge tone="royal">{job.type.replace('_', ' ')}</Badge></div>
                  <p className="mt-4 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{job.description}</p>
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-navy-800"><p className="flex items-center gap-1.5"><MapPin size={14} /> {job.remote ? 'Remote' : job.location || 'On site'}</p><p className="flex items-center gap-1.5"><Wallet size={14} /> {job.salary || 'Competitive'}</p><p className="flex items-center gap-1.5"><CalendarDays size={14} /> {job.deadline ? `Apply by ${formatDate(job.deadline)}` : 'Open'}</p></div>
                  <div className="mt-4 flex flex-wrap gap-1.5">{job.requirements?.slice(0, 4).map((r) => <span key={r} className="chip !text-[10px]">{r}</span>)}</div>
                  <Button full size="sm" className="mt-5" onClick={() => { if (!user) { navigate('/login'); return; } setSelected(job); }}>Apply now</Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Apply — ${selected?.title || ''}`} footer={<><Button variant="outline" onClick={() => setSelected(null)}>{t('common.cancel')}</Button><Button loading={apply.isPending} onClick={() => apply.mutate()}>{t('common.submit')}</Button></>}>
        <div className="space-y-4"><div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-navy-800"><p className="font-bold">{selected?.company}</p><p className="text-xs text-slate-500">{selected?.location || 'Location on request'} · {selected?.salary || 'Salary on request'}</p></div><label className="block"><span className="label">Cover letter</span><Textarea value={letter} onChange={(e) => setLetter(e.target.value)} placeholder="Tell the employer why you are a great fit…" /></label><p className="text-xs text-slate-500">Tip: complete your resume in your student profile before applying.</p></div>
      </Modal>
    </>
  );
}
