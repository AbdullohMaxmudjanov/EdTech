import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { errorMessage } from '../lib/api';
import { Button, Card, Field, Input, Select } from '../components/ui';

export default function Register() {
  const { t } = useLocale();
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', phone: '', locale: 'en' });
  const [show, setShow] = useState(false);

  const mutation = useMutation({
    mutationFn: () => register({ name: form.name, email: form.email, password: form.password, phone: form.phone, locale: form.locale, role: 'student' }),
    onSuccess: (user) => { toast.success(`Welcome to Aurelia, ${user.name.split(' ')[0]}!`); navigate('/admission-apply'); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    mutation.mutate();
  };

  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-royal-800 p-12 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-royal-500/20 blur-3xl" />
        <div className="relative"><GraduationCap size={36} className="mb-8 text-gold-300" /><h2 className="max-w-md font-display text-4xl font-bold leading-tight">Start your global education journey</h2><p className="mt-4 max-w-md text-slate-300">Create a student account to apply to universities, enrol in courses, request accommodation and manage your scholarships.</p><ul className="mt-10 space-y-4">{['Apply to partner universities online', 'Learn with international educators', 'Request verified student housing', 'Track scholarships and career applications'].map((x) => <li key={x} className="flex items-center gap-3 text-sm"><CheckCircle2 size={19} className="shrink-0 text-gold-300" /> {x}</li>)}</ul></div>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <p className="eyebrow mb-2">Join the community</p>
          <h1 className="font-display text-4xl font-bold text-navy-900 dark:text-white">{t('auth.registerTitle')}</h1>
          <p className="mt-2 text-slate-500">{t('auth.registerSubtitle')}</p>
          <Card className="mt-8 p-7">
            <form onSubmit={submit} className="space-y-4">
              <Field label={t('form.name')} required><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" /></Field>
              <Field label={t('common.email')} required><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></Field>
              <div className="grid gap-4 sm:grid-cols-2"><Field label={t('common.password')} required><div className="relative"><Input type={show ? 'text' : 'password'} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" className="pr-10" /><button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></Field><Field label={t('common.confirmPassword')} required><Input type={show ? 'text' : 'password'} required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat password" /></Field></div>
              <div className="grid gap-4 sm:grid-cols-2"><Field label={t('common.phone')}><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 000 00 00" /></Field><Field label={t('common.language')}><Select value={form.locale} onChange={(e) => setForm({ ...form, locale: e.target.value })}><option value="en">English</option><option value="uz">Oʻzbekcha</option><option value="ru">Русский</option></Select></Field></div>
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-navy-800">Public registration creates a <strong>student</strong> account. Teacher and staff accounts are created by administrators.</p>
              <Button type="submit" full size="lg" loading={mutation.isPending}>{t('nav.register')} <ArrowRight size={17} /></Button>
            </form>
          </Card>
          <p className="mt-5 text-center text-sm text-slate-500">{t('auth.haveAccount')} <Link to="/login" className="font-bold text-royal-600 hover:underline dark:text-royal-300">{t('nav.login')}</Link></p>
        </div>
      </div>
    </div>
  );
}
