import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Award, BarChart3, BedDouble, BookOpen, BriefcaseBusiness, CheckCircle2, ClipboardList,
  FileText, GraduationCap, LayoutDashboard, Mail, Bell, Plus, TrendingUp, Users, Wallet,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useList } from '../hooks/useApi';
import { apiGet, apiPatch, errorMessage } from '../lib/api';
import { formatDate, money, titleCase } from '../lib/utils';
import type { Role } from '../types';
import { useQuery } from '@tanstack/react-query';
import StudentProfile from './StudentProfile';
import { Badge, Button, Card, EmptyState, ErrorState, ProgressBar, Spinner, StatCard, StatusBadge } from '../components/ui';
import { Link } from 'react-router-dom';

const COLORS = ['#3563e9', '#d9a52d', '#10b981', '#f43f5e', '#8b5cf6', '#0ea5e9'];

function useDashboard() {
  return useQuery<any>({
    queryKey: ['dashboard'],
    queryFn: async () => apiGet<any>('/dashboard'),
    staleTime: 20_000,
    retry: 1,
  });
}

function StatGrid({ stats, role }: { stats: Record<string, any>; role: Role }) {
  const common = [
    { label: 'Enrolments', value: stats.enrollments, icon: BookOpen },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2 },
    { label: 'Average progress', value: `${stats.averageProgress || 0}%`, icon: TrendingUp },
    { label: 'Attendance', value: `${stats.attendancePercent || 0}%`, icon: ClipboardList },
    { label: 'Applications', value: stats.admissions, icon: FileText },
    { label: 'Scholarships', value: stats.scholarships, icon: Award },
    { label: 'Certificates', value: stats.certificates, icon: GraduationCap },
    { label: 'Job applications', value: stats.jobApplications, icon: BriefcaseBusiness },
  ];
  const teacher = [
    { label: 'Courses', value: stats.courses, icon: BookOpen },
    { label: 'Students', value: stats.students, icon: Users },
    { label: 'Assignments', value: stats.assignments, icon: FileText },
    { label: 'Submissions', value: stats.submissions, icon: ClipboardList },
    { label: 'Pending grading', value: stats.pendingGrading, icon: BarChart3 },
    { label: 'Avg quiz score', value: `${stats.averageQuizScore || 0}%`, icon: TrendingUp },
  ];
  const admin = [
    { label: 'Students', value: stats.students, icon: Users },
    { label: 'Teachers', value: stats.teachers, icon: GraduationCap },
    { label: 'Courses', value: stats.courses, icon: BookOpen },
    { label: 'Universities', value: stats.universities, icon: GraduationCap },
    { label: 'Available rooms', value: stats.availableRooms, icon: BedDouble },
    { label: 'Pending admissions', value: stats.pendingAdmissions, icon: FileText },
    { label: 'Pending reservations', value: stats.pendingReservations, icon: BedDouble },
    { label: 'Simulated total', value: money(stats.simulatedPaymentTotal, 'USD'), icon: Wallet },
  ];
  const list = role === 'admin' ? admin : role === 'teacher' ? teacher : common;
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{list.map((s, i) => <StatCard key={s.label} {...s} tone={(['royal', 'gold', 'emerald', 'navy'] as const)[i % 4]} />)}</div>;
}

function Charts({ data, role }: { data: any; role: Role }) {
  const performance = data.performance || [];
  const pie = role === 'admin'
    ? data.applicationStatus || data.reservationStatus || []
    : Object.entries(data.stats || {}).filter(([, v]) => typeof v === 'number').slice(0, 5).map(([k, v]) => ({ name: k.replace(/([A-Z])/g, ' $1'), value: v as number }));
  const trend = data.trends?.users || data.trends?.enrollments || [];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h3 className="font-display text-lg font-bold">{role === 'admin' ? 'Growth trend (6 months)' : 'Your performance'}</h3>
        <div className="mt-5 h-64">
          {role === 'admin' && trend.length ? (
            <ResponsiveContainer width="100%" height="100%"><BarChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="value" fill="#3563e9" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          ) : performance.length ? (
            <ResponsiveContainer width="100%" height="100%"><BarChart data={performance}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey={role === 'teacher' ? 'students' : 'progress'} fill="#d9a52d" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          ) : <EmptyState icon={BarChart3} title={titleCase('no data')} description="Charts will appear as activity is recorded." />}
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-lg font-bold">{role === 'admin' ? 'Application status' : 'Activity overview'}</h3>
        <div className="mt-5 h-64">
          {pie.length ? (
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" nameKey="name" outerRadius={85} label>{pie.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
          ) : <EmptyState icon={BarChart3} title="No data yet" />}
        </div>
      </Card>
    </div>
  );
}

function StudentOverview({ data }: { data: any }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">My courses</h3><Link to="/dashboard/student/courses" className="text-xs font-bold text-royal-600 dark:text-royal-300">View all →</Link></div>
          <div className="mt-5 space-y-4">
            {(data.enrollments || []).slice(0, 4).map((e: any) => (
              <div key={e._id} className="flex items-center gap-4"><div className="h-10 w-10 shrink-0 rounded-lg bg-royal-50 dark:bg-royal-900/30" /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><p className="truncate text-sm font-bold">{e.course?.title || 'Course'}</p><StatusBadge status={e.status} /></div><ProgressBar value={e.progress} className="mt-2" /></div><span className="text-xs font-semibold text-slate-500">{e.progress}%</span></div>
            ))}
            {!data.enrollments?.length && <EmptyState icon={BookOpen} title="No courses yet" action={<Link to="/courses"><Button size="sm">Browse courses</Button></Link>} />}
          </div>
        </Card>
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Notifications</h3><div className="mt-4 space-y-3">{(data.notifications || []).slice(0, 5).map((n: any) => <div key={n._id} className="rounded-lg bg-slate-50 p-3 dark:bg-navy-800"><p className="text-sm font-semibold">{n.title}</p><p className="mt-1 line-clamp-2 text-xs text-slate-500">{n.message}</p></div>)}{!data.notifications?.length && <p className="text-sm text-slate-500">No notifications</p>}</div></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Applications</h3><div className="mt-4 space-y-3">{(data.applications || []).slice(0, 4).map((a: any) => <div key={a._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-navy-800"><span className="truncate">{a.program?.name || 'Programme'}</span><StatusBadge status={a.status} /></div>)}{!data.applications?.length && <p className="text-sm text-slate-500">No applications yet.</p>}</div></Card>
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Recommended for you</h3><div className="mt-4 space-y-3">{(data.recommendations || []).slice(0, 4).map((c: any) => <Link key={c._id} to={`/courses/${c._id}`} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm hover:border-royal-300 dark:border-navy-800"><span className="truncate font-semibold">{c.title}</span><span className="text-xs text-royal-600 dark:text-royal-300">View →</span></Link>)}</div></Card>
      </div>
    </div>
  );
}

function TeacherOverview({ data }: { data: any }) {
  return (
    <div className="space-y-6 grid gap-6 lg:grid-cols-2">
      <Card className="p-6"><h3 className="font-display text-lg font-bold">My courses</h3><div className="mt-4 space-y-3">{(data.courses || []).map((c: any) => <div key={c._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-navy-800"><span className="truncate font-semibold">{c.title}</span><Badge tone="royal">{c.enrolled || 0} students</Badge></div>)}{!data.courses?.length && <EmptyState icon={BookOpen} title="No courses assigned" />}</div></Card>
      <Card className="p-6"><h3 className="font-display text-lg font-bold">Recent submissions</h3><div className="mt-4 space-y-3">{(data.submissions || []).slice(0, 6).map((s: any) => <div key={s._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-navy-800"><span className="truncate">{s.student?.user?.name || 'Student'} — {s.assignment?.title || 'Assignment'}</span><StatusBadge status={s.status} /></div>)}{!data.submissions?.length && <p className="text-sm text-slate-500">No submissions yet.</p>}</div></Card>
    </div>
  );
}

function AdminOverview({ data }: { data: any }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Recent admission applications</h3><div className="mt-4 space-y-3">{(data.recentAdmissions || []).map((a: any) => <div key={a._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-navy-800"><span className="truncate">{a.applicant?.name || 'Applicant'} — {a.university?.name || 'University'}</span><StatusBadge status={a.status} /></div>)}{!data.recentAdmissions?.length && <p className="text-sm text-slate-500">No applications</p>}</div></Card>
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Pending room requests</h3><div className="mt-4 space-y-3">{(data.recentReservations || []).map((r: any) => <div key={r._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-navy-800"><span className="truncate">{r.student?.user?.name || 'Student'} — Room {r.room?.roomNumber || ''}</span><StatusBadge status={r.status} /></div>)}{!data.recentReservations?.length && <p className="text-sm text-slate-500">No pending requests</p>}</div></Card>
      </div>
    </div>
  );
}

function GenericSection({ section, area, data, role }: { section: string; area: string; data: any; role: Role }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');

  // All hooks are called unconditionally; queries are enabled only when needed.
  const staffCollection = ['courses', 'users', 'reservations', 'payments', 'universities', 'scholarship-applications', 'admissions', 'job-applications'].includes(section)
    && ['admin', 'dormitory', 'admissions', 'teacher'].includes(area);
  const collection = useList<any>('manage-' + section, `/${section}`, { limit: 50, ...(filter ? { status: filter } : {}) }, staffCollection);
  const notes = useList<any>('notifications', '/notifications', { limit: 50 }, section === 'notifications');
  const messages = useList<any>('messages', '/messages', { limit: 50 }, section === 'messages');
  const rooms = useList<any>('manage-rooms', '/rooms', { limit: 50 }, section === 'rooms' || section === 'dormitories');

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => apiPatch(`/${section}/${id}/status`, { status }),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries({ queryKey: ['manage-' + section] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (section === 'profile') return <StudentProfile />;

  const title = titleCase(section);
  const renderList = (items: any[], mapper: (item: any) => React.ReactNode) => items.length
    ? <div className="space-y-3">{items.map((item: any, i: number) => <div key={item._id || i}>{mapper(item)}</div>)}</div>
    : <EmptyState icon={ClipboardList} title="No data yet" />;

  let body: React.ReactNode;

  if (staffCollection) {
    body = collection.isLoading ? <Spinner /> : collection.isError ? <ErrorState message={errorMessage(collection.error)} onRetry={() => collection.refetch()} /> : (
      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h3 className="font-display text-lg font-bold">{title}</h3><span className="text-xs text-slate-500">{collection.data?.meta?.total || collection.data?.items.length || 0} records</span></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-navy-800"><tr><th className="py-3">Record</th><th>Details</th><th>Status</th><th className="text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-navy-800">
          {collection.data?.items.map((row: any) => (
            <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-navy-800/50">
              <td className="py-3 font-semibold">{row.title || row.name || row.email || row.course?.title || row.room?.roomNumber || row._id.slice(-6)}</td>
              <td className="text-xs text-slate-500">{row.email || row.company || row.user?.name || row.student?.user?.name || row.amount ? money(row.amount, row.currency) : ''} {row.createdAt ? `· ${formatDate(row.createdAt)}` : ''}</td>
              <td><StatusBadge status={row.status || (row.isActive ? 'active' : 'inactive')} /></td>
              <td className="text-right">
                {['admissions', 'reservations', 'payments', 'scholarship-applications', 'job-applications'].includes(section) && row.status && (
                  <select className="input !w-auto !py-1 !text-xs" value="" onChange={(e) => { if (e.target.value) statusMutation.mutate({ id: row._id, status: e.target.value }); }} disabled={statusMutation.isPending}>
                    <option value="">Change status…</option>
                    {section === 'admissions' ? ['pending', 'under_review', 'approved', 'rejected'] :
                      section === 'reservations' ? ['pending', 'approved', 'rejected', 'cancelled', 'completed'] :
                      section === 'payments' ? ['pending', 'paid', 'overdue', 'refunded'] :
                      section === 'scholarship-applications' ? ['pending', 'under_review', 'awarded', 'rejected'] :
                      ['submitted', 'reviewing', 'interview', 'offered', 'rejected']}
                  </select>
                )}
              </td>
            </tr>
          ))}
        </tbody></table></div>
        {!collection.data?.items.length && <EmptyState icon={ClipboardList} title="No records" />}
        {['courses', 'users', 'universities', 'reservations'].includes(section) && <div className="mt-5"><Link to={section === 'courses' ? '/courses' : section === 'universities' ? '/universities' : section === 'reservations' ? '/dormitories' : '/register'}><Button size="sm"><Plus size={15} /> Open {title}</Button></Link></div>}
      </Card>
    );
  }

  if (section === 'courses' && role === 'student') {
    body = renderList(data.enrollments || [], (e: any) => <Card key={e._id} className="flex flex-wrap items-center gap-4 p-5"><div className="min-w-0 flex-1"><p className="font-bold">{e.course?.title}</p><ProgressBar value={e.progress} className="mt-2 max-w-sm" /></div><Badge tone="royal">{e.progress}%</Badge><Link to={`/courses/${e.course?._id}`}><Button size="sm">Continue</Button></Link></Card>);
    if (!(data.enrollments || []).length) body = <EmptyState icon={BookOpen} title="No courses yet" action={<Link to="/courses"><Button size="sm">Browse courses</Button></Link>} />;
  } else if (section === 'admissions') {
    body = renderList(data.applications || [], (a: any) => <Card key={a._id} className="flex items-center justify-between gap-4 p-5"><div><p className="font-bold">{a.program?.name || 'Programme'}</p><p className="text-xs text-slate-500">{a.university?.name} · {formatDate(a.createdAt)}</p></div><div className="flex items-center gap-3"><StatusBadge status={a.status} />{a.reviewNote && <span className="text-xs text-slate-500">{a.reviewNote}</span>}</div></Card>);
    if (!(data.applications || []).length) body = <EmptyState icon={FileText} title="No applications" action={<Link to="/admission-apply"><Button size="sm">Apply now</Button></Link>} />;
  } else if (section === 'accommodation') {
    body = renderList(data.reservations || [], (r: any) => <Card key={r._id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div><p className="font-bold">{r.dormitory?.name || 'Dormitory'} — Room {r.room?.roomNumber}</p><p className="text-xs text-slate-500">Move-in {formatDate(r.checkIn)} · {r.durationMonths} months · {money(r.totalAmount, r.currency)} (simulated)</p></div><StatusBadge status={r.status} /></Card>);
    if (!(data.reservations || []).length) body = <EmptyState icon={BedDouble} title="No reservations" action={<Link to="/dormitories"><Button size="sm">Find a room</Button></Link>} />;
  } else if (section === 'scholarships') {
    body = renderList(data.scholarships || [], (s: any) => <Card key={s._id} className="flex items-center justify-between gap-4 p-5"><div><p className="font-bold">{s.scholarship?.title || 'Scholarship'}</p><p className="text-xs text-slate-500">{money(s.scholarship?.amount, s.scholarship?.currency)}</p></div><StatusBadge status={s.status} /></Card>);
    if (!(data.scholarships || []).length) body = <EmptyState icon={Award} title="No scholarship applications" action={<Link to="/scholarships"><Button size="sm">Explore scholarships</Button></Link>} />;
  } else if (section === 'career') {
    body = renderList(data.jobApps || [], (j: any) => <Card key={j._id} className="flex items-center justify-between gap-4 p-5"><div><p className="font-bold">{j.job?.title || 'Position'}</p><p className="text-xs text-slate-500">{j.job?.company}</p></div><StatusBadge status={j.status} /></Card>);
    if (!(data.jobApps || []).length) body = <EmptyState icon={BriefcaseBusiness} title="No job applications" action={<Link to="/career"><Button size="sm">Explore roles</Button></Link>} />;
  } else if (section === 'notifications') {
    body = notes.isLoading ? <Spinner /> : renderList(notes.data?.items || [], (n: any) => <Card key={n._id} className={`p-5 ${n.isRead ? '' : 'border-l-4 border-l-royal-500'}`}><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{n.title}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p><p className="mt-2 text-xs text-slate-400">{formatDate(n.createdAt)}</p></div>{n.link && <Link to={n.link} className="text-xs font-bold text-royal-600 dark:text-royal-300">Open →</Link>}</div></Card>);
    if (!notes.data?.items.length) body = <EmptyState icon={Bell} title="No notifications" />;
  } else if (section === 'messages') {
    body = messages.isLoading ? <Spinner /> : renderList(messages.data?.items || [], (m: any) => <Card key={m._id} className="p-5"><p className="font-bold">{m.subject}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{m.body}</p><p className="mt-2 text-xs text-slate-400">{formatDate(m.createdAt)}</p></Card>);
    if (!messages.data?.items.length) body = <EmptyState icon={Mail} title="No messages" />;
  } else if (section === 'calendar') {
    body = renderList(data.upcomingEvents || [], (e: any) => <Card key={e._id} className="flex items-center justify-between p-5"><div><p className="font-bold">{e.title}</p><p className="text-xs text-slate-500">{formatDate(e.start)} · {e.location || 'Campus'}</p></div><Badge tone="gold">{e.type}</Badge></Card>);
    if (!(data.upcomingEvents || []).length) body = <EmptyState icon={ClipboardList} title="No upcoming events" />;
  } else if (section === 'rooms' || section === 'dormitories') {
    body = rooms.isLoading ? <Spinner /> : renderList(rooms.data?.items || [], (r: any) => <Card key={r._id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div><p className="font-bold">Room {r.roomNumber} — {titleCase(r.type)}</p><p className="text-xs text-slate-500">{r.occupied || 0}/{r.capacity} occupied · {money(r.pricePerMonth, r.currency)}/month (simulated)</p></div><Badge tone={r.occupied < r.capacity ? 'emerald' : 'rose'}>{r.occupied < r.capacity ? 'Available' : 'Full'}</Badge></Card>);
  } else if (section === 'analytics' || section === 'reports') {
    body = <Charts data={data} role={role} />;
  } else {
    body = <EmptyState icon={LayoutDashboard} title="Section not available" description="Choose another item from the sidebar." />;
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow mb-1">{titleCase(area)} workspace</p><h2 className="font-display text-2xl font-bold">{title}</h2></div><Button variant="outline" size="sm" onClick={() => navigate(`/dashboard/${area}`)}>Back to overview</Button></div>
      {body}
    </div>
  );
}

export default function Dashboard() {
  const { area = 'student', section } = useParams();
  const { user } = useAuth();
  const { t } = useLocale();
  const query = useDashboard();

  const role: Role = area === 'admin' ? 'admin' : area === 'teacher' ? 'teacher' : area === 'dormitory' ? 'dormitory_manager' : area === 'admissions' ? 'admission_manager' : user?.role || 'student';

  if (query.isLoading) return <Spinner label={t('common.loading')} />;
  if (query.isError) return <ErrorState message={query.error?.message || t('common.error')} onRetry={() => query.refetch()} />;
  const data = query.data || {};

  if (section) return <GenericSection section={section} area={area} data={data} role={role} />;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="eyebrow mb-1">{t('dashboard.title')}</p><h2 className="font-display text-3xl font-bold text-navy-900 dark:text-white">Hello, {user?.name?.split(' ')[0]}</h2><p className="mt-1 text-sm text-slate-500">Here is what is happening in your Aurelia workspace.</p></div>
        <Link to="/dashboard/student/profile"><Button variant="outline" size="sm">My profile</Button></Link>
      </div>
      {data.empty ? <EmptyState icon={LayoutDashboard} title="Complete your profile" description="Your dashboard will populate once your student or teacher profile is ready." action={<Link to="/dashboard/student/profile"><Button size="sm">Open profile</Button></Link>} /> : (
        <>
          <StatGrid stats={data.stats || {}} role={role} />
          <Charts data={data} role={role} />
          {role === 'student' ? <StudentOverview data={data} /> : role === 'teacher' ? <TeacherOverview data={data} /> : <AdminOverview data={data} />}
          {(role === 'dormitory_manager' || role === 'admission_manager') && <GenericSection section={role === 'dormitory_manager' ? 'reservations' : 'admissions'} area={area} data={data} role={role} />}
        </>
      )}
      <p className="pt-4 text-center text-xs text-slate-400">Financial figures shown are simulated demonstration data — no real payments are processed.</p>
    </div>
  );
}
