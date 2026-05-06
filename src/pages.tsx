import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  CircleDot,
  Clock3,
  Edit3,
  Flag,
  Lock,
  Mail,
  PencilLine,
  Printer,
  Search,
  XCircle,
  Loader2,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  AppButton,
  Badge,
  Card,
  CardBody,
  CardHeader,
  ConfidenceBadge,
  Dialog,
  IconBlock,
  InfoList,
  Input,
  Select,
  SectionTitle,
  Skeleton,
  StatCard,
  StatusPill,
  Textarea,
  cn,
  icons,
} from './components';
import {
  demoUsers,
  formatDeadlineWithRelative,
  formatShortDate,
  formatShortDateTime,
  getCaseById,
  getRoleLabel,
  isOverdue,
  mockAuditLog,
  mockCases,
  roleDefaultRoute,
  type CaseRecord,
  type Directive,
  type Role,
} from './lib';
import { useAuthStore, useCaseStore } from './store';
import { AppShell, FullScreenTopBar } from './components';

const loginSchema = z.object({
  email: z.string().email('Enter a valid government email'),
  password: z.string().min(8, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

const editSchema = z.object({
  text: z.string().min(20, 'Directive text should be descriptive'),
  department: z.string().min(2, 'Select a department'),
  deadline: z.string().min(8, 'Choose a deadline'),
  reason: z.string().min(8, 'Reason for edit is required'),
});

type EditForm = z.infer<typeof editSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const user = useAuthStore((state) => state.user);
  const [showCredentials, setShowCredentials] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'admin@nyaayasetu.gov.in', password: 'Admin@123' },
  });

  useEffect(() => {
    if (user) {
      navigate(roleDefaultRoute[user.role], { replace: true });
    }
  }, [navigate, user]);

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 800));
    const authenticatedUser = login(values.email, values.password);
    setLoading(false);
    if (!authenticatedUser) {
      toast.error('Invalid demo credentials');
      return;
    }
    toast.success(`Welcome back, ${authenticatedUser.name}`);
    navigate(roleDefaultRoute[authenticatedUser.role], { replace: true });
  });

  return (
    <div className="grid min-h-screen lg:grid-cols-[45%_55%]">
      <div className="flex items-center justify-center bg-brand-indigoDark px-6 py-12 text-white lg:px-12">
        <div className="max-w-lg animate-fadeUp">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur">
            <span className="text-xl">⚖️</span>
            <span>NyaayaSetu</span>
          </div>
          <h1 className="mt-8 text-4xl font-bold tracking-tight lg:text-5xl">Turning judgments into action</h1>
          <p className="mt-5 text-lg leading-8 text-white/70">Automated court order compliance for government departments with role-based workflows, deadlines, and audit-ready traceability.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm text-white/60">Workflow coverage</div>
              <div className="mt-2 text-3xl font-semibold">5 live cases</div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm text-white/60">Review cycle</div>
              <div className="mt-2 text-3xl font-semibold">4 roles</div>
            </div>
          </div>
          <div className="mt-10 space-y-3 rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-white/75">
            <p>• Court judgments are converted into structured directives</p>
            <p>• Deadlines are computed automatically from order text</p>
            <p>• Every action is logged for compliance and audit review</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-10 lg:px-12">
        <div className="w-full max-w-xl">
          <div className="mb-6 text-xs font-semibold uppercase tracking-[0.28em] text-zinc-500">Sign in</div>
          <h2 className="text-3xl font-semibold tracking-tight text-brand-text">Access the compliance console</h2>
          <p className="mt-2 text-sm text-zinc-500">Use one of the demo accounts below. No backend required.</p>

          <Card className="mt-8">
            <CardBody className="space-y-5">
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-700">Email</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <Input {...register('email')} className="pl-10" placeholder="name@nyaayasetu.gov.in" />
                  </div>
                  {errors.email ? <div className="mt-1 text-xs text-rose-600">{errors.email.message}</div> : null}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-700">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <Input {...register('password')} type={showPassword ? 'text' : 'password'} className="pl-10 pr-10" placeholder="Enter password" />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-indigo" onClick={() => setShowPassword((value) => !value)}>
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password ? <div className="mt-1 text-xs text-rose-600">{errors.password.message}</div> : null}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button type="button" className="text-sm font-medium text-brand-indigo hover:underline">Forgot password?</button>
                  <AppButton type="submit" className="min-w-36 bg-brand-saffron text-white hover:brightness-95" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Sign In
                  </AppButton>
                </div>
              </form>

              <button type="button" onClick={() => setShowCredentials((value) => !value)} className="flex w-full items-center justify-between rounded-2xl border border-brand-border bg-brand-surface px-4 py-3 text-left text-sm font-semibold text-brand-text">
                <span>Demo credentials</span>
                <ChevronDown className={cn('h-4 w-4 transition', showCredentials ? 'rotate-180' : '')} />
              </button>

              {showCredentials ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {demoUsers.map((demoUser) => (
                    <button
                      key={demoUser.email}
                      type="button"
                      className="rounded-2xl border border-brand-border bg-white p-4 text-left transition hover:border-brand-indigo/30 hover:shadow-md"
                      onClick={() => {
                        const hasLoggedIn = login(demoUser.email, demoUser.password);
                        if (hasLoggedIn) {
                          toast.success(`Signed in as ${demoUser.role}`);
                          navigate(roleDefaultRoute[demoUser.role], { replace: true });
                        }
                      }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-brand-text">{demoUser.role}</div>
                        <Badge tone="indigo">Demo</Badge>
                      </div>
                      <div className="mt-2 text-xs text-zinc-500">{demoUser.email}</div>
                      <div className="mt-1 text-xs text-zinc-500">{demoUser.password}</div>
                    </button>
                  ))}
                </div>
              ) : null}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

function simulateProgress(setProgress: (value: number) => void, complete: () => void) {
  [25, 50, 75, 100].forEach((value, index) => {
    window.setTimeout(() => {
      setProgress(value);
      if (index === 3) complete();
    }, 350 + index * 300);
  });
}

export function UploadPage() {
  const navigate = useNavigate();
  const { updateCaseStatus, appendAudit } = useCaseStore();
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const caseItem = mockCases[1];

  const handleUpload = (file?: File | null) => {
    if (!file) return;
    setFileName(file.name);
    setIsProcessing(true);
    setShowResults(false);
    setProgress(0);
    toast.success('Judgment uploaded successfully');
    simulateProgress(setProgress, () => {
      window.setTimeout(() => setShowResults(true), 250);
    });
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Upload Court Judgment" description="Upload a PDF judgment and watch the extraction pipeline populate the structured action plan." />

      {!showResults ? (
        <Card>
          <CardBody className="space-y-6">
            <label
              className={cn('flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-indigo-300 bg-white text-center transition-all duration-150', isDragging ? 'scale-[1.01] border-brand-saffron bg-indigo-50' : 'hover:border-brand-indigo hover:bg-slate-50')}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                handleUpload(event.dataTransfer.files[0]);
              }}
            >
              <input type="file" className="hidden" accept="application/pdf" onChange={(event) => handleUpload(event.target.files?.[0])} />
              <div className="rounded-full bg-indigo-100 p-5 text-brand-indigo">
                <icons.cloud className="h-10 w-10" />
              </div>
              <div className="mt-6 text-2xl font-semibold text-brand-text">Drop your judgment PDF here</div>
              <div className="mt-2 text-sm text-zinc-500">Supports digital and scanned PDFs up to 50MB</div>
              <div className="mt-6">
                <AppButton className="bg-brand-indigo text-white">Browse files</AppButton>
              </div>
              {fileName ? <div className="mt-4 rounded-full bg-indigo-50 px-3 py-1 text-sm text-brand-indigo">Selected: {fileName}</div> : null}
            </label>

            <div className="grid gap-4 lg:grid-cols-2">
              <IconBlock icon={icons.file} title="What gets extracted" description="Case identity, directives, deadlines, and responsible departments are converted into structured cards." tone="indigo" />
              <IconBlock icon={Clock3} title="Processing time" description="Digital PDF: ~30 seconds | Scanned PDF: ~2 minutes (OCR applied)" tone="saffron" />
            </div>
          </CardBody>
        </Card>
      ) : null}

      {isProcessing || showResults ? (
        <div className="space-y-6">
          <Card>
            <CardBody>
              <div className="flex flex-wrap items-center gap-3">
                {['Parsing', 'Extraction', 'Deadline Arithmetic', 'Ready for Review'].map((label, index) => {
                  const active = progress >= (index + 1) * 25;
                  return (
                    <div key={label} className="flex items-center gap-2">
                      <div className={cn('flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold', active ? 'border-brand-emerald bg-emerald-50 text-brand-emerald' : 'border-brand-border bg-white text-zinc-400')}>
                        {active ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                      </div>
                      <div className="text-sm font-medium text-brand-text">Stage {index + 1}: {label}</div>
                      {index < 3 ? <ArrowRight className="h-4 w-4 text-zinc-300" /> : null}
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-100">
                <div className="h-full rounded-full bg-brand-indigo transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </CardBody>
          </Card>

          <Card className="border-l-4 border-l-brand-indigo">
            <CardHeader>
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Case identity</div>
            </CardHeader>
            <CardBody>
              <InfoList
                items={[
                  { label: 'Case Number', value: caseItem.caseNumber },
                  { label: 'Court', value: caseItem.court },
                  { label: 'Bench', value: caseItem.bench },
                  { label: 'Parties', value: `${caseItem.identity.petitioner} vs ${caseItem.identity.respondent}` },
                  { label: 'Date of Order', value: formatShortDate(caseItem.orderDate) },
                  { label: 'Nature of Disposal', value: caseItem.disposal },
                ]}
              />
            </CardBody>
          </Card>

          <div>
            <SectionTitle title={`Extracted Directives (${caseItem.directives.length} found)`} description="Simulated extraction demonstrates how the judgment is converted into action items." />
            <div className="mt-4 grid gap-4">
              {caseItem.directives.map((directive, index) => (
                <Card key={directive.id} className="overflow-hidden">
                  <CardBody>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-sm font-bold text-brand-indigo">{String(index + 1).padStart(2, '0')}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="text-base font-semibold text-brand-text">{directive.text}</div>
                          <ConfidenceBadge level={directive.confidence} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Badge tone="indigo">{directive.department}</Badge>
                          <Badge tone={directive.department === 'Requires Designation' ? 'amber' : 'indigo'}>{directive.department === 'Requires Designation' ? 'Requires Designation' : 'Responsible'}</Badge>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
                          <span className="font-medium text-zinc-500">Timeline</span>
                          <span>{directive.timelineLabel}</span>
                          <span className="font-mono text-xs text-zinc-500">Source p. {directive.sourcePage}, para {directive.sourceParagraph}</span>
                        </div>
                        {directive.flaggedPhrase ? <div className="mt-3 inline-flex rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Flagged: {directive.flaggedPhrase}</div> : null}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>

          <Card className="border-l-4 border-l-brand-saffron bg-gradient-to-r from-orange-50 to-white">
            <CardBody className="space-y-3">
              <div className="text-lg font-semibold text-brand-text">Deadline summary</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-brand-border bg-white p-4">
                  <div className="text-sm text-zinc-500">LPA/Writ Appeal to DB</div>
                  <div className="mt-1 text-lg font-semibold text-brand-text">{format(addDays(parseISO(caseItem.orderDate), 30), 'dd MMM yyyy')}</div>
                  <div className="mt-1 font-mono text-xs text-zinc-500">Article 116, Limitation Act 1963</div>
                </div>
                <div className="rounded-2xl border border-brand-border bg-white p-4">
                  <div className="text-sm text-zinc-500">SLP to Supreme Court</div>
                  <div className="mt-1 text-lg font-semibold text-brand-text">{format(addDays(parseISO(caseItem.orderDate), 90), 'dd MMM yyyy')}</div>
                  <div className="mt-1 font-mono text-xs text-zinc-500">Article 116, Limitation Act 1963</div>
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="sticky bottom-4 z-20 rounded-3xl border border-brand-border bg-white/95 px-5 py-4 shadow-lg backdrop-blur">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm font-medium text-zinc-600">
                {caseItem.directives.length} directives extracted · {caseItem.directives.filter((directive) => directive.status === 'flagged').length} flagged for review
              </div>
              <div className="flex flex-wrap gap-3">
                <AppButton
                  className="bg-brand-indigo text-white"
                  onClick={() => {
                    updateCaseStatus(caseItem.id, 'Pending verification', 'Queued after upload for verification review.');
                    appendAudit({
                      id: crypto.randomUUID(),
                      timestamp: new Date().toISOString(),
                      user: 'System',
                      role: 'Admin',
                      action: 'Sent to verification queue',
                      item: 'Upload pipeline',
                      caseReference: caseItem.caseNumber,
                      changeDetail: 'Extraction output sent to verification workspace.',
                    });
                    toast.success('Sent to verification queue');
                    navigate(`/verify/${caseItem.id}`);
                  }}
                >
                  Send to Verification Queue
                </AppButton>
                <AppButton variant="outline" onClick={() => toast.success('Draft saved locally')}>
                  Save Draft
                </AppButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function DashboardSection({ role }: { role: Role }) {
  const cases = useCaseStore((state) => state.cases);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'deadline' | 'priority'>('deadline');

  useEffect(() => {
    const handle = window.setTimeout(() => setLoaded(true), 900);
    return () => window.clearTimeout(handle);
  }, []);

  const dashboardCases = useMemo(() => {
    const filtered = cases.filter((caseItem) => `${caseItem.caseNumber} ${caseItem.title} ${caseItem.subject}`.toLowerCase().includes(search.toLowerCase()));
    return [...filtered].sort((left, right) => {
      if (sortBy === 'priority') {
        return Number(isOverdue(right.appealDeadline)) - Number(isOverdue(left.appealDeadline));
      }
      return parseISO(left.appealDeadline).getTime() - parseISO(right.appealDeadline).getTime();
    });
  }, [cases, search, sortBy]);

  const stats = [
    { title: 'Total Active Cases', value: cases.length, tone: 'indigo' as const, helper: 'Across all demo departments' },
    { title: 'Overdue Actions', value: cases.filter((caseItem) => isOverdue(caseItem.appealDeadline)).length, tone: 'rose' as const, helper: 'Needs immediate attention' },
    { title: 'Due This Week', value: cases.filter((caseItem) => differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()) <= 7).length, tone: 'amber' as const, helper: 'Including today and next 7 days' },
    { title: 'Completed This Month', value: cases.filter((caseItem) => caseItem.status === 'Verified').length, tone: 'emerald' as const, helper: 'Verified and routed' },
  ];

  if (!loaded) {
    return <div className="space-y-6"><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32" />)}</div><Skeleton className="h-[500px]" /></div>;
  }

  if (role === 'Department Head') {
    const chartData = dashboardCases.slice(0, 5).map((caseItem) => ({ name: caseItem.caseNumber.replace(/\/.+/, ''), deadline: Math.max(differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()), 0) }));
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <StatCard key={stat.title} {...stat} />)}</div>
        <div className="grid gap-6 xl:grid-cols-[70%_30%]">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Action Items</div>
                  <div className="mt-1 text-xl font-semibold text-brand-text">Department workload</div>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <Input className="w-64 pl-10" placeholder="Search cases" value={search} onChange={(event) => setSearch(event.target.value)} />
                  </div>
                  <AppButton variant="outline" onClick={() => setSortBy((value) => (value === 'deadline' ? 'priority' : 'deadline'))}>
                    <ArrowUpDown className="h-4 w-4" />
                    Sort
                  </AppButton>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="overflow-hidden rounded-2xl border border-brand-border">
                <table className="min-w-full divide-y divide-brand-border text-left text-sm">
                  <thead className="bg-brand-surface text-zinc-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Priority</th>
                      <th className="px-4 py-3 font-semibold">Action Required</th>
                      <th className="px-4 py-3 font-semibold">Case Reference</th>
                      <th className="px-4 py-3 font-semibold">Deadline</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border bg-white">
                    {dashboardCases.map((caseItem) => {
                      const priority = isOverdue(caseItem.appealDeadline) ? 'red' : differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()) <= 7 ? 'amber' : 'green';
                      return (
                        <tr key={caseItem.id} className={cn('transition hover:bg-brand-surface', priority === 'red' ? 'bg-rose-50/40' : priority === 'amber' ? 'bg-amber-50/35' : '')}>
                          <td className="px-4 py-4"><span className={cn('inline-block h-3 w-3 rounded-full', priority === 'red' ? 'bg-rose-500' : priority === 'amber' ? 'bg-amber-500' : 'bg-emerald-500')} /></td>
                          <td className="px-4 py-4 font-medium text-brand-text">{caseItem.subject}</td>
                          <td className="px-4 py-4"><Link to={`/cases/${caseItem.id}`} className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-brand-indigo">{caseItem.caseNumber}</Link></td>
                          <td className="px-4 py-4 text-zinc-600">{formatDeadlineWithRelative(caseItem.appealDeadline)}</td>
                          <td className="px-4 py-4"><StatusPill status={caseItem.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Upcoming deadlines</div></CardHeader>
              <CardBody className="space-y-3">
                {chartData.map((item) => <div key={item.name} className="flex items-center justify-between rounded-2xl bg-brand-surface px-4 py-3"><div><div className="text-sm font-medium text-brand-text">{item.name}</div><div className="text-xs text-zinc-500">{item.deadline} days left</div></div><Badge tone={item.deadline <= 7 ? 'rose' : 'amber'}>{item.deadline}d</Badge></div>)}
              </CardBody>
            </Card>
            <Card>
              <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Recently verified</div></CardHeader>
              <CardBody className="space-y-3">
                {cases.filter((caseItem) => caseItem.status === 'Verified').slice(0, 3).map((caseItem) => <div key={caseItem.id} className="flex items-start gap-3 rounded-2xl border border-brand-border p-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-brand-emerald"><CheckCircle2 className="h-4 w-4" /></div><div><div className="text-sm font-medium text-brand-text">{caseItem.caseNumber}</div><div className="text-xs text-zinc-500">{caseItem.subject}</div></div></div>)}
              </CardBody>
            </Card>
            <Card>
              <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Workload trend</div></CardHeader>
              <CardBody className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="name" fontSize={12} stroke="#71717a" />
                    <YAxis fontSize={12} stroke="#71717a" />
                    <Tooltip />
                    <Bar dataKey="deadline" fill="#3730A3" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'Legal Cell Officer') return <LegalDashboard cases={cases} />;
  if (role === 'Admin') return <AdminDashboard cases={cases} auditLog={mockAuditLog} />;
  return <VerifierDashboard cases={cases} />;
}

function LegalDashboard({ cases }: { cases: CaseRecord[] }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Appeal decisions queued" value={cases.filter((caseItem) => caseItem.recommendation === 'Consider Appeal').length} tone="amber" />
        <StatCard title="Compliance matters" value={cases.filter((caseItem) => caseItem.recommendation === 'Comply').length} tone="emerald" />
        <StatCard title="Urgent deadlines" value={cases.filter((caseItem) => differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()) <= 15).length} tone="rose" />
        <StatCard title="Cases reviewed today" value={4} tone="indigo" />
      </div>
      <Card>
        <CardHeader><SectionTitle title="Appeal decision queue" description="Countdown timers and recommendations surfaced for legal review." /></CardHeader>
        <CardBody>
          <div className="grid gap-4 xl:grid-cols-3">
            {cases.map((caseItem) => {
              const daysRemaining = Math.max(differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()), 0);
              return (
                <div key={caseItem.id} className="rounded-3xl border border-brand-border bg-white p-5 shadow-soft transition hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div><div className="text-lg font-semibold text-brand-text">{caseItem.caseNumber}</div><div className="text-sm text-zinc-500">{caseItem.title}</div></div>
                    <Badge tone={daysRemaining < 7 ? 'rose' : daysRemaining < 15 ? 'amber' : 'emerald'}>{daysRemaining} days remaining</Badge>
                  </div>
                  <div className="mt-4 text-3xl font-semibold tracking-tight text-brand-text">{daysRemaining}</div>
                  <div className="text-sm text-zinc-500">Appeal deadline: {formatShortDate(caseItem.appealDeadline)}</div>
                  <div className="mt-4 flex flex-wrap gap-2"><Badge tone={caseItem.recommendation === 'Consider Appeal' ? 'amber' : 'emerald'}>{caseItem.recommendation}</Badge><Badge tone="indigo">{caseItem.status}</Badge></div>
                  <details className="mt-4 rounded-2xl border border-brand-border bg-brand-surface p-3"><summary className="cursor-pointer text-sm font-semibold text-brand-text">Directive text</summary><div className="mt-2 whitespace-pre-wrap font-mono text-xs leading-6 text-zinc-600">{caseItem.directives[0]?.text}</div></details>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Appeal tracker table</div></CardHeader>
        <CardBody>
          <div className="overflow-hidden rounded-2xl border border-brand-border">
            <table className="min-w-full divide-y divide-brand-border text-sm">
              <thead className="bg-brand-surface text-zinc-500"><tr><th className="px-4 py-3 text-left font-semibold">Case</th><th className="px-4 py-3 text-left font-semibold">Court</th><th className="px-4 py-3 text-left font-semibold">Order Date</th><th className="px-4 py-3 text-left font-semibold">Appeal Deadline</th><th className="px-4 py-3 text-left font-semibold">Recommendation</th><th className="px-4 py-3 text-left font-semibold">Status</th></tr></thead>
              <tbody className="divide-y divide-brand-border bg-white">{cases.map((caseItem) => <tr key={caseItem.id}><td className="px-4 py-3 font-medium text-brand-text">{caseItem.caseNumber}</td><td className="px-4 py-3 text-zinc-600">{caseItem.court}</td><td className="px-4 py-3 text-zinc-600">{formatShortDate(caseItem.orderDate)}</td><td className="px-4 py-3 text-zinc-600">{formatShortDate(caseItem.appealDeadline)}</td><td className="px-4 py-3"><Badge tone={caseItem.recommendation === 'Consider Appeal' ? 'amber' : 'emerald'}>{caseItem.recommendation}</Badge></td><td className="px-4 py-3"><StatusPill status={caseItem.status} /></td></tr>)}</tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function AdminDashboard({ cases, auditLog }: { cases: CaseRecord[]; auditLog: typeof mockAuditLog }) {
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const riskCases = cases.filter((caseItem) => caseItem.status !== 'Verified' && differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()) <= 15);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Judgments in queue" value={cases.filter((caseItem) => caseItem.status !== 'Verified').length} tone="indigo" helper="Awaiting verification" />
        <StatCard title="Verified today" value={cases.filter((caseItem) => caseItem.status === 'Verified').length} tone="emerald" helper="Completed within local demo" />
        <StatCard title="Approaching deadlines" value={riskCases.length} tone="rose" helper="Requires assignment" />
        <StatCard title="Total cases this month" value={cases.length} tone="amber" helper="All demo case records" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[60%_40%]">
        <Card>
          <CardHeader><SectionTitle title="Verification queue" description="Assign judgments to verification officers and start workspace review." /></CardHeader>
          <CardBody>
            <div className="overflow-hidden rounded-2xl border border-brand-border">
              <table className="min-w-full divide-y divide-brand-border text-sm">
                <thead className="bg-brand-surface text-zinc-500"><tr><th className="px-4 py-3 text-left font-semibold">Judgment</th><th className="px-4 py-3 text-left font-semibold">Uploaded By</th><th className="px-4 py-3 text-left font-semibold">Upload Time</th><th className="px-4 py-3 text-left font-semibold">Items</th><th className="px-4 py-3 text-left font-semibold">OCR Quality</th><th className="px-4 py-3 text-left font-semibold">Assigned To</th><th className="px-4 py-3 text-left font-semibold">Action</th></tr></thead>
                <tbody className="divide-y divide-brand-border bg-white">{cases.map((caseItem) => <tr key={caseItem.id}><td className="px-4 py-3 font-medium text-brand-text">{caseItem.caseNumber}</td><td className="px-4 py-3 text-zinc-600">{caseItem.uploadedBy}</td><td className="px-4 py-3 text-zinc-600">{formatShortDateTime(caseItem.uploadTime)}</td><td className="px-4 py-3 text-zinc-600">{caseItem.directives.length}</td><td className="px-4 py-3"><Badge tone={caseItem.ocrQuality === 'High' ? 'emerald' : caseItem.ocrQuality === 'Medium' ? 'amber' : 'rose'}>{caseItem.ocrQuality}</Badge></td><td className="px-4 py-3"><Select value={assignments[caseItem.id] ?? caseItem.assignedTo} onChange={(event) => setAssignments((current) => ({ ...current, [caseItem.id]: event.target.value }))}><option>Verifier A</option><option>Verifier B</option><option>Verifier C</option></Select></td><td className="px-4 py-3"><Link to={`/verify/${caseItem.id}`} className="inline-flex rounded-xl bg-brand-indigo px-3 py-2 text-xs font-semibold text-white transition hover:brightness-95">Start Verification</Link></td></tr>)}</tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Risk flags</div></CardHeader>
            <CardBody className="space-y-3">
              {riskCases.map((caseItem) => <div key={caseItem.id} className="rounded-2xl border border-brand-border p-4"><div className="flex items-start justify-between gap-3"><div><div className="font-semibold text-brand-text">{caseItem.caseNumber}</div><div className="text-sm text-zinc-500">{caseItem.title}</div></div><Badge tone="rose">{differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date())} days</Badge></div><div className="mt-3 text-sm text-zinc-600">Deadline: {formatShortDate(caseItem.appealDeadline)}</div><AppButton variant="danger" className="mt-4 w-full">Assign Now</AppButton></div>)}
            </CardBody>
          </Card>
          <Card>
            <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Live insights</div></CardHeader>
            <CardBody className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cases.map((caseItem) => ({ name: caseItem.caseNumber.replace(/\/.+/, ''), items: caseItem.directives.length }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="name" fontSize={12} stroke="#71717a" />
                  <YAxis fontSize={12} stroke="#71717a" />
                  <Tooltip />
                  <Bar dataKey="items" fill="#F97316" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Audit trail</div><div className="mt-1 text-lg font-semibold text-brand-text">Exportable history</div></div>
            <AppButton variant="outline" onClick={() => exportCsv(auditLog)}>Export CSV</AppButton>
          </div>
        </CardHeader>
        <CardBody>
          <div className="overflow-hidden rounded-2xl border border-brand-border">
            <table className="min-w-full divide-y divide-brand-border text-sm">
              <thead className="bg-brand-surface text-zinc-500"><tr><th className="px-4 py-3 text-left font-semibold">Timestamp</th><th className="px-4 py-3 text-left font-semibold">User</th><th className="px-4 py-3 text-left font-semibold">Role</th><th className="px-4 py-3 text-left font-semibold">Action</th><th className="px-4 py-3 text-left font-semibold">Item</th><th className="px-4 py-3 text-left font-semibold">Case Reference</th><th className="px-4 py-3 text-left font-semibold">Change Detail</th></tr></thead>
              <tbody className="divide-y divide-brand-border bg-white">{auditLog.slice(0, 8).map((entry) => <tr key={entry.id}><td className="px-4 py-3 text-zinc-600">{entry.timestamp}</td><td className="px-4 py-3 font-medium text-brand-text">{entry.user}</td><td className="px-4 py-3 text-zinc-600">{entry.role}</td><td className="px-4 py-3 text-zinc-600">{entry.action}</td><td className="px-4 py-3 text-zinc-600">{entry.item}</td><td className="px-4 py-3 text-zinc-600">{entry.caseReference}</td><td className="px-4 py-3 text-zinc-600">{entry.changeDetail}</td></tr>)}</tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function exportCsv(rows: typeof mockAuditLog) {
  const headers = ['Timestamp', 'User', 'Role', 'Action', 'Item', 'Case Reference', 'Change Detail'];
  const csv = [headers.join(','), ...rows.map((row) => [row.timestamp, row.user, row.role, row.action, row.item, row.caseReference, row.changeDetail].map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nyaayasetu-audit-log.csv';
  link.click();
  URL.revokeObjectURL(url);
  toast.success('Audit log exported');
}

function escapeCsv(value: string) {
  const escaped = value.replaceAll('"', '""');
  return /[",\n]/.test(value) ? `"${escaped}"` : escaped;
}

function VerifierDashboard({ cases }: { cases: CaseRecord[] }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Pending review" value={cases.filter((caseItem) => caseItem.status !== 'Verified').length} tone="indigo" />
        <StatCard title="Low confidence items" value={cases.flatMap((caseItem) => caseItem.directives).filter((directive) => directive.confidence === 'Low').length} tone="rose" />
        <StatCard title="Flagged directives" value={cases.flatMap((caseItem) => caseItem.directives).filter((directive) => directive.status === 'flagged').length} tone="amber" />
        <StatCard title="Approved today" value={cases.filter((caseItem) => caseItem.status === 'Verified').length} tone="emerald" />
      </div>
      <Card>
        <CardBody>
          <SectionTitle title="Verification workspace overview" description="Open a case to start item-by-item review." action={<AppButton variant="outline"><Link to={`/verify/${cases.find((caseItem) => caseItem.status !== 'Verified')?.id ?? cases[0].id}`}>Open next case</Link></AppButton>} />
        </CardBody>
      </Card>
    </div>
  );
}

export function VerifyPage() {
  const params = useParams();
  const { cases, updateDirectiveStatus, updateDirective } = useCaseStore();
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState('');
  const [approvedReady, setApprovedReady] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [editMode, setEditMode] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showFlag, setShowFlag] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const caseItem = getCaseById(params.caseId) ?? cases[0];
  const activeDirective = caseItem?.directives.find((directive) => directive.id === activeId) ?? caseItem?.directives[0];

  useEffect(() => {
    setLoading(true);
    const handle = window.setTimeout(() => {
      setLoading(false);
      setActiveId(caseItem?.directives[0]?.id ?? '');
    }, 850);
    return () => window.clearTimeout(handle);
  }, [caseItem?.id]);

  useEffect(() => {
    setApprovedReady(false);
    setScrollProgress(0);
  }, [activeId]);

  const approveDisabled = !approvedReady;

  const onScrollViewer = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const total = viewport.scrollHeight - viewport.clientHeight;
    const progress = total > 0 ? viewport.scrollTop / total : 1;
    setScrollProgress(progress);
    if (progress > 0.55) setApprovedReady(true);
  };

  if (!caseItem) return <Navigate to="/cases" replace />;

  const approveActive = () => {
    if (!activeDirective) return;
    updateDirectiveStatus(caseItem.id, activeDirective.id, 'approved', 'Approved after scroll confirmation.');
    toast.success('Verification approved');
    setApprovedReady(false);
  };

  const saveEdit = (form: EditForm) => {
    if (!activeDirective) return;
    updateDirective(caseItem.id, activeDirective.id, { text: form.text, department: form.department, deadline: form.deadline, editedBy: 'Current reviewer', editedAt: new Date().toISOString(), reason: form.reason }, 'Saved inline edit with reviewer note.');
    setEditMode(false);
    toast.success('Edit saved');
  };

  const bulkApprove = () => {
    if (!window.confirm('Approve all high confidence items?')) return;
    caseItem.directives.filter((directive) => directive.confidence === 'High').forEach((directive) => updateDirectiveStatus(caseItem.id, directive.id, 'approved', 'Bulk approved from verification workspace.'));
    toast.success('High confidence directives approved');
  };

  return (
    <div className="min-h-screen bg-brand-surface">
      <FullScreenTopBar title={caseItem.caseNumber} progress={`Reviewing item ${caseItem.directives.findIndex((directive) => directive.id === activeId) + 1} of ${caseItem.directives.length} — ${caseItem.directives.filter((directive) => directive.status === 'approved').length} approved, ${caseItem.directives.filter((directive) => directive.status === 'flagged').length} flagged`} backTo="/dashboard" />
      <div className="mx-auto max-w-[1600px] px-4 py-4 lg:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-brand-border bg-white px-4 py-3 shadow-soft">
          <div className="text-sm text-zinc-600">Low confidence items cannot be bulk approved</div>
          <AppButton variant="outline" onClick={bulkApprove} disabled={!caseItem.directives.some((directive) => directive.confidence === 'High')}>
            Approve all High confidence
          </AppButton>
        </div>

        <div className="grid gap-4 xl:grid-cols-[30%_40%_30%]">
          <Card className="min-h-[calc(100vh-180px)]">
            <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Extracted items</div></CardHeader>
            <CardBody className="max-h-[calc(100vh-240px)] space-y-3 overflow-y-auto scrollbar-thin">
              {loading ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-24" />) : null}
              {!loading ? caseItem.directives.map((directive) => (
                <button
                  key={directive.id}
                  onClick={() => setActiveId(directive.id)}
                  className={cn('w-full rounded-2xl border p-4 text-left transition', activeDirective?.id === directive.id ? 'border-brand-indigo bg-indigo-50/50' : 'border-brand-border bg-white hover:bg-brand-surface')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-brand-text">{directive.text}</div>
                      <div className="mt-2 flex flex-wrap items-center gap-2"><ConfidenceBadge level={directive.confidence} /><Badge tone={directive.status === 'approved' ? 'emerald' : directive.status === 'flagged' ? 'amber' : directive.status === 'rejected' ? 'rose' : 'indigo'}>{directive.status}</Badge></div>
                    </div>
                    <CircleDot className="mt-1 h-4 w-4 text-zinc-400" />
                  </div>
                </button>
              )) : null}
            </CardBody>
          </Card>

          <Card className="min-h-[calc(100vh-180px)] overflow-hidden">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Source PDF viewer</div>
                  <div className="mt-1 text-lg font-semibold text-brand-text">Simulated cited paragraph highlight</div>
                </div>
                <div className="flex items-center gap-2">
                  <AppButton variant="outline" onClick={() => setZoom((value) => Math.max(75, value - 10))}>-</AppButton>
                  <Badge tone="indigo">{zoom}%</Badge>
                  <AppButton variant="outline" onClick={() => setZoom((value) => Math.min(150, value + 10))}>+</AppButton>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div ref={viewportRef} onScroll={onScrollViewer} className="max-h-[calc(100vh-310px)] overflow-y-auto rounded-3xl border border-brand-border bg-brand-surface p-4 scrollbar-thin">
                <div className="mx-auto flex max-w-3xl flex-col gap-4" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}>
                  {Array.from({ length: 9 }).map((_, index) => (
                    <div key={index} className={cn('rounded-2xl border bg-white p-5 shadow-sm', index === (activeDirective?.sourceParagraph ?? 1) - 1 ? 'border-amber-300 bg-amber-50' : 'border-brand-border')}>
                      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Page {Math.floor(index / 3) + 1}</div>
                      <p className="text-sm leading-7 text-zinc-700">{index === (activeDirective?.sourceParagraph ?? 1) - 1 ? activeDirective?.text : `Paragraph ${index + 1} from the source judgment. This block simulates the OCR text layer and cited text matching used to jump to the relevant part of the PDF.`}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-zinc-500"><span>Highlight visibility: {Math.round(scrollProgress * 100)}%</span><span>{activeDirective ? `Source p. ${activeDirective.sourcePage}, para ${activeDirective.sourceParagraph}` : ''}</span></div>
            </CardBody>
          </Card>

          <Card className="min-h-[calc(100vh-180px)]">
            <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Action controls</div></CardHeader>
            <CardBody className="space-y-4">
              {loading ? <Skeleton className="h-40" /> : null}
              {!loading && activeDirective ? (
                <>
                  <div className="rounded-3xl border border-brand-border bg-brand-surface p-4">
                    <div className="text-sm text-zinc-500">Active directive</div>
                    <div className="mt-2 text-base font-semibold text-brand-text">{activeDirective.text}</div>
                    <div className="mt-3 flex flex-wrap gap-2"><Badge tone="indigo">{activeDirective.department}</Badge><ConfidenceBadge level={activeDirective.confidence} /></div>
                    <div className="mt-3 text-sm text-zinc-600">Timeline: {activeDirective.timelineLabel}</div>
                    <div className="mt-1 font-mono text-xs text-zinc-500">Source p. {activeDirective.sourcePage}, para {activeDirective.sourceParagraph}</div>
                    {activeDirective.reason ? <div className="mt-3 rounded-2xl bg-white p-3 text-sm text-zinc-600">Edited by {activeDirective.editedBy} at {activeDirective.editedAt}</div> : null}
                  </div>

                  {editMode ? <EditDirectiveForm directive={activeDirective} onCancel={() => setEditMode(false)} onSave={saveEdit} /> : null}

                  <div className="space-y-3">
                    <AppButton variant="success" className="w-full" disabled={approveDisabled} onClick={approveActive}><CheckSquare className="h-4 w-4" />Approve</AppButton>
                    <AppButton variant="outline" className="w-full" onClick={() => setEditMode((value) => !value)}><Edit3 className="h-4 w-4" />Edit</AppButton>
                    <AppButton variant="danger" className="w-full" onClick={() => setShowReject(true)}><XCircle className="h-4 w-4" />Reject</AppButton>
                    <AppButton className="w-full bg-brand-saffron text-white" onClick={() => setShowFlag(true)}><Flag className="h-4 w-4" />Flag for Legal Opinion</AppButton>
                  </div>
                </>
              ) : null}
              <div className="rounded-2xl border border-brand-border bg-white p-4 text-sm text-zinc-500">Approve button unlocks only after you scroll past the cited section.</div>
            </CardBody>
          </Card>
        </div>
      </div>

      <Dialog open={showReject} onClose={() => setShowReject(false)} title="Reject directive" description="Provide a reason before marking this item as rejected.">
        <div className="space-y-4">
          <Textarea rows={4} placeholder="Reason for rejection" value={reason} onChange={(event) => setReason(event.target.value)} />
          <div className="flex justify-end gap-3"><AppButton variant="outline" onClick={() => setShowReject(false)}>Cancel</AppButton><AppButton variant="danger" onClick={() => { if (!activeDirective) return; updateDirectiveStatus(caseItem.id, activeDirective.id, 'rejected', reason || 'Rejected from verification workspace.'); setShowReject(false); toast.error('Directive rejected'); }}>Confirm Reject</AppButton></div>
        </div>
      </Dialog>

      <Dialog open={showFlag} onClose={() => setShowFlag(false)} title="Flag for legal opinion" description="Add a note that explains why the item requires escalation.">
        <div className="space-y-4">
          <Textarea rows={4} placeholder="Add a note for the legal cell" value={note} onChange={(event) => setNote(event.target.value)} />
          <div className="flex justify-end gap-3"><AppButton variant="outline" onClick={() => setShowFlag(false)}>Cancel</AppButton><AppButton className="bg-brand-saffron text-white" onClick={() => { if (!activeDirective) return; updateDirectiveStatus(caseItem.id, activeDirective.id, 'flagged', note || 'Flagged for legal opinion.'); toast.success('Appeal opinion flag added'); setShowFlag(false); }}>Flag Item</AppButton></div>
        </div>
      </Dialog>
    </div>
  );
}

function EditDirectiveForm({ directive, onSave, onCancel }: { directive: Directive; onSave: (values: EditForm) => void; onCancel: () => void }) {
  const form = useForm<EditForm>({
    resolver: zodResolver(editSchema),
    defaultValues: { text: directive.text, department: directive.department, deadline: directive.deadline, reason: directive.reason ?? '' },
  });
  const { register, handleSubmit, formState: { errors } } = form;

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-3 rounded-3xl border border-brand-border bg-brand-surface p-4">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Directive text</label>
        <Textarea rows={4} {...register('text')} />
        {errors.text ? <div className="mt-1 text-xs text-rose-600">{errors.text.message}</div> : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Responsible Department</label>
          <Select {...register('department')}>
            <option>Municipal Corporation</option>
            <option>PWD</option>
            <option>Forest Department</option>
            <option>DOPT</option>
            <option>L&DO</option>
            <option>Requires Designation</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Deadline</label>
          <Input type="date" {...register('deadline')} />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Reason for edit</label>
        <Input {...register('reason')} placeholder="Explain why this correction is needed" />
        {errors.reason ? <div className="mt-1 text-xs text-rose-600">{errors.reason.message}</div> : null}
      </div>
      <div className="flex justify-end gap-3"><AppButton variant="outline" onClick={onCancel}>Cancel</AppButton><AppButton type="submit" className="bg-brand-indigo text-white">Save</AppButton></div>
    </form>
  );
}

export function CasesPage() {
  const cases = useCaseStore((state) => state.cases);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'caseNumber' | 'deadline'>('caseNumber');
  const filtered = useMemo(() => {
    const lower = query.toLowerCase();
    return [...cases]
      .filter((caseItem) => `${caseItem.caseNumber} ${caseItem.title} ${caseItem.court} ${caseItem.subject}`.toLowerCase().includes(lower))
      .sort((left, right) => (sortBy === 'caseNumber' ? left.caseNumber.localeCompare(right.caseNumber) : parseISO(left.appealDeadline).getTime() - parseISO(right.appealDeadline).getTime()));
  }, [cases, query, sortBy]);

  return (
    <div className="space-y-6">
      <SectionTitle title="All Cases" description="Search, sort, and jump into any case detail record." />
      <Card>
        <CardBody>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" /><Input className="pl-10" placeholder="Search case number, court, or subject" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
            <AppButton variant="outline" onClick={() => setSortBy((value) => (value === 'caseNumber' ? 'deadline' : 'caseNumber'))}><ArrowUpDown className="h-4 w-4" />Sort</AppButton>
          </div>
          <div className="overflow-hidden rounded-2xl border border-brand-border">
            <table className="min-w-full divide-y divide-brand-border text-sm">
              <thead className="bg-brand-surface text-zinc-500"><tr><th className="px-4 py-3 text-left font-semibold">Case</th><th className="px-4 py-3 text-left font-semibold">Court</th><th className="px-4 py-3 text-left font-semibold">Subject</th><th className="px-4 py-3 text-left font-semibold">Appeal Deadline</th><th className="px-4 py-3 text-left font-semibold">Status</th><th className="px-4 py-3 text-left font-semibold">Action</th></tr></thead>
              <tbody className="divide-y divide-brand-border bg-white">{filtered.map((caseItem) => <tr key={caseItem.id}><td className="px-4 py-3 font-medium text-brand-text">{caseItem.caseNumber}</td><td className="px-4 py-3 text-zinc-600">{caseItem.court}</td><td className="px-4 py-3 text-zinc-600">{caseItem.subject}</td><td className="px-4 py-3 text-zinc-600">{formatDeadlineWithRelative(caseItem.appealDeadline)}</td><td className="px-4 py-3"><StatusPill status={caseItem.status} /></td><td className="px-4 py-3"><Link to={`/cases/${caseItem.id}`} className="inline-flex rounded-xl bg-brand-indigo px-3 py-2 text-xs font-semibold text-white">View Detail</Link></td></tr>)}</tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export function CaseDetailPage() {
  const params = useParams();
  const caseItem = getCaseById(params.caseId) ?? mockCases[0];
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const handle = window.setTimeout(() => setLoaded(true), 900);
    return () => window.clearTimeout(handle);
  }, [caseItem.id]);

  if (!loaded) return <div className="space-y-4"><Skeleton className="h-24" /><Skeleton className="h-[520px]" /></div>;

  return (
    <div className="grid gap-6 xl:grid-cols-[65%_35%] print:grid-cols-1">
      <div className="space-y-4">
        <SectionTitle title={caseItem.caseNumber} description={caseItem.title} action={<AppButton variant="outline" onClick={() => window.print()} className="no-print"><Printer className="h-4 w-4" />Print</AppButton>} />
        {caseItem.directives.map((directive) => (
          <Card key={directive.id}>
            <CardBody>
              <div className="flex items-start justify-between gap-3"><div><div className="text-lg font-semibold text-brand-text">Directive {directive.number}</div><div className="mt-1 text-sm text-zinc-600">{directive.text}</div></div><Badge tone={directive.status === 'approved' ? 'emerald' : directive.status === 'flagged' ? 'amber' : 'indigo'}>{directive.status}</Badge></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-brand-surface p-3 text-sm text-zinc-600">Responsible: {directive.department}</div>
                <div className="rounded-2xl bg-brand-surface p-3 text-sm text-zinc-600">Deadline: {formatShortDate(directive.deadline)}</div>
                <div className="rounded-2xl bg-brand-surface p-3 text-sm text-zinc-600">Confidence: {directive.confidence}</div>
                <div className="rounded-2xl bg-brand-surface p-3 text-sm text-zinc-600">Last updated: {directive.lastUpdated}</div>
              </div>
              {directive.editedBy ? <div className="mt-4 rounded-2xl border border-brand-border bg-white p-3 text-sm text-zinc-600">Edited by {directive.editedBy} at {directive.editedAt}</div> : null}
            </CardBody>
          </Card>
        ))}
      </div>
      <div className="space-y-4">
        <Card className="sticky top-24">
          <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Case identity</div></CardHeader>
          <CardBody>
            <InfoList items={[{ label: 'Court', value: caseItem.court }, { label: 'Bench', value: caseItem.bench }, { label: 'Petitioner', value: caseItem.identity.petitioner }, { label: 'Respondent', value: caseItem.identity.respondent }, { label: 'Order Date', value: formatShortDate(caseItem.orderDate) }, { label: 'Appeal window', value: formatShortDate(caseItem.appealDeadline) }]} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader><div className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">Activity feed</div></CardHeader>
          <CardBody className="space-y-3">
            {caseItem.activity.map((entry) => <div key={entry.id} className="rounded-2xl border border-brand-border p-3"><div className="flex items-center justify-between gap-3"><div className="text-sm font-medium text-brand-text">{entry.action}</div><Badge tone="indigo">{entry.role}</Badge></div><div className="mt-1 text-xs text-zinc-500">{entry.timestamp}</div><div className="mt-2 text-sm text-zinc-600">{entry.changeDetail}</div></div>)}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export function AppealTrackerPage() {
  const cases = useCaseStore((state) => state.cases);
  return (
    <div className="space-y-6">
      <SectionTitle title="Appeal Tracker" description="Legal cell view of deadlines and recommendations." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cases.map((caseItem) => {
          const days = Math.max(differenceInCalendarDays(parseISO(caseItem.appealDeadline), new Date()), 0);
          return <Card key={caseItem.id}><CardBody><div className="text-sm text-zinc-500">{caseItem.caseNumber}</div><div className="mt-1 text-lg font-semibold text-brand-text">{caseItem.title}</div><div className="mt-3 text-3xl font-semibold text-brand-text">{days} days remaining</div><div className="mt-2 text-sm text-zinc-500">{formatShortDate(caseItem.appealDeadline)}</div><div className="mt-4 flex flex-wrap gap-2"><Badge tone={days < 7 ? 'rose' : days < 15 ? 'amber' : 'emerald'}>{days < 7 ? 'Critical' : days < 15 ? 'Watch' : 'Stable'}</Badge><Badge tone={caseItem.recommendation === 'Consider Appeal' ? 'amber' : 'emerald'}>{caseItem.recommendation}</Badge></div></CardBody></Card>;
        })}
      </div>
    </div>
  );
}

export function AuditLogPage() {
  const auditLog = useCaseStore((state) => state.auditLog);
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => auditLog.filter((entry) => `${entry.user} ${entry.action} ${entry.caseReference}`.toLowerCase().includes(search.toLowerCase())), [auditLog, search]);
  return (
    <div className="space-y-6">
      <SectionTitle title="Audit Log" description="Full record of actions taken across the platform." action={<AppButton variant="outline" onClick={() => exportCsv(filtered)}>Export CSV</AppButton>} />
      <div className="relative max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" /><Input className="pl-10" placeholder="Search audit entries" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      <Card>
        <CardBody>
          <div className="overflow-hidden rounded-2xl border border-brand-border">
            <table className="min-w-full divide-y divide-brand-border text-sm">
              <thead className="bg-brand-surface text-zinc-500"><tr><th className="px-4 py-3 text-left font-semibold">Timestamp</th><th className="px-4 py-3 text-left font-semibold">User</th><th className="px-4 py-3 text-left font-semibold">Role</th><th className="px-4 py-3 text-left font-semibold">Action</th><th className="px-4 py-3 text-left font-semibold">Case</th><th className="px-4 py-3 text-left font-semibold">Detail</th></tr></thead>
              <tbody className="divide-y divide-brand-border bg-white">{filtered.map((entry) => <tr key={entry.id}><td className="px-4 py-3 text-zinc-600">{entry.timestamp}</td><td className="px-4 py-3 font-medium text-brand-text">{entry.user}</td><td className="px-4 py-3 text-zinc-600">{entry.role}</td><td className="px-4 py-3 text-zinc-600">{entry.action}</td><td className="px-4 py-3 text-zinc-600">{entry.caseReference}</td><td className="px-4 py-3 text-zinc-600">{entry.changeDetail}</td></tr>)}</tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export function SettingsPage() {
  const [compact, setCompact] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [printLayout, setPrintLayout] = useState(true);
  return (
    <div className="space-y-6">
      <SectionTitle title="Settings" description="Local preferences for the demo workspace." />
      <Card>
        <CardBody className="space-y-4">
          {[
            { label: 'Compact density', value: compact, set: setCompact },
            { label: 'Toast notifications', value: notifications, set: setNotifications },
            { label: 'Print-friendly case detail', value: printLayout, set: setPrintLayout },
          ].map((item) => (
            <label key={item.label} className="flex items-center justify-between rounded-2xl border border-brand-border bg-white px-4 py-3">
              <span className="text-sm font-medium text-brand-text">{item.label}</span>
              <input type="checkbox" checked={item.value} onChange={(event) => item.set(event.target.checked)} className="h-5 w-5 accent-brand-indigo" />
            </label>
          ))}
        </CardBody>
      </Card>
    </div>
  );
}
