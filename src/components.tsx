import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock3,
  CloudUpload,
  Download,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  PencilLine,
  Plus,
  Scale,
  ScrollText,
  Settings,
  ShieldAlert,
  Square,
  Upload,
  X,
} from 'lucide-react';
import type { ComponentType, InputHTMLAttributes, PropsWithChildren, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { format } from 'date-fns';
import { useAuthStore, useCaseStore } from './store';
import { getInitials, getRoleLabel } from './lib';

export const cn = (...values: Array<string | false | undefined | null>) => values.filter(Boolean).join(' ');

export function AppButton({ children, variant = 'primary', className, type = 'button', disabled, onClick }: PropsWithChildren<{ variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success'; className?: string; type?: 'button' | 'submit'; disabled?: boolean; onClick?: () => void }>) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-indigo/30 disabled:cursor-not-allowed disabled:opacity-50';
  const styles: Record<string, string> = {
    primary: 'bg-brand-indigo text-white shadow-soft hover:bg-brand-indigo/95',
    secondary: 'bg-slate-100 text-brand-text hover:bg-slate-200',
    outline: 'border border-brand-border bg-white text-brand-text hover:border-brand-indigo/30 hover:bg-brand-surface',
    ghost: 'text-zinc-700 hover:bg-zinc-100',
    danger: 'bg-brand-rose text-white hover:brightness-95',
    success: 'bg-brand-emerald text-white hover:brightness-95',
  };
  return (
    <button type={type} className={cn(base, styles[variant], className)} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

export function Card({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('rounded-2xl border border-brand-border bg-white shadow-soft transition hover:shadow-md', className)}>{children}</div>;
}

export function CardHeader({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('border-b border-brand-border px-5 py-4', className)}>{children}</div>;
}

export function CardBody({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>;
}

export function Badge({ children, tone = 'slate', className }: PropsWithChildren<{ tone?: 'slate' | 'indigo' | 'saffron' | 'emerald' | 'amber' | 'rose' | 'zinc' | 'mint'; className?: string }>) {
  const palette: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-700',
    indigo: 'bg-indigo-100 text-indigo-700',
    saffron: 'bg-orange-100 text-orange-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-700',
    zinc: 'bg-zinc-100 text-zinc-700',
    mint: 'bg-emerald-50 text-emerald-700',
  };
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', palette[tone], className)}>{children}</span>;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/10', props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/10', props.className)} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn('w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/10', props.className)} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-shimmer rounded-xl bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-100 bg-[length:200%_100%]', className)} />;
}

export function Dialog({ open, title, description, onClose, children }: PropsWithChildren<{ open: boolean; title: string; description?: string; onClose: () => void }>) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={onClose}>
      <div className="w-full max-w-xl rounded-3xl bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-brand-border px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-brand-text">{title}</h3>
            {description ? <p className="mt-1 text-sm text-zinc-500">{description}</p> : null}
          </div>
          <button className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({ title, value, tone = 'indigo', helper }: { title: string; value: ReactNode; tone?: 'indigo' | 'amber' | 'emerald' | 'rose'; helper?: string }) {
  const tones = { indigo: 'from-indigo-50 to-white', amber: 'from-amber-50 to-white', emerald: 'from-emerald-50 to-white', rose: 'from-rose-50 to-white' };
  return (
    <Card className={cn('bg-gradient-to-br', tones[tone])}>
      <CardBody>
        <div className="text-sm font-medium text-zinc-500">{title}</div>
        <div className="mt-2 text-3xl font-semibold tracking-tight text-brand-text">{value}</div>
        {helper ? <div className="mt-2 text-sm text-zinc-500">{helper}</div> : null}
      </CardBody>
    </Card>
  );
}

export function TopBar({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="sticky top-0 z-30 border-b border-brand-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.24em] text-zinc-500">NyaayaSetu</div>
          <h1 className="mt-1 text-lg font-semibold text-brand-text">{title}</h1>
          {subtitle ? <p className="text-sm text-zinc-500">{subtitle}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          {action}
          {user ? <Badge tone="indigo">{getRoleLabel(user.role)}</Badge> : null}
          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-brand-border bg-white px-3 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-indigo text-xs font-bold text-white">{getInitials(user.name)}</div>
              <div className="hidden sm:block">
                <div className="text-sm font-medium text-brand-text">{user.name}</div>
                <div className="text-xs text-zinc-500">Last updated just now</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const role = user?.role ?? 'Admin';
  const pendingCount = useCaseStore((state) => state.cases.reduce((total, caseItem) => total + caseItem.directives.filter((directive) => directive.status === 'pending').length, 0));
  const flaggedCount = useCaseStore((state) => state.cases.reduce((total, caseItem) => total + caseItem.directives.filter((directive) => directive.status === 'flagged').length, 0));

  const navItems = useMemo(() => {
    const base = [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/upload', icon: Upload, label: 'Upload Judgment' },
      { to: '/cases', icon: FolderOpen, label: 'All Cases' },
      { to: '/settings', icon: Settings, label: 'Settings' },
    ];
    if (role === 'Admin') {
      return [
        ...base.slice(0, 3),
        { to: '/verify/verify-queue', icon: CheckSquare, label: 'Verify Queue', count: pendingCount },
        { to: '/appeal-tracker', icon: Clock3, label: 'Appeal Tracker', count: flaggedCount },
        { to: '/audit-log', icon: ScrollText, label: 'Audit Log' },
        base[3],
      ];
    }
    if (role === 'Legal Cell Officer') {
      return [base[0], { to: '/appeal-tracker', icon: Clock3, label: 'Appeal Tracker', count: flaggedCount }, base[2], base[3]];
    }
    if (role === 'Verification Officer') {
      return [base[0], { to: '/verify/queue', icon: CheckSquare, label: 'Verify Queue', count: pendingCount }, base[2], base[3]];
    }
    return [base[0], base[2], base[3]];
  }, [flaggedCount, pendingCount, role]);

  return (
    <aside className={cn('no-print flex h-screen flex-col border-r border-indigo-950/30 bg-brand-indigoDark text-white transition-all duration-200', collapsed ? 'w-16' : 'w-60')}>
      <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-xl">⚖️</div>
          {!collapsed ? (
            <div>
              <div className="text-sm font-semibold tracking-wide">NyaayaSetu</div>
              <div className="text-xs text-white/65">Compliance orchestration</div>
            </div>
          ) : null}
        </div>
        <button className="rounded-xl p-2 text-white/70 transition hover:bg-white/10 hover:text-white" onClick={onToggle} aria-label="Toggle sidebar">
          <PanelLeft className={cn('h-4 w-4 transition', collapsed ? 'rotate-180' : '')} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                  isActive ? 'border-l-4 border-brand-saffron bg-white/10 text-white' : 'border-l-4 border-transparent text-white/80 hover:bg-white/5 hover:text-white',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed ? <span className="flex-1">{item.label}</span> : null}
              {!collapsed && 'count' in item && item.count ? <Badge tone="amber">{item.count}</Badge> : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        {user ? (
          <div className={cn('rounded-2xl bg-white/8 p-3', collapsed ? 'text-center' : '')}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-brand-indigoDark">{getInitials(user.name)}</div>
              {!collapsed ? (
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{user.name}</div>
                  <div className="truncate text-xs text-white/65">{getRoleLabel(user.role)}</div>
                </div>
              ) : null}
            </div>
            {!collapsed ? (
              <div className="mt-3 flex items-center gap-2">
                <Badge tone="saffron">{user.role}</Badge>
                <AppButton variant="ghost" className="ml-auto !px-3 !py-2 !text-white" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                </AppButton>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export function AppShell({ children }: PropsWithChildren) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex min-h-screen bg-brand-surface text-brand-text">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <TopBar
          title="Government compliance command center"
          subtitle="Turning judgments into action plans across departments"
          action={<div className="hidden items-center gap-2 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-zinc-600 lg:flex"><Bell className="h-4 w-4 text-brand-saffron" />Live updates enabled</div>}
        />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  );
}

export function FullScreenTopBar({ title, progress, backTo }: { title: string; progress?: string; backTo?: string }) {
  return (
    <div className="sticky top-0 z-30 border-b border-brand-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 lg:px-6">
        <NavLink to={backTo ?? '/dashboard'} className="inline-flex items-center gap-2 rounded-xl border border-brand-border bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50">
          <ArrowLeft className="h-4 w-4" />
          Back
        </NavLink>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Verification workspace</div>
          <div className="truncate text-lg font-semibold text-brand-text">{title}</div>
        </div>
        {progress ? <Badge tone="indigo">{progress}</Badge> : null}
      </div>
    </div>
  );
}

export function SectionTitle({ title, action, description }: { title: string; action?: ReactNode; description?: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-brand-text">{title}</h2>
        {description ? <p className="mt-1 text-sm text-zinc-500">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const lower = status.toLowerCase();
  const tone = lower.includes('overdue') || lower.includes('flagged') ? 'rose' : lower.includes('progress') ? 'amber' : lower.includes('completed') || lower.includes('verified') ? 'emerald' : 'indigo';
  return <Badge tone={tone as never}>{status}</Badge>;
}

export function ConfidenceBadge({ level }: { level: 'High' | 'Medium' | 'Low' }) {
  const tone = level === 'High' ? 'emerald' : level === 'Medium' ? 'amber' : 'rose';
  return <Badge tone={tone}>{level} confidence</Badge>;
}

export function DeadlineBadge({ date }: { date: string }) {
  return <Badge tone={new Date(date).getTime() < Date.now() ? 'rose' : 'indigo'}>{format(new Date(date), 'dd MMM yyyy')}</Badge>;
}

export function RoleChip() {
  const user = useAuthStore((state) => state.user);
  if (!user) return null;
  return <Badge tone="indigo">{getRoleLabel(user.role)}</Badge>;
}

export function InfoList({ items }: { items: Array<{ label: string; value: string }> }) {
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-brand-border bg-brand-surface px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{item.label}</dt>
          <dd className="mt-1 text-sm font-medium text-brand-text">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function IconBlock({ icon: Icon, title, description, tone = 'indigo' }: { icon: ComponentType<{ className?: string }>; title: string; description: string; tone?: 'indigo' | 'saffron' | 'emerald' | 'amber' }) {
  const palette = {
    indigo: 'bg-indigo-50 text-brand-indigo',
    saffron: 'bg-orange-50 text-brand-saffron',
    emerald: 'bg-emerald-50 text-brand-emerald',
    amber: 'bg-amber-50 text-brand-amber',
  };
  return (
    <div className="flex gap-4 rounded-2xl border border-brand-border bg-white p-4">
      <div className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', palette[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="font-semibold text-brand-text">{title}</div>
        <div className="mt-1 text-sm text-zinc-500">{description}</div>
      </div>
    </div>
  );
}

export const icons = {
  layout: LayoutDashboard,
  upload: Upload,
  verify: CheckSquare,
  cases: FolderOpen,
  appeal: Clock3,
  audit: ScrollText,
  settings: Settings,
  cloud: CloudUpload,
  file: FileText,
  check: CheckCircle2,
  warning: ShieldAlert,
  chart: BarChart3,
  download: Download,
  arrowLeft: ArrowLeft,
  pencil: PencilLine,
  plus: Plus,
  square: Square,
  bell: Bell,
  chevronDown: ChevronDown,
};