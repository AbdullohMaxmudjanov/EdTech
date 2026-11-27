import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Send, Youtube } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import { Logo } from './Header';

const columns = [
  {
    title: 'nav.courses', links: [
      { to: '/courses', key: 'nav.courses' }, { to: '/offline-education', key: 'nav.offline' },
      { to: '/universities', key: 'nav.universities' }, { to: '/international-students', key: 'nav.international' },
    ],
  },
  {
    title: 'dashboard.accommodation', links: [
      { to: '/dormitories', key: 'nav.dormitories' }, { to: '/student-life', key: 'nav.studentLife' },
      { to: '/scholarships', key: 'nav.scholarships' }, { to: '/career', key: 'nav.career' },
    ],
  },
  {
    title: 'nav.about', links: [
      { to: '/about', key: 'nav.about' }, { to: '/contact', key: 'nav.contact' },
      { to: '/login', key: 'nav.login' }, { to: '/register', key: 'nav.register' },
    ],
  },
];

export default function Footer() {
  const { t } = useLocale();
  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="container-aurelia grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="[&_span]:text-white"><Logo /></div>
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
            Aurelia connects online learning, campus education, international admissions, student living, scholarships and careers in one place.
          </p>
          <div className="mt-6 flex gap-2">
            {[Linkedin, Instagram, Youtube, Facebook].map((Icon, i) => (
              <a key={i} href="https://example.org" target="_blank" rel="noreferrer" className="rounded-lg border border-navy-700 p-2 text-slate-400 transition hover:border-gold-300 hover:text-gold-300"><Icon size={16} /></a>
            ))}
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">{t(col.title)}</h4>
            <ul className="space-y-2.5">
              {col.links.map((link) => (
                <li key={link.to + link.key}><Link to={link.to} className="text-sm text-slate-400 transition hover:text-gold-300">{t(link.key)}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-navy-800">
        <div className="container-aurelia grid gap-6 py-8 text-sm text-slate-400 sm:grid-cols-3">
          <p className="flex items-center gap-2"><MapPin size={16} className="text-gold-300" /> 12 Regent Street, London, United Kingdom</p>
          <p className="flex items-center gap-2"><Mail size={16} className="text-gold-300" /> support@aurelia.edu</p>
          <p className="flex items-center gap-2"><Phone size={16} className="text-gold-300" /> +44 20 7946 0100</p>
        </div>
      </div>
      <div className="border-t border-navy-800 py-5">
        <div className="container-aurelia flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Aurelia Global Education. All rights reserved.</p>
          <p className="flex items-center gap-1.5"><Send size={13} /> Built for students everywhere</p>
        </div>
      </div>
    </footer>
  );
}
