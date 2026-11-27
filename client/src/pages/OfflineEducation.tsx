import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CalendarDays, GraduationCap, Wallet } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { Program } from '../types';
import { money } from '../lib/utils';
import { Badge, Button, Card, EmptyState, PageHeader, Pagination, SearchInput, Select, Spinner } from '../components/ui';

export default function OfflineEducation() {
  const { t } = useLocale();
  const [q, setQ] = useState('');
  const [degree, setDegree] = useState('');
  const [page, setPage] = useState(1);
  const query = useList<Program>('programs', '/programs', { q, degree, page, limit: 9 });

  return (
    <>
      <PageHeader eyebrow="Campus education" title={t('offline.title')} subtitle={t('offline.subtitle')} action={<Link to="/admission-apply"><Button>{t('offline.applyAdmission')} <ArrowRight size={16} /></Button></Link>} />
      <div className="container-aurelia py-10">
        <Card className="mb-8 flex flex-col gap-3 p-4 sm:flex-row"><SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={t('offline.findProgram')} className="flex-1" /><Select value={degree} onChange={(e) => { setDegree(e.target.value); setPage(1); }} className="sm:w-64"><option value="">{t('common.all')}</option><option value="bachelor">Bachelor</option><option value="master">Master</option><option value="doctorate">Doctorate</option><option value="diploma">Diploma</option></Select></Card>
        {query.isLoading ? <Spinner /> : query.data?.items.length === 0 ? <EmptyState icon={GraduationCap} title={t('common.noResults')} /> : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {query.data?.items.map((p) => (
                <Card key={p._id} hover className="flex flex-col p-6">
                  <div className="flex items-start justify-between gap-3"><Badge tone="royal">{p.degree}</Badge><span className="chip">{p.language || 'English'}</span></div>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy-900 dark:text-white">{p.name}</h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-slate-400">{p.description}</p>
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-navy-800 dark:text-slate-300">
                    <p className="flex items-center gap-1.5"><Building2 size={14} className="text-royal-500" /> {typeof p.university === 'object' ? p.university?.name : 'University'}</p>
                    <p className="flex items-center gap-1.5"><CalendarDays size={14} className="text-gold-500" /> {p.durationYears} years</p>
                    <p className="flex items-center gap-1.5"><Wallet size={14} className="text-emerald-500" /> {money(p.tuitionPerYear, p.currency)}/yr</p>
                    <p className="flex items-center gap-1.5"><GraduationCap size={14} className="text-royal-500" /> {p.seats || 0} seats</p>
                  </div>
                  <Link to={`/admission-apply?program=${p._id}&university=${typeof p.university === 'object' ? p.university?._id : p.university}`} className="mt-5"><Button full size="sm">{t('offline.applyAdmission')}</Button></Link>
                </Card>
              ))}
            </div>
            <Pagination page={page} pages={query.data?.meta?.pages || 0} onPage={setPage} />
          </>
        )}
      </div>
    </>
  );
}
