import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, GraduationCap, Lock, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { errorMessage } from '../lib/api';
import { Button, Card, Field, Input } from '../components/ui';

const demo = [
  { role: 'Administrator', email: 'admin@aurelia.edu' },
  { role: 'Student', email: 'student@aurelia.edu' },
  { role: 'Teacher', email: 'teacher@aurelia.edu' },
  { role: 'Dormitory manager', email: 'dorm@aurelia.edu' },
  { role: 'Admission manager', email: 'admission@aurelia.edu' },
];

export default function Login() {
  const { t } = useLocale();
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  const mutation = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: (user) => {
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      const from = (location.state as any)?.from;
      if (from) navigate(from);
      else navigate(user.role === 'admin' ? '/dashboard/admin' : user.role === 'teacher' ? '/dashboard/teacher' : user.role === 'dormitory_manager' ? '/dashboard/dormitory' : user.role === 'admission_manager' ? '/dashboard/admissions' : '/dashboard/student');
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (e: FormEvent) => { e.preventDefault(); mutation.mutate(); };

  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=80" alt="Campus" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950 via-navy-950/90 to-royal-900/70" />
        <div className="relative"><GraduationCap size={34} className="text-gold-300" /><h2 className="mt-8 max-w-md font-display text-4xl font-bold leading-tight">One account. Every step of your education.</h2><p className="mt-4 max-w-md text-slate-300">Courses, admissions, accommodation, scholarships and careers — connected in one international ecosystem.</p></div>
        <div className="relative rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur"><p className="text-xs font-bold uppercase tracking-widest text-gold-300">{t('auth.demoAccounts')}</p><p className="mt-2 text-sm text-slate-300">Password for all demo accounts: <span className="font-mono font-bold text-white">Aurelia2026!</span></p></div>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <p className="eyebrow mb-2">Welcome to Aurelia</p>
          <h1 className="font-display text-4xl font-bold text-navy-900 dark:text-white">{t('auth.loginTitle')}</h1>
          <p className="mt-2 text-slate-500">{t('auth.loginSubtitle')}</p>
          <Card className="mt-8 p-7">
            <form onSubmit={submit} className="space-y-5">
              <Field label={t('common.email')} required><div className="relative"><Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10" autoComplete="email" /></div></Field>
              <Field label={t('common.password')} required><div className="relative"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-10 pr-10" autoComplete="current-password" /><button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></Field>
              <Button type="submit" full size="lg" loading={mutation.isPending}>{t('nav.login')} <ArrowRight size={17} /></Button>
            </form>
          </Card>
          <p className="mt-5 text-center text-sm text-slate-500">{t('auth.noAccount')} <Link to="/register" className="font-bold text-royal-600 hover:underline dark:text-royal-300">{t('nav.register')}</Link></p>
          <div className="mt-8 rounded-xl border border-slate-200 p-4 dark:border-navy-800">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Quick demo access</p>
            <div className="flex flex-wrap gap-2">{demo.map((d) => <button key={d.email} onClick={() => { setEmail(d.email); setPassword('Aurelia2026!'); }} className="chip hover:border-royal-400 hover:text-royal-600 dark:hover:text-royal-300">{d.role}</button>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
