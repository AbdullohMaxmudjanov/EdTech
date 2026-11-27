import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, CalendarDays, Globe2, MapPin } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useDetail, useList } from '../hooks/useApi';
import type { Campus, Program, University } from '../types';
import { money } from '../lib/utils';
import { BackLink, Badge, Button, Card, ErrorState, ImageCover, Spinner, StatCard } from '../components/ui';

export default function UniversityDetails() {
  const { id } = useParams();
  const { t } = useLocale();
  const uni = useDetail<any>(`university-${id}`, `/universities/${id}`);
  const campuses = useList<Campus>('campuses', '/campuses', { university: id });
  const programs = useList<Program>('programs', '/programs', { university: id, limit: 20 });
  const data: University | undefined = uni.data?.data;

  if (uni.isLoading) return <Spinner />;
  if (uni.isError || !data) return <div className="container-aurelia py-12"><ErrorState message="University not found" /></div>;

  return (
    <>
      <section className="relative h-[380px] overflow-hidden bg-navy-950 text-white">
        <ImageCover src={data.coverImage} alt={data.name} className="absolute inset-0 h-full w-full opacity-50" fallback={data.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />
        <div className="container-aurelia relative flex h-full flex-col justify-end pb-10">
          <BackLink to="/universities" label={t('common.back')} />
          <div className="flex flex-wrap gap-2"><Badge tone="gold">{data.country}</Badge>{data.ranking ? <Badge tone="royal">World #{data.ranking}</Badge> : null}</div>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold sm:text-5xl">{data.name}</h1>
          <p className="mt-3 flex items-center gap-2 text-slate-300"><MapPin size={16} /> {data.city}, {data.country}{data.founded ? ` • Founded ${data.founded}` : ''}</p>
        </div>
      </section>
      <div className="container-aurelia py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <Card className="p-7"><h2 className="font-display text-2xl font-bold">{t('common.description')}</h2><p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">{data.description}</p><div className="mt-6 flex flex-wrap gap-2">{data.facilities?.map((f) => <span key={f} className="chip">{f}</span>)}</div></Card>
            <h2 className="mt-10 font-display text-2xl font-bold">Campuses</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {campuses.data?.items.map((c) => (
                <Card key={c._id} className="overflow-hidden"><div className="h-36"><ImageCover src={c.image} alt={c.name} className="h-full w-full" fallback={c.name} /></div><div className="p-5"><h3 className="font-display text-lg font-bold flex items-center gap-2"><Building2 size={18} className="text-royal-500" /> {c.name}</h3><p className="mt-1 text-sm text-slate-500">{c.address || c.city}</p><div className="mt-3 flex flex-wrap gap-1.5">{c.facilities?.slice(0, 4).map((f) => <span key={f} className="chip !text-[10px]">{f}</span>)}</div></div></Card>
              ))}
            </div>
            <h2 className="mt-10 font-display text-2xl font-bold">Academic programmes</h2>
            <div className="mt-4 space-y-3">
              {programs.data?.items.map((p) => (
                <Card key={p._id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg font-bold">{p.name}</h3><Badge tone="royal">{p.degree}</Badge></div><p className="mt-1 text-sm text-slate-500">{p.field} • {p.durationYears} years • {p.language}</p></div>
                  <div className="flex items-center gap-4"><span className="font-display text-xl font-bold">{money(p.tuitionPerYear, p.currency)}<span className="text-xs font-normal text-slate-500"> / year</span></span><Link to={`/admission-apply?program=${p._id}&university=${data._id}`}><Button size="sm">{t('offline.applyAdmission')}</Button></Link></div>
                </Card>
              ))}
            </div>
          </div>
          <aside className="space-y-5">
            <Card className="p-6"><h3 className="font-display text-lg font-bold">At a glance</h3><div className="mt-4 space-y-3 text-sm"><p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Globe2 size={16} className="text-royal-500" /> {data.country}</p><p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><BadgeCheck size={16} className="text-emerald-500" /> {data.accreditation || 'Accredited institution'}</p><p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><CalendarDays size={16} className="text-gold-500" /> Founded {data.founded || '—'}</p></div><Link to="/admission-apply" className="mt-5 block"><Button full>Apply now <ArrowRight size={16} /></Button></Link></Card>
            <div className="grid grid-cols-2 gap-4"><StatCard label="Programmes" value={programs.data?.items.length || 0} icon={Globe2} /><StatCard label="Campuses" value={campuses.data?.items.length || 0} icon={Building2} tone="gold" /></div>
          </aside>
        </div>
      </div>
    </>
  );
}
