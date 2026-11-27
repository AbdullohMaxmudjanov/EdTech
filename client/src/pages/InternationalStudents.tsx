import { Link } from 'react-router-dom';
import { BookOpenCheck, FileCheck2, Globe2, Languages, MessageCircle, Plane, ShieldCheck, UploadCloud } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { useList } from '../hooks/useApi';
import type { University } from '../types';
import { Button, Card, PageHeader, SectionHeading } from '../components/ui';

const steps = [
  { icon: Globe2, title: 'Choose your destination', text: 'Compare universities, cities, programmes and tuition costs.' },
  { icon: FileCheck2, title: 'Prepare documents', text: 'Passport, transcripts, language proof and personal statement.' },
  { icon: UploadCloud, title: 'Apply online', text: 'Submit your application and track its status in real time.' },
  { icon: BookOpenCheck, title: 'Prepare for arrival', text: 'Book a room, review orientation information and plan your travel.' },
];

const documents = ['Valid passport', 'Secondary / high school certificate', 'University transcripts', 'Language proficiency proof', 'Passport photographs', 'Financial support evidence'];

export default function InternationalStudents() {
  const { t } = useLocale();
  const universities = useList<University>('intl-universities', '/universities', { limit: 4 });
  return (
    <>
      <PageHeader eyebrow="Global community" title={t('international.title')} subtitle={t('international.subtitle')} action={<Link to="/admission-apply"><Button>{t('offline.applyAdmission')}</Button></Link>} />
      <section className="container-aurelia py-14">
        <SectionHeading eyebrow="How it works" title={t('international.steps')} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Card key={s.title} className="relative p-6"><span className="absolute right-5 top-4 font-display text-4xl font-bold text-slate-100 dark:text-navy-800">0{i + 1}</span><div className="mb-4 inline-flex rounded-xl bg-royal-50 p-3 text-royal-600 dark:bg-royal-900/30 dark:text-royal-300"><s.icon size={22} /></div><h3 className="font-display text-lg font-bold">{s.title}</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{s.text}</p></Card>
          ))}
        </div>
      </section>
      <section className="bg-slate-50 py-16 dark:bg-navy-900/40">
        <div className="container-aurelia grid gap-10 lg:grid-cols-2">
          <Card className="p-8"><div className="mb-5 inline-flex rounded-xl bg-gold-50 p-3 text-gold-600 dark:bg-gold-900/30"><FileCheck2 size={24} /></div><h2 className="font-display text-2xl font-bold">{t('international.documents')}</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{documents.map((d) => <li key={d} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-500" /> {d}</li>)}</ul><p className="mt-5 text-xs text-slate-500">Requirements vary by university and programme. Always confirm the exact list with the admissions office.</p></Card>
          <Card className="p-8"><div className="mb-5 inline-flex rounded-xl bg-royal-50 p-3 text-royal-600 dark:bg-royal-900/30"><Plane size={24} /></div><h2 className="font-display text-2xl font-bold">{t('international.visa')}</h2><p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">Aurelia provides general guidance only. After your admission is approved, contact the university international office for the official visa invitation, required documents and deadlines. Rules differ by country and change over time.</p><ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300"><li>• Apply only through official government channels.</li><li>• Keep copies of all documents and your admission letter.</li><li>• Arrive early for campus orientation and registration.</li></ul></Card>
        </div>
      </section>
      <section className="container-aurelia py-16">
        <SectionHeading eyebrow="Recommended" title={t('home.universities')} action={<Link to="/universities"><Button variant="outline">{t('common.viewAll')}</Button></Link>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {universities.data?.items.map((u) => <Link key={u._id} to={`/universities/${u._id}`} className="card card-hover p-5"><p className="text-xs font-bold uppercase tracking-wider text-gold-600">{u.country}</p><h3 className="mt-2 font-display text-lg font-bold leading-snug">{u.name}</h3><p className="mt-2 text-xs text-slate-500">{u.city}</p></Link>)}
        </div>
      </section>
      <section className="container-aurelia pb-16">
        <Card className="flex flex-col items-start gap-5 bg-navy-950 p-8 text-white sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-display text-2xl font-bold">{t('international.support')}</h2><p className="mt-2 max-w-2xl text-sm text-slate-300">Admissions, accommodation, documentation and arrival questions — our support team and campus coordinators are here to help.</p></div><div className="flex flex-wrap gap-3"><Link to="/contact"><Button variant="gold"><MessageCircle size={16} /> Contact support</Button></Link><Link to="/dormitories"><Button variant="outline" className="border-white/20 text-white hover:bg-white/10"><Languages size={16} /> Accommodation</Button></Link></div></Card>
      </section>
    </>
  );
}
