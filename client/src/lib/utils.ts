import clsx, { type ClassValue } from 'clsx';

export const cn = (...classes: ClassValue[]) => clsx(classes);

export const money = (amount?: number, currency = 'USD') => {
  if (amount === undefined || amount === null) return '—';
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
};

export const formatDate = (value?: string | Date, options?: Intl.DateTimeFormatOptions) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', options || { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateTime = (value?: string | Date) =>
  formatDate(value, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const titleCase = (value?: string) =>
  (value || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const initial = (name?: string) =>
  (name || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');

export const statusTone = (status?: string) => {
  const s = (status || '').toLowerCase();
  if (['approved', 'awarded', 'paid', 'active', 'completed', 'passed', 'offered'].includes(s)) return 'emerald';
  if (['pending', 'under_review', 'reviewing', 'submitted', 'interview'].includes(s)) return 'amber';
  if (['rejected', 'cancelled', 'overdue', 'dropped', 'absent'].includes(s)) return 'rose';
  return 'slate';
};

export const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const truncate = (value?: string, length = 140) =>
  value && value.length > length ? `${value.slice(0, length)}…` : value || '';
