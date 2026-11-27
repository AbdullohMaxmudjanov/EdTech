import { Compass, HeartHandshake, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { PageHeader, Card } from '../components/ui';

const values = [
  { icon: Compass, title: 'Global by design', text: 'Built for students crossing borders, with multilingual support and international partners.' },
  { icon: ShieldCheck, title: 'Integrity first', text: 'Transparent processes, honest simulated payment statuses and clear application decisions.' },
  { icon: HeartHandshake, title: 'Student-centred', text: 'Every feature follows a real step in the student journey — from admission to employment.' },
];

export default function About() {
  const { t } = useLocale();
  return (
    <>
      <PageHeader eyebrow="Our story" title={t('about.title')} subtitle={t('about.subtitle')} />
      <section className="container-aurelia grid gap-12 py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="eyebrow mb-3">{t('about.mission')}</p>
          <h2 className="font-display text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">{t('about.missionText')}</h2>
          <p className="mt-6 leading-8 text-slate-600 dark:text-slate-400">
            International education is fragmented. A student discovers a course on one site, applies through another, searches for housing elsewhere and loses track of deadlines and support. Aurelia brings these journeys together into one coherent, secure platform.
          </p>
          <p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">
            We work with universities, dormitories, scholarship providers and employers so that every stage — learning, admissions, living, financing and careers — is connected to the same student record.
          </p>
        </div>
        <div className="relative">
          <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80" alt="International students collaborating" className="h-[420px] w-full rounded-3xl object-cover shadow-soft" />
          <div className="absolute -bottom-6 -left-6 rounded-2xl bg-gold-300 px-6 py-5 text-navy-900 shadow-card">
            <p className="font-display text-3xl font-bold">90+</p><p className="text-xs font-bold uppercase tracking-wider">Countries represented</p>
          </div>
        </div>
      </section>
      <section className="bg-slate-50 py-16 dark:bg-navy-900/40">
        <div className="container-aurelia">
          <h2 className="section-title mb-8">{t('about.values')}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <Card key={v.title} className="p-7">
                <div className="mb-5 inline-flex rounded-xl bg-royal-50 p-3 text-royal-600 dark:bg-royal-900/30 dark:text-royal-300"><v.icon size={24} /></div>
                <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">{v.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">{v.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="container-aurelia py-16">
        <div className="grid gap-6 rounded-3xl bg-navy-950 p-8 text-white sm:grid-cols-3 sm:p-12">
          {[
            { label: 'Students supported', value: '48,000+' },
            { label: 'Partner institutions', value: '120+' },
            { label: 'Courses & programs', value: '1,200+' },
          ].map((s) => <div key={s.label}><Target size={22} className="mb-3 text-gold-300" /><p className="font-display text-4xl font-bold">{s.value}</p><p className="mt-1 text-sm text-slate-400">{s.label}</p></div>)}
          <div className="sm:col-span-3 flex items-center gap-2 border-t border-white/10 pt-5 text-sm text-slate-400"><Sparkles size={16} className="text-gold-300" /> One platform, the entire educational journey.</div>
        </div>
      </section>
    </>
  );
}
