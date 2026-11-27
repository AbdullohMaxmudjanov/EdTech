import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, Bell, BookOpen, BriefcaseBusiness, Building2, CalendarDays, ChartNoAxesCombined,
  ChevronLeft, FileText, GraduationCap, Home, LayoutDashboard, LogOut, Mail, Menu,
  MessageSquare, Settings, ShieldCheck, Users, BedDouble, Wallet, X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocale } from '../../contexts/LocaleContext';
import { cn, initial } from '../../lib/utils';
import { Button } from '../ui';
import { Logo } from './Header';

type NavItem = { path: string; key: string; icon: typeof Home };

const base: NavItem[] = [
  { path: '', key: 'dashboard.overview', icon: LayoutDashboard },
  { path: '/notifications', key: 'dashboard.notifications', icon: Bell },
  { path: '/messages', key: 'dashboard.messages', icon: MessageSquare },
  { path: '/profile', key: 'dashboard.profile', icon: Settings },
];

const byRole: Record<string, NavItem[]> = {
  student: [
    { path: '/courses', key: 'dashboard.myCourses', icon: BookOpen },
    { path: '/admissions', key: 'dashboard.admissions', icon: FileText },
    { path: '/accommodation', key: 'dashboard.accommodation', icon: BedDouble },
    { path: '/scholarships', key: 'dashboard.scholarships', icon: Award },
    { path: '/career', key: 'dashboard.career', icon: BriefcaseBusiness },
    { path: '/calendar', key: 'common.upcoming', icon: CalendarDays },
  ],
  teacher: [
    { path: '/courses', key: 'dashboard.courses', icon: BookOpen },
    { path: '/assignments', key: 'courses.assignment', icon: FileText },
    { path: '/students', key: 'dashboard.students', icon: Users },
    { path: '/analytics', key: 'dashboard.analytics', icon: ChartNoAxesCombined },
  ],
  admin: [
    { path: '/users', key: 'dashboard.users', icon: Users },
    { path: '/courses', key: 'dashboard.courses', icon: BookOpen },
    { path: '/universities', key: 'dashboard.analytics', icon: Building2 },
    { path: '/admissions', key: 'dashboard.admissions', icon: FileText },
    { path: '/reservations', key: 'dashboard.reservations', icon: BedDouble },
    { path: '/payments', key: 'dashboard.payments', icon: Wallet },
    { path: '/reports', key: 'dashboard.reports', icon: ChartNoAxesCombined },
  ],
  dormitory_manager: [
    { path: '/dormitories', key: 'dashboard.accommodation', icon: Building2 },
    { path: '/rooms', key: 'dormitories.rooms', icon: BedDouble },
    { path: '/reservations', key: 'dashboard.reservations', icon: FileText },
  ],
  admission_manager: [
    { path: '/applications', key: 'dashboard.admissions', icon: FileText },
    { path: '/universities', key: 'dashboard.analytics', icon: Building2 },
    { path: '/scholarships', key: 'dashboard.scholarships', icon: Award },
    { path: '/payments', key: 'dashboard.payments', icon: Wallet },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { t } = useLocale();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const role = user?.role || 'student';
  const area = location.pathname.split('/')[2] || 'student';
  const items = [...base, ...(byRole[role] || byRole.student)];
  const section = location.pathname.split('/')[3] || '';

  const titleKey = items.find((i) => i.path === `/${section}`)?.key || 'dashboard.title';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950">
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-navy-800 dark:bg-navy-900 lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-5 dark:border-navy-800">
          <Logo />
          <button onClick={() => setOpen(false)} className="text-slate-400 lg:hidden"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{t('nav.dashboard')}</p>
          <nav className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={`/dashboard/${area}${item.path}`}
                  end={item.path === ''}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                    isActive ? 'bg-royal-50 text-royal-700 dark:bg-royal-900/30 dark:text-royal-200' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800'
                  )}
                >
                  <Icon size={18} /> {t(item.key)}
                </NavLink>
              );
            })}
          </nav>
          <div className="mt-8 rounded-xl bg-gradient-to-br from-navy-900 to-royal-800 p-4 text-white">
            <GraduationCap size={22} className="mb-2 text-gold-300" />
            <p className="font-display text-sm font-bold">Aurelia community</p>
            <p className="mt-1 text-xs text-white/70">Learning, living and growing together.</p>
          </div>
        </div>
        <div className="border-t border-slate-200 p-3 dark:border-navy-800">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800"><Home size={18} /> {t('nav.home')}</Link>
          <button onClick={() => { logout(); navigate('/'); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"><LogOut size={18} /> {t('nav.logout')}</button>
        </div>
      </aside>

      {open && <button className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar" />}

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur dark:border-navy-800 dark:bg-navy-950/95 sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800 lg:hidden"><Menu size={20} /></button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold-600 dark:text-gold-300">{t('nav.dashboard')}</p>
              <h1 className="font-display text-xl font-bold text-navy-900 dark:text-white">{t(titleKey)}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/dashboard/student/notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800"><Bell size={19} /></Link>
            <Link to="/dashboard/student/messages" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800"><Mail size={19} /></Link>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 dark:border-navy-700">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-royal-600 text-[11px] font-bold text-white">{initial(user?.name)}</span>
              <span className="hidden text-xs font-semibold sm:block">{user?.name}</span>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
