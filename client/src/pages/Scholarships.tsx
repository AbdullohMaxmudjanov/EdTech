import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Award, CalendarDays, CheckCircle2, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useList } from '../hooks/useApi';
import { apiPost, errorMessage } from '../lib/api';
import { formatDate, money } from '../lib/utils';
import type { Scholarship } from '../types';
import { Badge, Button, Card, EmptyState, ErrorState, Modal, PageHeader, Spinner, Textarea } from '../components/ui';

export default function Scholarships() {
  const { t } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Scholarship | null>(null);
  const [statement, setStatement] = useState('');
  const query = useList<Scholarship>('scholarships', '/scholarships', { limit: 50 });

  const apply = useMutation({
    mutationFn: () => apiPost('/scholarship-applications', { scholarship: selected!._id, statement }),
    onSuccess: () => { toast.success('Scholarship application submitted'); setSelected(null); setStatement(''); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <>
      <PageHeader eyebrow="Funding your future" title={t('scholarships.title')} subtitle={t('scholarships.subtitle')} />
      <div className="container-aurelia py-10">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-navy-900 to-royal-800 p-8 text-white"><div className="flex flex-wrap items-center justify-between gap-5"><div><Sparkles size={28} className="mb-3 text-gold-300" /><h2 className="font-display text-2xl font-bold">Invest in your potential</h2><p className="mt-2 max-w-2xl text-sm text-slate-300">Merit, need-based and research funding from our partners. All application statuses are transparent and tracked in your dashboard.</p></div><p className="font-display text-4xl font-bold text-gold-200">{query.data?.items.length || 0}<span className="block text-sm font-normal text-slate-300">open opportunities</span></p></div></div>
        {query.isLoading ? <Spinner /> : query.isError ? <ErrorState message={query.error?.message || t('common.error')} onRetry={() => query.refetch()} /> : query.data?.items.length === 0 ? (
          <EmptyState icon={Award} title={t('common.noData')} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {query.data?.items.map((s) => {
              const taken = s.awarded || 0;
              const seats = s.seats || 0;
              const pct = seats ? Math.min(100, Math.round((taken / seats) * 100)) : 0;
              return (
                <Card key={s._id} hover className="flex flex-col p-6">
                  <div className="flex items-start justify-between gap-3"><div className="rounded-xl bg-gold-50 p-3 text-gold-600 dark:bg-gold-900/30"><Award size={22} /></div><Badge tone="royal">{s.type.replace('_', ' ')}</Badge></div>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy-900 dark:text-white">{s.title}</h3>
                  <p className="text-xs font-semibold text-royal-600 dark:text-royal-300">{s.provider}</p>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-slate-400">{s.description}</p>
                  <div className="mt-5"><p className="font-display text-3xl font-bold text-navy-900 dark:text-white">{money(s.amount, s.currency)}</p><p className="text-xs text-slate-500">{s.coverage || 'Tuition support'}</p></div>
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-navy-800"><p className="flex items-center gap-2"><CalendarDays size={14} /> {t('scholarships.deadline')}: {formatDate(s.deadline)}</p><p className="flex items-center gap-2"><Users size={14} /> {taken} of {seats || '—'} awarded</p></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800"><div className="h-full bg-gold-400" style={{ width: `${pct}%` }} /></div>
                  <Button full size="sm" className="mt-5" onClick={() => { if (!user) { navigate('/login'); return; } setSelected(s); }}>{t('scholarships.applyScholarship')}</Button>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Apply — ${selected?.title || ''}`} footer={<><Button variant="outline" onClick={() => setSelected(null)}>{t('common.cancel')}</Button><Button loading={apply.isPending} onClick={() => apply.mutate()}>{t('common.submit')}</Button></>}>
        <div className="space-y-4">
          <div className="rounded-xl bg-royal-50 p-4 text-sm dark:bg-royal-900/30"><p className="font-bold">{money(selected?.amount, selected?.currency)} — {selected?.coverage}</p><p className="mt-1 text-xs">Deadline: {formatDate(selected?.deadline)}</p></div>
          <div><p className="label">{t('common.requirements')}</p><ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">{selected?.requirements?.map((r) => <li key={r} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" /> {r}</li>)}</ul></div>
          <label className="block"><span className="label">{t('form.statement')}</span><Textarea value={statement} onChange={(e) => setStatement(e.target.value)} placeholder="Explain why you are a strong candidate…" /></label>
        </div>
      </Modal>
    </>
  );
}
