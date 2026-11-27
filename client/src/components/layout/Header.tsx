import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell, ChevronDown, Globe2, GraduationCap, LogOut, Menu, Moon, Search, Sun, UserCircle2, X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocale } from '../../contexts/LocaleContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiGet } from '../../lib/api';
import { cn, initial } from '../../lib/utils';
import { Button } from '../ui';

const mainLinks = [
  { to: '/courses', key: 'nav.courses' },
  { to: '/offline-education', key: 'nav.offline' },
  { to: '/universities', key: 'nav.universities' },
  { to: '/international-students', key: 'nav.international' },
  { to: '/dormitories', key: 'nav.dormitories' },
  { to: '/student-life', key: 'nav.studentLife' },
  { to: '/scholarships', key: 'nav.scholarships' },
  { to: '/career', key: 'nav.career' },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Aurelia home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-card dark:bg-royal-600">
        <GraduationCap size={22} strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-gold-300 dark:border-navy-950" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-xl font-bold tracking-tight text-navy-900 dark:text-white">Aurelia</span>
          <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">Global education</span>
        </span>
      )}
    </Link>
  );
}

export default function Header() {
  const { t, locale, setLocale, languages } = useLocale();
  const { dark, toggle } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    apiGet<any>('/notifications/unread').then((r) => setUnread(r.data?.count || 0)).catch(() => {});
  }, [user]);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (query.trim().length < 2) { setResults([]); return; }
      apiGet<any>('/search', { q: query }).then((r) => setResults(r.results || [])).catch(() => setResults([]));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const dashboardPath = user
    ? user.role === 'admin' ? '/dashboard/admin'
      : user.role === 'teacher' ? '/dashboard/teacher'
      : user.role === 'dormitory_manager' ? '/dashboard/dormitory'
      : user.role === 'admission_manager' ? '/dashboard/admissions'
      : '/dashboard/student'
    : '/login';

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn('relative py-2 text-[13px] font-semibold transition-colors', isActive ? 'text-royal-600 dark:text-royal-300' : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-navy-800 dark:bg-navy-950/95">
      <div className="container-aurelia flex h-[72px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-5 xl:flex">
          {mainLinks.slice(0, 4).map((link) => <NavLink key={link.to} to={link.to} className={navClass}>{t(link.key)}</NavLink>)}
          <div className="group relative">
            <button className="flex items-center gap-1 py-2 text-[13px] font-semibold text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white">
              {t('nav.studentLife')} <ChevronDown size={14} />
            </button>
            <div className="invisible absolute left-0 top-full z-50 w-60 rounded-xl border border-slate-200 bg-white p-2 opacity-0 shadow-soft transition group-hover:visible group-hover:opacity-100 dark:border-navy-700 dark:bg-navy-900">
              {mainLinks.slice(4).map((link) => (
                <NavLink key={link.to} to={link.to} className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800">{t(link.key)}</NavLink>
              ))}
              <NavLink to="/about" className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800">{t('nav.about')}</NavLink>
              <NavLink to="/contact" className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800">{t('nav.contact')}</NavLink>
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="relative hidden md:block" ref={searchRef}>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('common.search')}
              className="h-9 w-44 rounded-full border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-royal-400 focus:bg-white dark:border-navy-700 dark:bg-navy-900 lg:w-56"
            />
            {searchOpen && results.length > 0 && (
              <div className="absolute right-0 top-11 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-soft dark:border-navy-700 dark:bg-navy-900">
                {results.slice(0, 7).map((r, i) => (
                  <button key={i} onClick={() => { navigate(r.href); setSearchOpen(false); setQuery(''); }} className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50 dark:border-navy-800 dark:hover:bg-navy-800">
                    <span className="chip shrink-0 !px-2 !py-0.5 !text-[10px]">{r.type}</span>
                    <span className="min-w-0"><span className="block truncate text-sm font-semibold">{r.title}</span><span className="block truncate text-xs text-slate-500">{r.subtitle}</span></span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button onClick={() => setLangOpen((v) => !v)} className="flex items-center gap-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-navy-800" title="Language">
              <Globe2 size={18} /><span className="hidden text-xs font-bold uppercase sm:inline">{locale}</span>
            </button>
            {langOpen && (
              <div className="absolute right-0 top-11 z-50 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft dark:border-navy-700 dark:bg-navy-900">
                {languages.map((lang) => (
                  <button key={lang.code} onClick={() => { setLocale(lang.code); setLangOpen(false); }} className={cn('block w-full rounded-lg px-3 py-2 text-left text-sm', locale === lang.code ? 'bg-royal-50 font-bold text-royal-600 dark:bg-royal-900/30' : 'hover:bg-slate-50 dark:hover:bg-navy-800')}>{lang.name}</button>
                ))}
              </div>
            )}
          </div>

          <button onClick={toggle} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-navy-800" title="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user && (
            <Link to="/dashboard/student/notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-navy-800">
              <Bell size={18} />
              {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{unread}</span>}
            </Link>
          )}

          {user ? (
            <div className="relative">
              <button onClick={() => setUserOpen((v) => !v)} className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-2 hover:border-royal-300 dark:border-navy-700">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-royal-600 text-[11px] font-bold text-white">{user.avatar ? <img src={user.avatar} className="h-full w-full rounded-full object-cover" alt="" /> : initial(user.name)}</span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>
              {userOpen && (
                <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft dark:border-navy-700 dark:bg-navy-900">
                  <div className="border-b border-slate-100 px-3 py-2 dark:border-navy-800">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link to={dashboardPath} onClick={() => setUserOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-navy-800">{t('nav.dashboard')}</Link>
                  <Link to="/dashboard/student/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-navy-800"><UserCircle2 size={15} /> {t('nav.myProfile')}</Link>
                  <button onClick={() => { logout(); setUserOpen(false); navigate('/'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"><LogOut size={15} /> {t('nav.logout')}</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="hidden sm:block"><Button variant="ghost" size="sm">{t('nav.login')}</Button></Link>
              <Link to="/register" className="hidden sm:block"><Button size="sm">{t('nav.register')}</Button></Link>
            </>
          )}

          <button onClick={() => setMobileOpen((v) => !v)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800 xl:hidden">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="max-h-[70vh] overflow-y-auto border-t border-slate-200 bg-white px-5 py-4 dark:border-navy-800 dark:bg-navy-950 xl:hidden">
          <div className="grid gap-1 sm:grid-cols-2">
            <NavLink to="/" onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('rounded-lg px-3 py-2.5 text-sm font-semibold', isActive ? 'bg-royal-50 text-royal-600 dark:bg-royal-900/30' : 'hover:bg-slate-50 dark:hover:bg-navy-900')}>{t('nav.home')}</NavLink>
            {[...mainLinks, { to: '/about', key: 'nav.about' }, { to: '/contact', key: 'nav.contact' }].map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('rounded-lg px-3 py-2.5 text-sm font-semibold', isActive ? 'bg-royal-50 text-royal-600 dark:bg-royal-900/30' : 'hover:bg-slate-50 dark:hover:bg-navy-900')}>{t(link.key)}</NavLink>
            ))}
          </div>
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-navy-800 sm:hidden">
            {user ? <Button variant="outline" size="sm" full onClick={() => { logout(); navigate('/'); setMobileOpen(false); }}>{t('nav.logout')}</Button> : (
              <><Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1"><Button variant="outline" size="sm" full>{t('nav.login')}</Button></Link><Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1"><Button size="sm" full>{t('nav.register')}</Button></Link></>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
