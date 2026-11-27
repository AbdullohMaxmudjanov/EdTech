import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { BedDouble, CalendarDays, CheckCircle2, Clock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useToast } from '../contexts/ToastContext';
import { useDetail, useList } from '../hooks/useApi';
import { apiPost, errorMessage } from '../lib/api';
import { formatDate, money, titleCase } from '../lib/utils';
import type { Room } from '../types';
import { BackLink, Badge, Button, Card, ErrorState, Field, ImageCover, Input, Modal, Select, Spinner, StatusBadge } from '../components/ui';

export default function DormitoryDetails() {
  const { id } = useParams();
  const { t } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [duration, setDuration] = useState(9);

  const dorm = useDetail<any>(`dormitory-${id}`, `/dormitories/${id}`);
  const rooms = useList<Room>('rooms', '/rooms', { dormitory: id, limit: 100 });
  const data = dorm.data?.data;

  const reserve = useMutation({
    mutationFn: () => apiPost('/reservations', { room: selected!._id, checkIn, durationMonths: duration }),
    onSuccess: () => { toast.success('Room request submitted. Our accommodation team will review it.'); setSelected(null); qc.invalidateQueries({ queryKey: ['rooms'] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (dorm.isLoading) return <Spinner />;
  if (dorm.isError || !data) return <div className="container-aurelia py-12"><ErrorState message="Dormitory not found" /></div>;

  return (
    <>
      <section className="relative h-[360px] bg-navy-950 text-white">
        {data.images?.[0] && <ImageCover src={data.images[0]} alt={data.name} className="absolute inset-0 h-full w-full opacity-55" fallback={data.name} />}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
        <div className="container-aurelia relative flex h-full flex-col justify-end pb-9">
          <BackLink to="/dormitories" label={t('common.back')} />
          <div className="flex flex-wrap gap-2"><Badge tone="gold">Student residence</Badge>{data.university && <Badge tone="royal">{typeof data.university === 'object' ? data.university.name : 'University'}</Badge>}</div>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">{data.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-slate-300"><MapPin size={16} /> {data.address || 'On campus'}</p>
        </div>
      </section>
      <div className="container-aurelia grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
        <div>
          <Card className="p-7"><h2 className="font-display text-2xl font-bold">{t('common.description')}</h2><p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">{data.description}</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{data.facilities?.map((f: string) => <p key={f} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><CheckCircle2 size={16} className="text-emerald-500" /> {f}</p>)}</div></Card>
          <h2 className="mt-10 font-display text-2xl font-bold">{t('dormitories.rooms')}</h2>
          <p className="mt-1 text-sm text-slate-500">Availability is updated automatically. We never sell more places than a room can hold.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {rooms.isLoading ? <Spinner /> : rooms.data?.items.map((room) => {
              const available = Math.max(0, (room.capacity || 0) - (room.occupied || 0));
              return (
                <Card key={room._id} className="p-5">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-lg font-bold">Room {room.roomNumber}</h3><p className="text-xs text-slate-500">Floor {room.floor} • {titleCase(room.type)}</p></div><Badge tone={available ? 'emerald' : 'rose'}>{available ? `${available} left` : 'Full'}</Badge></div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{room.description}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-slate-500"><span className="flex items-center gap-1"><Users size={14} /> {room.capacity} beds</span><span className="flex items-center gap-1"><BedDouble size={14} /> {room.occupied || 0} booked</span></div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-navy-800"><span className="font-display text-xl font-bold">{money(room.pricePerMonth, room.currency)}<span className="text-xs font-normal text-slate-500"> {t('common.perMonth')}</span></span><Button size="sm" disabled={!available} onClick={() => setSelected(room)}>{t('dormitories.reserve')}</Button></div>
                </Card>
              );
            })}
          </div>
        </div>
        <aside className="space-y-5">
          <Card className="p-6"><h3 className="font-display text-lg font-bold">House rules</h3><ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">{(data.rules || ['Respect your roommates and shared spaces.']).map((r: string) => <li key={r} className="flex gap-2"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-gold-500" /> {r}</li>)}</ul></Card>
          <Card className="p-6"><h3 className="font-display text-lg font-bold">Good to know</h3><div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300"><p className="flex gap-2"><Clock size={16} className="text-royal-500" /> Requests are reviewed by the accommodation team.</p><p className="flex gap-2"><CalendarDays size={16} className="text-royal-500" /> Move-in dates are flexible within the term.</p><p className="flex gap-2"><ShieldCheck size={16} className="text-emerald-500" /> All payments are simulated — no real money is charged.</p></div></Card>
        </aside>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Request room ${selected?.roomNumber || ''}`} footer={<><Button variant="outline" onClick={() => setSelected(null)}>{t('common.cancel')}</Button><Button loading={reserve.isPending} onClick={() => {
        if (!user) { window.location.assign('/login'); return; }
        reserve.mutate();
      }}>{t('common.submit')}</Button></>}>
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-navy-800"><p className="font-bold">{selected?.type} room • {money(selected?.pricePerMonth, selected?.currency)} / month</p><p className="mt-1 text-xs text-slate-500">Estimated total: {money((selected?.pricePerMonth || 0) * duration)} for {duration} months (simulated)</p></div>
          <Field label={t('form.checkIn')} required><Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></Field>
          <Field label={t('form.months')} required><Select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>{[3, 6, 9, 12].map((m) => <option key={m} value={m}>{m} months</option>)}</Select></Field>
          <p className="text-xs text-slate-500">Submitting does not charge you. This is a demonstration of the reservation workflow.</p>
        </div>
      </Modal>
    </>
  );
}
