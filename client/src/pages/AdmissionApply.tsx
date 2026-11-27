import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, UploadCloud } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useList } from '../hooks/useApi';
import { apiPost, errorMessage } from '../lib/api';
import type { Program, University } from '../types';
import { Button, Card, Field, Input, PageHeader, Select, Textarea } from '../components/ui';

type Doc = { type: string; name: string; url: string };

export default function AdmissionApply() {
  const { t } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const universities = useList<University>('universities-all', '/universities', { limit: 100 });
  const programs = useList<Program>('programs-all', '/programs', { limit: 100 });
  const [form, setForm] = useState({
    university: params.get('university') || '',
    program: params.get('program') || '',
    intake: 'September 2026',
    personalStatement: '',
  });
  const [docs, setDocs] = useState<Doc[]>([]);
  const [docType, setDocType] = useState('Passport');
  const [docName, setDocName] = useState('');
  const [docUrl, setDocUrl] = useState('');

  const mutation = useMutation({
    mutationFn: () => apiPost('/admissions', { ...form, documents: docs }),
    onSuccess: () => { toast.success('Application submitted. You can track its status in your dashboard.'); navigate('/dashboard/student/admissions'); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) { navigate('/login', { state: { from: '/admission-apply' } }); return; }
    mutation.mutate();
  };

  const addDoc = () => {
    if (!docName.trim() || !docUrl.trim()) { toast.error('Enter a document name and a URL or upload path'); return; }
    setDocs((prev) => [...prev, { type: docType, name: docName, url: docUrl }]);
    setDocName(''); setDocUrl('');
  };

  const filteredPrograms = form.university ? programs.data?.items.filter((p) => String(p.university) === form.university || (p.university as University)?._id === form.university) : programs.data?.items;

  return (
    <>
      <PageHeader eyebrow="Admissions" title="Apply for admission" subtitle="Complete the form below. You can review and track every application from your student dashboard." />
      <div className="container-aurelia grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <Card className="p-7">
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('form.university')} required><Select required value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value, program: '' })}><option value="">Select a university</option>{universities.data?.items.map((u) => <option key={u._id} value={u._id}>{u.name} — {u.country}</option>)}</Select></Field>
              <Field label={t('form.program')} required><Select required value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} disabled={!form.university}><option value="">{form.university ? 'Select a programme' : 'Choose a university first'}</option>{filteredPrograms?.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.degree})</option>)}</Select></Field>
            </div>
            <Field label={t('form.intake')}><Select value={form.intake} onChange={(e) => setForm({ ...form, intake: e.target.value })}>{['September 2026', 'January 2027', 'February 2027', 'October 2026'].map((x) => <option key={x}>{x}</option>)}</Select></Field>
            <Field label={t('form.statement')} hint="Tell us about your background, interests and goals (max 5000 characters)."><Textarea value={form.personalStatement} onChange={(e) => setForm({ ...form, personalStatement: e.target.value })} className="min-h-[180px]" placeholder="I am applying because…" /></Field>
            <div className="rounded-xl border border-dashed border-slate-300 p-5 dark:border-navy-700">
              <p className="flex items-center gap-2 font-bold"><UploadCloud size={18} className="text-royal-500" /> {t('form.documents')} <span className="text-xs font-normal text-slate-400">({t('common.optional')})</span></p>
              <p className="mt-1 text-xs text-slate-500">Upload files through the API (POST /api/v1/uploads) or provide a link. Document URLs are stored with your application.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-[140px_1fr_1fr_auto]"><Select value={docType} onChange={(e) => setDocType(e.target.value)}><option>Passport</option><option>Transcript</option><option>Diploma</option><option>Language certificate</option><option>Other</option></Select><Input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document name" /><Input value={docUrl} onChange={(e) => setDocUrl(e.target.value)} placeholder="/uploads/file.pdf or https://…" /><Button type="button" variant="outline" onClick={addDoc}>Add</Button></div>
              {docs.length > 0 && <ul className="mt-4 space-y-2">{docs.map((d, i) => <li key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-navy-800"><span className="flex items-center gap-2"><FileText size={14} /> {d.type}: {d.name}</span><button type="button" onClick={() => setDocs(docs.filter((_, j) => j !== i))} className="text-rose-500">Remove</button></li>)}</ul>}
            </div>
            <Button type="submit" size="lg" loading={mutation.isPending}>{t('common.submit')}</Button>
          </form>
        </Card>
        <aside className="space-y-5">
          <Card className="p-6"><h3 className="font-display text-lg font-bold">Before you apply</h3><ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">{['Choose the correct university and programme', 'Write a clear personal statement', 'Prepare your passport and transcripts', 'Track your status in the dashboard'].map((x) => <li key={x} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" /> {x}</li>)}</ul></Card>
          <Card className="p-6"><h3 className="font-display text-lg font-bold">Need guidance?</h3><p className="mt-2 text-sm text-slate-500">Read our step-by-step international student guide.</p><Link to="/international-students" className="mt-4 inline-block text-sm font-bold text-royal-600 hover:underline dark:text-royal-300">View guide →</Link></Card>
        </aside>
      </div>
    </>
  );
}
