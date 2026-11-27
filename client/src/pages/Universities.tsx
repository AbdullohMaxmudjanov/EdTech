import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, Globe2, MapPin } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { University } from '../types';
import { Badge, Button, Card, EmptyState, ErrorState, ImageCover, PageHeader, Pagination, SearchInput, Select, Spinner } from '../components/ui';

export default function Universities() {
  const { t } = useLocale();
  const [q, setQ] = useState('');
  const [country, setCountry] = useState('');
  const [page, setPage] = useState(1);
  const query = useList<University>('universities', '/universities', { q, country, page, limit: 9 });
  const countries = Array.from(new Set(query.data?.items.map((u) => u.country).filter(Boolean) || []));

  return (
    <>
      <PageHeader eyebrow="Global network" title={t('universities.title')} subtitle={t('universities.subtitle')} action={<Link to="/admission-apply"><Button>{t('offline.applyAdmission')} <ArrowRight size={16} /></Button></Link>} />
      <div className="container-aurelia py-10">
        <Card className="mb-8 flex flex-col gap-3 p-4 sm:flex-row"><SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search universities" className="flex-1" /><Select value={country} onChange={(e) => { setCountry(e.target.value); setPage(1); }} className="sm:w-64"><option value="">{t('common.country')}: {t('common.all')}</option>{countries.map((c) => <option key={c}>{c}</option>)}</Select></Card>
        {query.isLoading ? <Spinner /> : query.isError ? <ErrorState message={query.error?.message || t('common.error')} onRetry={() => query.refetch()} /> : query.data?.items.length === 0 ? <EmptyState icon={Building2} title={t('common.noResults')} /> : (
          <>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {query.data?.items.map((uni) => (
                <Card key={uni._id} hover className="overflow-hidden">
                  <div className="relative h-48"><ImageCover src={uni.coverImage} alt={uni.name} className="h-full w-full" fallback={uni.shortName || uni.name} /><div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 to-transparent" /><div className="absolute bottom-4 left-4 right-4 flex items-end justify-between"><div><p className="flex items-center gap-1 text-xs text-gold-200"><MapPin size={13} /> {uni.city}, {uni.country}</p><h3 className="mt-1 font-display text-xl font-bold text-white">{uni.name}</h3></div>{uni.founded && <Badge tone="gold">Est. {uni.founded}</Badge>}</div></div>
                  <div className="p-5">
                    <p className="line-clamp-3 min-h-[72px] text-sm text-slate-600 dark:text-slate-400">{uni.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">{uni.facilities?.slice(0, 3).map((f) => <span key={f} className="chip">{f}</span>)}</div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-navy-800"><span className="flex items-center gap-1 text-slate-500"><BadgeCheck size={15} className="text-emerald-500" /> {uni.accreditation || 'Accredited'}</span>{uni.ranking ? <span className="font-semibold">#{uni.ranking} world</span> : null}</div>
                    <Link to={`/universities/${uni._id}`} className="mt-4 flex items-center gap-1 text-sm font-semibold text-royal-600 hover:gap-2 dark:text-royal-300">Explore campus <ArrowRight size={15} /></Link>
                  </div>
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
