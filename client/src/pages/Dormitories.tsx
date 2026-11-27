import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, Building2, MapPin, ShieldCheck, Wifi } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { Dormitory } from '../types';
import { money } from '../lib/utils';
import { Badge, Button, Card, EmptyState, ErrorState, ImageCover, PageHeader, Pagination, SearchInput, Select, Spinner } from '../components/ui';

export default function Dormitories() {
  const { t } = useLocale();
  const [q, setQ] = useState('');
  const [country, setCountry] = useState('');
  const [page, setPage] = useState(1);
  const query = useList<Dormitory>('dormitories', '/dormitories', { q, page, limit: 9 });
  const rooms = useList<any>('rooms-all', '/rooms', { limit: 100 });

  const minPrice = (dormId: string) => {
    const list = rooms.data?.items.filter((r) => r.dormitory === dormId || r.dormitory?._id === dormId) || [];
    return list.length ? Math.min(...list.map((r) => r.pricePerMonth)) : undefined;
  };

  return (
    <>
      <PageHeader eyebrow="A place to call home" title={t('dormitories.title')} subtitle={t('dormitories.subtitle')} />
      <div className="container-aurelia py-10">
        <Card className="mb-8 flex flex-col gap-3 p-4 sm:flex-row">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search dormitories or cities" className="flex-1" />
          <Select value={country} onChange={(e) => setCountry(e.target.value)} className="sm:w-64"><option value="">All universities</option></Select>
        </Card>
        {query.isLoading ? <Spinner /> : query.isError ? <ErrorState message={query.error?.message || t('common.error')} onRetry={() => query.refetch()} /> : query.data?.items.length === 0 ? (
          <EmptyState icon={BedDouble} title={t('common.noResults')} />
        ) : (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: 'Verified accommodation', text: 'Every residence is reviewed by our campus team.' },
                { icon: Wifi, title: 'Student essentials', text: 'High-speed internet, study areas and laundry on site.' },
                { icon: BedDouble, title: 'No overbooking', text: 'Live room availability is enforced automatically.' },
              ].map((f) => <Card key={f.title} className="flex gap-3 p-4"><f.icon size={20} className="shrink-0 text-royal-500" /><div><p className="text-sm font-bold">{f.title}</p><p className="mt-1 text-xs text-slate-500">{f.text}</p></div></Card>)}
            </div>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {query.data?.items.map((d) => (
                <Card key={d._id} hover className="overflow-hidden">
                  <div className="relative h-48">
                    <ImageCover src={d.images?.[0]} alt={d.name} className="h-full w-full" fallback={d.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 to-transparent" />
                    <div className="absolute bottom-4 left-4"><p className="flex items-center gap-1 text-xs text-gold-200"><MapPin size={13} /> {d.address || 'Campus'}</p><h3 className="font-display text-xl font-bold text-white">{d.name}</h3></div>
                  </div>
                  <div className="p-5">
                    <p className="line-clamp-2 min-h-[44px] text-sm text-slate-600 dark:text-slate-400">{d.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">{d.facilities?.slice(0, 4).map((f) => <span key={f} className="chip !text-[10px]">{f}</span>)}</div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-navy-800">
                      <div><p className="text-[11px] uppercase tracking-wider text-slate-400">{t('common.price')}</p><p className="font-display text-lg font-bold text-navy-900 dark:text-white">{minPrice(d._id) ? `${money(minPrice(d._id))}${t('common.perMonth')}` : 'See rooms'}</p></div>
                      <Link to={`/dormitories/${d._id}`}><Button size="sm">{t('common.details')} <ArrowRight size={15} /></Button></Link>
                    </div>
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
