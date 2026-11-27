import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Award, BriefcaseBusiness, Check, FileText, Globe2, Plus, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useDetail, useList } from '../hooks/useApi';
import { apiPatch, apiPut, errorMessage } from '../lib/api';
import { formatDate } from '../lib/utils';
import type { Certificate, Resume } from '../types';
import { Badge, Button, Card, ErrorState, Field, Input, Spinner, Textarea } from '../components/ui';

const emptyResume: Resume = { summary: '', experience: [], education: [], languages: [], certifications: [], portfolioUrl: '', skills: [] };

export default function StudentProfile() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const profile = useDetail<any>('my-profile', '/profile');
  const resume = useDetail<any>('my-resume', '/careers/resume', user?.role === 'student');
  const certificates = useList<Certificate>('my-certificates', '/careers/certificates', undefined, user?.role === 'student');

  const [tab, setTab] = useState('personal');
  const [form, setForm] = useState({ phone: '', nationality: '', passportNumber: '', address: '', bio: '', skills: '' });
  const [cv, setCv] = useState<Resume>(emptyResume);

  useEffect(() => {
    const p = profile.data?.data;
    if (p?.student) {
      setForm({
        phone: p.user?.phone || '',
        nationality: p.student.nationality || '',
        passportNumber: p.student.passportNumber || '',
        address: p.student.address || '',
        bio: p.student.bio || '',
        skills: (p.student.skills || []).join(', '),
      });
    }
  }, [profile.data]);

  useEffect(() => {
    const r = resume.data?.data;
    if (r) setCv({ ...emptyResume, ...r });
  }, [resume.data]);

  const saveProfile = useMutation({
    mutationFn: () => apiPatch('/profile', {
      phone: form.phone, nationality: form.nationality, passportNumber: form.passportNumber,
      address: form.address, bio: form.bio, skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      locale: user?.locale || 'en',
    }),
    onSuccess: () => { toast.success('Profile saved'); qc.invalidateQueries({ queryKey: ['my-profile'] }); refresh(); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const saveResume = useMutation({
    mutationFn: () => apiPut('/careers/resume', { ...cv, skills: (cv.skills || []).filter(Boolean) }),
    onSuccess: () => toast.success('Resume saved'),
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (profile.isLoading) return <Spinner />;
  if (profile.isError) return <ErrorState message={profile.error?.message || 'Unable to load profile'} onRetry={() => profile.refetch()} />;

  const student = profile.data?.data?.student;

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-royal-600 font-display text-2xl font-bold text-white">
          {(user?.name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </div>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold">{user?.name}</h2>
          <p className="text-sm text-slate-500">{user?.email} · {user?.role?.replace('_', ' ')}</p>
          {student?.studentId && <p className="mt-1 text-xs font-semibold text-royal-600 dark:text-royal-300">Student ID: {student.studentId} · {student.status}</p>}
        </div>
        <div className="flex gap-2"><Badge tone="royal">{student?.gpa ? `GPA ${student.gpa}` : 'Profile'}</Badge>{student?.nationality && <Badge tone="gold">{student.nationality}</Badge>}</div>
      </Card>

      <div className="flex gap-2 border-b border-slate-200 dark:border-navy-800">
        {[{ id: 'personal', label: 'Personal details' }, { id: 'resume', label: 'CV / resume' }, { id: 'certificates', label: 'Certificates' }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold ${tab === t.id ? 'border-royal-500 text-royal-600 dark:text-royal-300' : 'border-transparent text-slate-500'}`}>{t.label}</button>
        ))}
      </div>

      {tab === 'personal' && (
        <Card className="p-6">
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); saveProfile.mutate(); }} className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Nationality"><Input value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} /></Field>
            <Field label="Passport number"><Input value={form.passportNumber} onChange={(e) => setForm({ ...form, passportNumber: e.target.value })} /></Field>
            <Field label="Address"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
            <Field label="Skills" hint="Comma-separated"><Input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="Python, SQL, Design" /></Field>
            <Field label="Bio"><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
            <div className="sm:col-span-2"><Button type="submit" loading={saveProfile.isPending}><Save size={16} /> Save profile</Button></div>
          </form>
        </Card>
      )}

      {tab === 'resume' && (
        <Card className="p-6">
          {resume.isLoading ? <Spinner /> : (
            <div className="space-y-6">
              <Field label="Professional summary"><Textarea value={cv.summary || ''} onChange={(e) => setCv({ ...cv, summary: e.target.value })} /></Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Skills" hint="Comma-separated"><Input value={(cv.skills || []).join(', ')} onChange={(e) => setCv({ ...cv, skills: e.target.value.split(',').map((s) => s.trim()) })} /></Field>
                <Field label="Languages" hint="Comma-separated"><Input value={(cv.languages || []).join(', ')} onChange={(e) => setCv({ ...cv, languages: e.target.value.split(',').map((s) => s.trim()) })} /></Field>
                <Field label="Portfolio URL"><Input value={cv.portfolioUrl || ''} onChange={(e) => setCv({ ...cv, portfolioUrl: e.target.value })} placeholder="https://…" /></Field>
                <Field label="Certifications" hint="Comma-separated"><Input value={(cv.certifications || []).join(', ')} onChange={(e) => setCv({ ...cv, certifications: e.target.value.split(',').map((s) => s.trim()) })} /></Field>
              </div>
              {[
                { key: 'experience' as const, icon: BriefcaseBusiness, fields: ['company', 'role', 'period', 'description'] },
                { key: 'education' as const, icon: Globe2, fields: ['school', 'degree', 'period'] },
              ].map((section) => (
                <div key={section.key}>
                  <div className="mb-3 flex items-center justify-between"><h3 className="font-display text-lg font-bold capitalize flex items-center gap-2"><section.icon size={18} /> {section.key}</h3><Button size="sm" variant="outline" onClick={() => setCv({ ...cv, [section.key]: [...(cv[section.key] || []), section.key === 'experience' ? { company: '', role: '', period: '', description: '' } : { school: '', degree: '', period: '' }] as any })}><Plus size={14} /> Add</Button></div>
                  <div className="space-y-3">
                    {(cv[section.key] || []).map((item: any, i: number) => (
                      <div key={i} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2 dark:border-navy-800">
                        {section.fields.map((f) => <Input key={f} value={item[f] || ''} placeholder={f} onChange={(e) => {
                          const list = [...(cv[section.key] as any[])];
                          list[i] = { ...list[i], [f]: e.target.value };
                          setCv({ ...cv, [section.key]: list } as Resume);
                        }} />)}
                        <button onClick={() => setCv({ ...cv, [section.key]: (cv[section.key] as any[]).filter((_, j) => j !== i) } as Resume)} className="flex items-center gap-1 text-xs text-rose-500 sm:col-span-2"><X size={13} /> Remove</button>
                      </div>
                    ))}
                    {!(cv[section.key] || []).length && <p className="text-sm text-slate-500">No entries yet.</p>}
                  </div>
                </div>
              ))}
              <Button loading={saveResume.isPending} onClick={() => saveResume.mutate()}><Check size={16} /> Save resume</Button>
            </div>
          )}
        </Card>
      )}

      {tab === 'certificates' && (
        <Card className="p-6">
          {certificates.isLoading ? <Spinner /> : certificates.data?.items.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {certificates.data.items.map((c) => <div key={c._id} className="rounded-xl border border-gold-200 bg-gold-50/50 p-5 dark:border-gold-900/40 dark:bg-gold-900/10"><Award size={22} className="mb-2 text-gold-600" /><p className="font-bold">{c.title}</p><p className="mt-1 font-mono text-xs text-slate-500">{c.credentialId}</p><p className="mt-2 text-xs text-slate-500">Issued {formatDate(c.issuedAt)}</p></div>)}
            </div>
          ) : <p className="flex items-center gap-2 text-sm text-slate-500"><FileText size={16} /> No certificates yet. Complete a course to earn one.</p>}
        </Card>
      )}
    </div>
  );
}
