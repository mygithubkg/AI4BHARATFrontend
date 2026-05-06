import { addDays, differenceInCalendarDays, format, formatDistanceToNow, isBefore, parseISO } from 'date-fns';

export type Role = 'Admin' | 'Legal Cell Officer' | 'Department Head' | 'Verification Officer';

export interface DemoUser {
  email: string;
  password: string;
  role: Role;
  name: string;
  title: string;
}

export interface Directive {
  id: string;
  number: number;
  text: string;
  department: string;
  timelineLabel: string;
  deadline: string;
  confidence: 'High' | 'Medium' | 'Low';
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  flaggedPhrase?: string;
  sourcePage: number;
  sourceParagraph: number;
  editable: boolean;
  editedBy?: string;
  editedAt?: string;
  reason?: string;
  lastUpdated: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  role: Role;
  action: string;
  item: string;
  caseReference: string;
  changeDetail: string;
}

export interface CaseRecord {
  id: string;
  caseNumber: string;
  title: string;
  court: string;
  bench: string;
  subject: string;
  orderDate: string;
  disposal: 'Allowed' | 'Dismissed' | 'Disposed';
  status: string;
  appealWindowActive: boolean;
  appealDeadline: string;
  recommendation: 'Consider Appeal' | 'Comply';
  uploadedBy: string;
  uploadTime: string;
  assignedTo: string;
  ocrQuality: 'High' | 'Medium' | 'Low';
  verifiedCount: number;
  flaggedCount: number;
  directives: Directive[];
  activity: AuditEntry[];
  identity: {
    petitioner: string;
    respondent: string;
  };
  lastUpdated: string;
}

const makeDate = (date: string, days: number) => format(addDays(parseISO(date), days), 'yyyy-MM-dd');

const nowStamp = () => new Date().toISOString();
const auditStamp = (date: string, offsetDays: number) => format(addDays(parseISO(date), offsetDays), 'yyyy-MM-dd HH:mm');

export const demoUsers: DemoUser[] = [
  { email: 'admin@nyaayasetu.gov.in', password: 'Admin@123', role: 'Admin', name: 'Ananya Sharma', title: 'CCMS Operator' },
  { email: 'legal@nyaayasetu.gov.in', password: 'Legal@123', role: 'Legal Cell Officer', name: 'Rohit Malhotra', title: 'Legal Cell Officer' },
  { email: 'dept@nyaayasetu.gov.in', password: 'Dept@123', role: 'Department Head', name: 'Dr. Meera Iyer', title: 'Department Head' },
  { email: 'verifier@nyaayasetu.gov.in', password: 'Verify@123', role: 'Verification Officer', name: 'Karan Bhatia', title: 'Verification Officer' },
];

export const mockCases: CaseRecord[] = [
  {
    id: 'case-1',
    caseNumber: 'WP(C) 4521/2024',
    title: 'Municipal infrastructure compliance',
    court: 'Delhi High Court',
    bench: 'Justice S. R. Mehta',
    subject: 'Municipal infrastructure compliance',
    orderDate: '2024-08-14',
    disposal: 'Allowed',
    status: 'Verified',
    appealWindowActive: true,
    appealDeadline: makeDate('2024-08-14', 30),
    recommendation: 'Comply',
    uploadedBy: 'A. Kumar',
    uploadTime: '2025-05-03T10:32:00.000Z',
    assignedTo: 'Municipal Corporation',
    ocrQuality: 'High',
    verifiedCount: 3,
    flaggedCount: 0,
    identity: { petitioner: 'RWA South Ridge', respondent: 'Municipal Corporation of Delhi' },
    directives: [
      {
        id: 'case-1-dir-1',
        number: 1,
        text: 'The Municipal Corporation shall repair the internal drainage lines in Ward 21 and submit a compliance report to the Registrar General within six weeks.',
        department: 'Municipal Corporation',
        timelineLabel: '6 weeks from order',
        deadline: makeDate('2024-08-14', 42),
        confidence: 'High',
        status: 'approved',
        sourcePage: 2,
        sourceParagraph: 8,
        editable: true,
        editedBy: 'Rohit Malhotra',
        editedAt: '2025-05-05T09:14:00.000Z',
        reason: 'Clarified department ownership after review.',
        lastUpdated: nowStamp(),
      },
      {
        id: 'case-1-dir-2',
        number: 2,
        text: 'PWD shall coordinate with the utility agencies and complete resurfacing of the access road before the onset of monsoon.',
        department: 'PWD',
        timelineLabel: 'Before monsoon onset',
        deadline: makeDate('2024-08-14', 60),
        confidence: 'Medium',
        status: 'approved',
        sourcePage: 3,
        sourceParagraph: 2,
        editable: true,
        lastUpdated: nowStamp(),
      },
      {
        id: 'case-1-dir-3',
        number: 3,
        text: 'A joint inspection note shall be filed with photographs and geo-tagged evidence within 21 days.',
        department: 'Municipal Corporation',
        timelineLabel: '21 days from order',
        deadline: makeDate('2024-08-14', 21),
        confidence: 'High',
        status: 'approved',
        sourcePage: 4,
        sourceParagraph: 11,
        editable: true,
        lastUpdated: nowStamp(),
      },
    ],
    activity: [
      { id: 'act-1', timestamp: auditStamp('2024-08-14', 1), user: 'Ananya Sharma', role: 'Admin', action: 'Case verified', item: 'Case summary', caseReference: 'WP(C) 4521/2024', changeDetail: 'Marked verified and routed to Municipal Corporation.' },
      { id: 'act-2', timestamp: auditStamp('2024-08-14', 2), user: 'Rohit Malhotra', role: 'Legal Cell Officer', action: 'Deadline normalized', item: 'Directive 1', caseReference: 'WP(C) 4521/2024', changeDetail: 'Converted six-week instruction to a hard date.' },
    ],
    lastUpdated: '2025-05-05T10:40:00.000Z',
  },
  {
    id: 'case-2',
    caseNumber: 'SWP 1203/2024',
    title: 'Environmental clearance order',
    court: 'Rajasthan High Court',
    bench: 'Justice N. K. Bansal',
    subject: 'Environmental clearance order',
    orderDate: '2024-11-09',
    disposal: 'Disposed',
    status: 'Pending verification',
    appealWindowActive: true,
    appealDeadline: makeDate('2024-11-09', 30),
    recommendation: 'Consider Appeal',
    uploadedBy: 'N. Singh',
    uploadTime: '2025-05-04T08:12:00.000Z',
    assignedTo: 'Forest Department',
    ocrQuality: 'Medium',
    verifiedCount: 3,
    flaggedCount: 2,
    identity: { petitioner: 'Green Earth Forum', respondent: 'State of Rajasthan' },
    directives: [
      { id: 'case-2-dir-1', number: 1, text: 'The Forest Department shall submit a revised compensatory plantation plan within 45 days of the order.', department: 'Forest Department', timelineLabel: '45 days from order', deadline: makeDate('2024-11-09', 45), confidence: 'High', status: 'pending', sourcePage: 5, sourceParagraph: 7, editable: true, lastUpdated: nowStamp() },
      { id: 'case-2-dir-2', number: 2, text: 'The petitioner shall deposit environmental restoration costs as determined by the committee.', department: 'Requires Designation', timelineLabel: 'Ambiguous monetary condition', deadline: makeDate('2024-11-09', 60), confidence: 'Low', status: 'flagged', flaggedPhrase: 'as determined by the committee', sourcePage: 6, sourceParagraph: 3, editable: true, lastUpdated: nowStamp() },
      { id: 'case-2-dir-3', number: 3, text: 'District administration shall hold a public hearing and publish the minutes on the state portal.', department: 'Forest Department', timelineLabel: 'Within 21 days', deadline: makeDate('2024-11-09', 21), confidence: 'Medium', status: 'pending', sourcePage: 6, sourceParagraph: 9, editable: true, lastUpdated: nowStamp() },
      { id: 'case-2-dir-4', number: 4, text: 'A compliance affidavit shall be filed before the next listing date.', department: 'Forest Department', timelineLabel: 'Next listing date', deadline: makeDate('2024-11-09', 28), confidence: 'Medium', status: 'flagged', flaggedPhrase: 'next listing date', sourcePage: 7, sourceParagraph: 4, editable: true, lastUpdated: nowStamp() },
      { id: 'case-2-dir-5', number: 5, text: 'All site activities shall remain suspended until a fresh environmental clearance is issued.', department: 'Forest Department', timelineLabel: 'Immediate and continuing', deadline: makeDate('2024-11-09', 0), confidence: 'High', status: 'pending', sourcePage: 8, sourceParagraph: 12, editable: true, lastUpdated: nowStamp() },
    ],
    activity: [{ id: 'act-3', timestamp: auditStamp('2024-11-10', 1), user: 'Karan Bhatia', role: 'Verification Officer', action: 'Item flagged', item: 'Directive 2', caseReference: 'SWP 1203/2024', changeDetail: 'Flagged ambiguous payment condition for legal review.' }],
    lastUpdated: '2025-05-05T15:05:00.000Z',
  },
  {
    id: 'case-3',
    caseNumber: 'OA 892/2024',
    title: 'Service matter — seniority list revision',
    court: 'Central Administrative Tribunal',
    bench: 'Hon. Member (A) Anjali Rao',
    subject: 'Service matter — seniority list revision',
    orderDate: '2024-03-21',
    disposal: 'Allowed',
    status: 'Verified',
    appealWindowActive: false,
    appealDeadline: makeDate('2024-03-21', 90),
    recommendation: 'Comply',
    uploadedBy: 'S. Verma',
    uploadTime: '2025-05-01T13:28:00.000Z',
    assignedTo: 'DOPT',
    ocrQuality: 'High',
    verifiedCount: 2,
    flaggedCount: 0,
    identity: { petitioner: 'Union of Officers Association', respondent: 'Department of Personnel & Training' },
    directives: [
      { id: 'case-3-dir-1', number: 1, text: 'The seniority list shall be reissued after excluding the names found inconsistent with the roster rules.', department: 'DOPT', timelineLabel: '30 days from order', deadline: makeDate('2024-03-21', 30), confidence: 'High', status: 'approved', sourcePage: 2, sourceParagraph: 6, editable: true, editedBy: 'Ananya Sharma', editedAt: '2025-05-02T11:22:00.000Z', reason: 'Standardized party references for downstream action.', lastUpdated: nowStamp() },
      { id: 'case-3-dir-2', number: 2, text: 'Speaking orders shall be communicated individually to affected officers within two weeks.', department: 'DOPT', timelineLabel: '2 weeks from order', deadline: makeDate('2024-03-21', 14), confidence: 'High', status: 'approved', sourcePage: 3, sourceParagraph: 4, editable: true, lastUpdated: nowStamp() },
    ],
    activity: [{ id: 'act-4', timestamp: auditStamp('2024-03-22', 1), user: 'Ananya Sharma', role: 'Admin', action: 'Appeal window lapsed', item: 'Case summary', caseReference: 'OA 892/2024', changeDetail: 'Marked overdue and sent to departmental implementation.' }],
    lastUpdated: '2025-05-04T16:10:00.000Z',
  },
  {
    id: 'case-4',
    caseNumber: 'WP(PIL) 77/2024',
    title: 'Road safety directive',
    court: 'Bombay High Court',
    bench: 'Justice P. K. Deshmukh',
    subject: 'Road safety directive',
    orderDate: '2024-12-02',
    disposal: 'Allowed',
    status: 'In verification',
    appealWindowActive: true,
    appealDeadline: makeDate('2024-12-02', 30),
    recommendation: 'Consider Appeal',
    uploadedBy: 'P. Joshi',
    uploadTime: '2025-05-02T09:15:00.000Z',
    assignedTo: 'PWD',
    ocrQuality: 'Medium',
    verifiedCount: 3,
    flaggedCount: 1,
    identity: { petitioner: 'Citizens for Safe Roads', respondent: 'State of Maharashtra' },
    directives: [
      { id: 'case-4-dir-1', number: 1, text: 'The Public Works Department shall install reflective signage and road markings at the identified accident-prone stretches within 60 days.', department: 'PWD', timelineLabel: '60 days from order', deadline: makeDate('2024-12-02', 60), confidence: 'High', status: 'approved', sourcePage: 2, sourceParagraph: 9, editable: true, lastUpdated: nowStamp() },
      { id: 'case-4-dir-2', number: 2, text: 'A status affidavit shall be filed after completion of the first phase of works.', department: 'PWD', timelineLabel: 'After phase 1 completion', deadline: makeDate('2024-12-02', 75), confidence: 'Medium', status: 'flagged', flaggedPhrase: 'after completion of the first phase', sourcePage: 3, sourceParagraph: 5, editable: true, lastUpdated: nowStamp() },
      { id: 'case-4-dir-3', number: 3, text: 'Traffic police shall conduct monthly safety drives and file a consolidated report every quarter.', department: 'PWD', timelineLabel: 'Monthly and quarterly', deadline: makeDate('2024-12-02', 90), confidence: 'High', status: 'approved', sourcePage: 4, sourceParagraph: 12, editable: true, lastUpdated: nowStamp() },
      { id: 'case-4-dir-4', number: 4, text: 'The matter shall be placed before the empowered committee for a coordinated transport safety plan.', department: 'Requires Designation', timelineLabel: 'Committee routing required', deadline: makeDate('2024-12-02', 14), confidence: 'Low', status: 'pending', sourcePage: 5, sourceParagraph: 1, editable: true, lastUpdated: nowStamp() },
    ],
    activity: [{ id: 'act-5', timestamp: auditStamp('2024-12-03', 1), user: 'Karan Bhatia', role: 'Verification Officer', action: 'Item flagged', item: 'Directive 2', caseReference: 'WP(PIL) 77/2024', changeDetail: 'Marked for legal opinion because timing is contingent.' }],
    lastUpdated: '2025-05-05T08:40:00.000Z',
  },
  {
    id: 'case-5',
    caseNumber: 'CS(OS) 334/2024',
    title: 'Property dispute — government land',
    court: 'Delhi High Court',
    bench: 'Justice V. A. Kapoor',
    subject: 'Property dispute — government land',
    orderDate: '2024-10-18',
    disposal: 'Disposed',
    status: 'Verified',
    appealWindowActive: true,
    appealDeadline: makeDate('2024-10-18', 30),
    recommendation: 'Consider Appeal',
    uploadedBy: 'A. Verma',
    uploadTime: '2025-05-05T06:55:00.000Z',
    assignedTo: 'L&DO',
    ocrQuality: 'High',
    verifiedCount: 2,
    flaggedCount: 1,
    identity: { petitioner: 'Heritage Trust', respondent: 'Lt. Governor, NCT of Delhi' },
    directives: [
      { id: 'case-5-dir-1', number: 1, text: 'The Land and Development Office shall complete site demarcation and submit the map with khasra details within 30 days.', department: 'L&DO', timelineLabel: '30 days from order', deadline: makeDate('2024-10-18', 30), confidence: 'High', status: 'approved', sourcePage: 2, sourceParagraph: 10, editable: true, editedBy: 'Dr. Meera Iyer', editedAt: '2025-05-05T12:30:00.000Z', reason: 'Updated department naming to match deployment roster.', lastUpdated: nowStamp() },
      { id: 'case-5-dir-2', number: 2, text: 'Any transfer proposal shall be placed before the competent authority after the survey report is received.', department: 'L&DO', timelineLabel: 'After survey report', deadline: makeDate('2024-10-18', 45), confidence: 'Medium', status: 'flagged', flaggedPhrase: 'after the survey report is received', sourcePage: 4, sourceParagraph: 6, editable: true, lastUpdated: nowStamp() },
    ],
    activity: [{ id: 'act-6', timestamp: auditStamp('2024-10-19', 1), user: 'Ananya Sharma', role: 'Admin', action: 'Appeal review queued', item: 'Case summary', caseReference: 'CS(OS) 334/2024', changeDetail: 'Sent to legal cell for appeal decision.' }],
    lastUpdated: '2025-05-05T09:55:00.000Z',
  },
];

export const mockAuditLog: AuditEntry[] = mockCases.flatMap((caseItem) => caseItem.activity);

export const roleDefaultRoute: Record<Role, string> = {
  Admin: '/dashboard',
  'Legal Cell Officer': '/dashboard',
  'Department Head': '/dashboard',
  'Verification Officer': '/dashboard',
};

export const getCaseById = (caseId: string | undefined) => mockCases.find((caseItem) => caseItem.id === caseId);

export const getRoleLabel = (role: Role) => {
  switch (role) {
    case 'Admin':
      return 'Admin / CCMS Operator';
    case 'Legal Cell Officer':
      return 'Legal Cell Officer';
    case 'Department Head':
      return 'Department Head';
    default:
      return 'Verification Officer';
  }
};

export const getInitials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const formatShortDate = (date: string) => format(parseISO(date), 'dd MMM yyyy');
export const formatShortDateTime = (date: string) => format(parseISO(date), 'dd MMM yyyy, HH:mm');
export const formatDeadlineWithRelative = (date: string) => {
  const parsed = parseISO(date);
  return `${format(parsed, 'dd MMM')} · ${formatDistanceToNow(parsed, { addSuffix: true })}`;
};

export const isOverdue = (date: string) => isBefore(parseISO(date), new Date()) && differenceInCalendarDays(new Date(), parseISO(date)) > 0;

export const createJwt = (email: string, role: Role) =>
  btoa(JSON.stringify({ sub: email, role, issuedAt: Date.now() }));