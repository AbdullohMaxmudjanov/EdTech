import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useList } from '../hooks/useApi';
import { apiPost, errorMessage } from '../lib/api';
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from '../components/ui';

export default function Contact() {
  const { t } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ to: '', subject: '', body: '', name: '', email: '' });
  const contacts = useList<any>('contacts-public', '/teachers', { limit: 5 });
  const send = useMutation({
    mutationFn: () => {
      if (!user) throw new Error('Sign in to send a message through Aurelia');
      return apiPost('/messages', { to: form.to, subject: form.subject, body: `[${form.name} — ${form.email}] ${form.body}` });
    },
    onSuccess: () => { toast.success('Your message has been sent'); setForm({ ...form, subject: '', body: '' }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <>
      <PageHeader eyebrow="We are here to help" title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <div className="container-aurelia grid gap-8 py-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <Card className="p-7">
            <h2 className="font-display text-2xl font-bold">Student support</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">Questions about admissions, courses, accommodation or scholarships? Reach out and our team will point you in the right direction.</p>
            <div className="mt-6 space-y-4 text-sm">
              <p className="flex items-start gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-royal-500" /><span><span className="block font-semibold">Email</span><span className="text-slate-500">support@aurelia.edu</span></span></p>
              <p className="flex items-start gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-royal-500" /><span><span className="block font-semibold">Phone</span><span className="text-slate-500">+44 20 7946 0100</span></span></p>
              <p className="flex items-start gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-royal-500" /><span><span className="block font-semibold">Office</span><span className="text-slate-500">12 Regent Street, London, United Kingdom</span></span></p>
              <p className="flex items-start gap-3"><Clock size={18} className="mt-0.5 shrink-0 text-royal-500" /><span><span className="block font-semibold">Hours</span><span className="text-slate-500">Monday–Friday, 09:00–18:00 (GMT)</span></span></p>
            </div>
          </Card>
          <Card className="bg-navy-950 p-7 text-white"><MessageCircle size={24} className="mb-3 text-gold-300" /><h3 className="font-display text-xl font-bold">Already a student?</h3><p className="mt-2 text-sm text-slate-300">Use the in-platform messaging system to contact your teachers and coordinators directly.</p></Card>
        </div>
        <Card className="p-7">
          <h2 className="font-display text-2xl font-bold">{t('contact.sendMessage')}</h2>
          <p className="mt-1 text-sm text-slate-500">Select a faculty contact from the directory and send your question.</p>
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2"><Field label={t('common.name')} required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" /></Field><Field label={t('common.email')} required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></Field></div>
            <Field label="Recipient" required><Select value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}><option value="">Select a contact</option>{contacts.isLoading ? <option>Loading…</option> : contacts.data?.items.map((u) => <option key={u._id} value={u.user?._id || u._id}>{u.user?.name || u.name || 'Faculty contact'}</option>)}</Select></Field>
            <Field label={t('common.subject')} required><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" /></Field>
            <Field label={t('common.message')} required><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write your message…" className="min-h-[160px]" /></Field>
            <Button full size="lg" loading={send.isPending} disabled={!form.to || !form.subject || !form.body} onClick={() => {
              if (!user) { toast.error('Sign in to send a message through Aurelia'); navigate('/login', { state: { from: '/contact' } }); return; }
              send.mutate();
            }}>{t('contact.sendMessage')} <Send size={17} /></Button>
            <p className="text-center text-xs text-slate-500">Messages are stored in the platform. Please do not include sensitive personal data. {!user && 'Sign in is required to send.'}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
