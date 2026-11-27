import {
  AlertCircle, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Loader2, Search, X,
  type LucideIcon,
} from 'lucide-react';
import {
  forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode,
  type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { cn, statusTone } from '../../lib/utils';

/* ---------- Button ---------- */
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'navy' | 'gold' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: LucideIcon;
  full?: boolean;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon: Icon, full, className, children, disabled, ...props }, ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        `btn-${variant}`,
        size === 'sm' && 'px-3.5 py-2 text-xs',
        size === 'lg' && 'px-7 py-3.5 text-base',
        full && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
});

/* ---------- Card ---------- */
export function Card({ children, className, hover }: { children: ReactNode; className?: string; hover?: boolean }) {
  return <div className={cn('card', hover && 'card-hover', className)}>{children}</div>;
}

/* ---------- Badge ---------- */
export function Badge({ children, tone = 'slate', className }: { children: ReactNode; tone?: 'slate' | 'amber' | 'emerald' | 'rose' | 'royal' | 'gold'; className?: string }) {
  const tones: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    royal: 'bg-royal-50 text-royal-700 dark:bg-royal-900/30 dark:text-royal-300',
    gold: 'bg-gold-50 text-gold-700 dark:bg-gold-900/30 dark:text-gold-300',
  };
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide', tones[tone], className)}>{children}</span>;
}

export function StatusBadge({ status }: { status?: string }) {
  return <Badge tone={statusTone(status) as any}>{(status || 'unknown').replace(/_/g, ' ')}</Badge>;
}

/* ---------- Feedback states ---------- */
export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <Loader2 className="animate-spin text-royal-500" size={30} />
      <span className="text-sm font-medium">{label || 'Loading…'}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon = Search, title, description, action }: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-navy-700">
      <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400 dark:bg-navy-800"><Icon size={26} /></div>
      <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-12 text-center dark:border-rose-900/40 dark:bg-rose-950/20">
      <AlertCircle className="mb-3 text-rose-500" size={28} />
      <p className="font-semibold text-rose-700 dark:text-rose-300">{message}</p>
      {onRetry && <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

/* ---------- Headings ---------- */
export function SectionHeading({ eyebrow, title, subtitle, center, action }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean; action?: ReactNode }) {
  return (
    <div className={cn('mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', center && 'sm:flex-col sm:items-center sm:text-center')}>
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="border-b border-slate-200 bg-gradient-to-br from-navy-50 to-white py-12 dark:border-navy-800 dark:from-navy-900 dark:to-navy-950 sm:py-16">
      <div className="container-aurelia flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fade-up">
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h1 className="font-display text-4xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 max-w-3xl text-base text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'royal' }: { label: string; value: string | number; hint?: string; icon?: LucideIcon; tone?: 'royal' | 'gold' | 'emerald' | 'navy' }) {
  const tones = {
    royal: 'bg-royal-50 text-royal-600 dark:bg-royal-900/30 dark:text-royal-300',
    gold: 'bg-gold-50 text-gold-600 dark:bg-gold-900/30 dark:text-gold-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
    navy: 'bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-slate-200',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-navy-900 dark:text-white">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {Icon && <div className={cn('rounded-xl p-2.5', tones[tone])}><Icon size={20} /></div>}
      </div>
    </Card>
  );
}

/* ---------- Form controls ---------- */
export function Field({ label, error, hint, required, children, className }: { label: string; error?: string; hint?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="label">{label}{required && <span className="ml-1 text-rose-500">*</span>}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span> : hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn('input', className)} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...props }, ref) {
  return <select ref={ref} className={cn('input', className)} {...props}>{children}</select>;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn('input min-h-[110px] resize-y', className)} {...props} />;
});

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className={cn('max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-navy-900', wide ? 'max-w-4xl' : 'max-w-lg')} onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-bold text-navy-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"><X size={19} /></button>
        </div>
        {children}
        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Pagination ---------- */
export function Pagination({ page, pages, onPage, compact }: { page: number; pages: number; onPage: (page: number) => void; compact?: boolean }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={15} /> Prev</Button>
      {!compact && Array.from({ length: Math.min(pages, 7) }, (_, i) => {
        const p = pages <= 7 ? i + 1 : Math.max(1, Math.min(page - 3 + i, pages - 6));
        return <button key={p} onClick={() => onPage(p)} className={cn('h-9 w-9 rounded-lg text-sm font-semibold', p === page ? 'bg-royal-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800')}>{p}</button>;
      })}
      <span className="text-sm text-slate-500">{page} / {pages}</span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next <ChevronRight size={15} /></Button>
    </div>
  );
}

/* ---------- Search input ---------- */
export function SearchInput({ value, onChange, placeholder, className }: { value: string; onChange: (value: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input className="input pl-10" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder || 'Search…'} />
      {value && <button onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X size={15} /></button>}
    </div>
  );
}

/* ---------- Misc ---------- */
export function BackLink({ to, label, onClick }: { to?: string; label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-royal-600 hover:underline dark:text-royal-300">
      <ArrowLeft size={16} /> {label}
    </button>
  );
}

export function NextLink({ label, onClick }: { label: string; onClick?: () => void }) {
  return <button onClick={onClick} className="inline-flex items-center gap-2 text-sm font-semibold text-royal-600 hover:underline dark:text-royal-300">{label} <ArrowRight size={16} /></button>;
}

export function ImageCover({ src, alt, className, fallback }: { src?: string; alt: string; className?: string; fallback?: string }) {
  return src ? (
    <img src={src} alt={alt} loading="lazy" className={cn('object-cover', className)} onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0'; }} />
  ) : (
    <div className={cn('flex items-center justify-center bg-gradient-to-br from-navy-700 to-royal-600 text-white/70', className)}>
      <span className="px-4 text-center font-display text-lg">{fallback || alt}</span>
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800', className)}>
      <div className="h-full rounded-full bg-gradient-to-r from-royal-500 to-gold-300 transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-navy-800">
      {tabs.map((tab) => (
        <button key={tab.id} onClick={() => onChange(tab.id)} className={cn(
          '-mb-px border-b-2 px-4 py-3 text-sm font-semibold transition',
          active === tab.id ? 'border-royal-500 text-royal-600 dark:text-royal-300' : 'border-transparent text-slate-500 hover:text-navy-800 dark:hover:text-white'
        )}>{tab.label}</button>
      ))}
    </div>
  );
}
