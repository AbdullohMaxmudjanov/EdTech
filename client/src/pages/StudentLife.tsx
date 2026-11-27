import { useState } from 'react';
import { CalendarDays, Coffee, Dumbbell, Users, UtensilsCrossed } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { CampusEvent, Club, Facility } from '../types';
import { formatDate } from '../lib/utils';
import { Badge, Card, EmptyState, ImageCover, PageHeader, Spinner, Tabs } from '../components/ui';

export default function StudentLife() {
  const { t } = useLocale();
  const [tab, setTab] = useState('facilities');
  const facilities = useList<Facility>('facilities', '/facilities', { limit: 12 });
  const clubs = useList<Club>('clubs', '/clubs', { limit: 12 });
  const events = useList<CampusEvent>('events', '/events', { limit: 12, startFrom: new Date().toISOString() });

  return (
    <>
      <PageHeader eyebrow="Beyond the classroom" title={t('studentLife.title')} subtitle={t('studentLife.subtitle')} />
      <div className="container-aurelia py-10">
        <Tabs active={tab} onChange={setTab} tabs={[
          { id: 'facilities', label: 'Facilities' },
          { id: 'clubs', label: 'Clubs & societies' },
          { id: 'events', label: t('common.upcoming') },
        ]} />
        <div className="py-8">
          {tab === 'facilities' && (facilities.isLoading ? <Spinner /> : facilities.data?.items.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {facilities.data.items.map((f) => (
                <Card key={f._id} hover className="overflow-hidden">
                  <div className="h-40"><ImageCover src={f.image} alt={f.name} className="h-full w-full" fallback={f.name} /></div>
                  <div className="p-5"><div className="flex items-start justify-between"><h3 className="font-display text-lg font-bold">{f.name}</h3><Badge tone="royal">{f.type.replace('_', ' ')}</Badge></div><p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{f.description}</p><div className="mt-4 space-y-1 text-xs text-slate-500"><p>📍 {f.location || 'Campus'}</p><p>🕒 {f.openingHours || 'See campus schedule'}</p></div><div className="mt-4 flex flex-wrap gap-1.5">{f.features?.slice(0, 4).map((x) => <span key={x} className="chip !text-[10px]">{x}</span>)}</div></div>
                </Card>
              ))}
            </div>
          ) : <EmptyState icon={UtensilsCrossed} title="No facilities listed yet" />)}

          {tab === 'clubs' && (clubs.isLoading ? <Spinner /> : clubs.data?.items.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {clubs.data.items.map((c) => (
                <Card key={c._id} hover className="overflow-hidden"><div className="h-36"><ImageCover src={c.image} alt={c.name} className="h-full w-full" fallback={c.name} /></div><div className="p-5"><div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">{c.name}</h3><Badge tone="gold">{c.category}</Badge></div><p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{c.description}</p><div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span className="flex items-center gap-1"><Users size={13} /> {c.memberCount || 0} members</span><span>{c.meetingSchedule || 'Regular meetings'}</span></div></div></Card>
              ))}
            </div>
          ) : <EmptyState icon={Users} title="No clubs listed yet" />)}

          {tab === 'events' && (events.isLoading ? <Spinner /> : events.data?.items.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {events.data.items.map((e) => (
                <Card key={e._id} className="flex gap-5 p-5"><div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-royal-50 text-royal-700 dark:bg-royal-900/30 dark:text-royal-200"><span className="font-display text-2xl font-bold">{new Date(e.start).getDate()}</span><span className="text-[10px] font-bold uppercase">{new Date(e.start).toLocaleString('en', { month: 'short' })}</span></div><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg font-bold">{e.title}</h3><Badge tone="gold">{e.type}</Badge></div><p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{e.description}</p><p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><CalendarDays size={13} /> {formatDate(e.start)} {e.location ? `• ${e.location}` : ''}</p></div></Card>
              ))}
            </div>
          ) : <EmptyState icon={CalendarDays} title={t('common.noData')} />)}
        </div>
      </div>
    </>
  );
}
