import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuditEntry, CaseRecord, DemoUser, Directive, Role } from './lib';
import { createJwt, demoUsers, mockAuditLog, mockCases } from './lib';

interface AuthState {
  user: DemoUser | null;
  token: string | null;
  login: (email: string, password: string) => DemoUser | null;
  logout: () => void;
}

interface CaseState {
  cases: CaseRecord[];
  auditLog: AuditEntry[];
  updateDirective: (caseId: string, directiveId: string, patch: Partial<Directive>, auditMessage?: string) => void;
  updateDirectiveStatus: (caseId: string, directiveId: string, status: Directive['status'], auditMessage: string) => void;
  updateCaseStatus: (caseId: string, status: string, auditMessage: string) => void;
  appendAudit: (entry: AuditEntry) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: (email, password) => {
        const user = demoUsers.find((candidate) => candidate.email === email && candidate.password === password) ?? null;
        if (!user) return null;
        set({ user, token: createJwt(user.email, user.role) });
        return user;
      },
      logout: () => set({ user: null, token: null }),
    }),
    { name: 'nyaayasetu-auth', partialize: (state) => ({ user: state.user, token: state.token }) },
  ),
);

export const useCaseStore = create<CaseState>()(
  persist(
    (set) => ({
      cases: mockCases,
      auditLog: mockAuditLog,
      updateDirective: (caseId, directiveId, patch, auditMessage) => {
        set((state) => ({
          cases: state.cases.map((caseItem) =>
            caseItem.id !== caseId
              ? caseItem
              : {
                  ...caseItem,
                  directives: caseItem.directives.map((directive) =>
                    directive.id !== directiveId ? directive : { ...directive, ...patch, lastUpdated: new Date().toISOString() },
                  ),
                  lastUpdated: new Date().toISOString(),
                },
          ),
          auditLog: auditMessage
            ? [
                {
                  id: crypto.randomUUID(),
                  timestamp: new Date().toISOString(),
                  user: 'Current reviewer',
                  role: 'Admin' as Role,
                  action: 'Directive updated',
                  item: directiveId,
                  caseReference: state.cases.find((caseItem) => caseItem.id === caseId)?.caseNumber ?? caseId,
                  changeDetail: auditMessage,
                },
                ...state.auditLog,
              ]
            : state.auditLog,
        }));
      },
      updateDirectiveStatus: (caseId, directiveId, status, auditMessage) => {
        set((state) => ({
          cases: state.cases.map((caseItem) =>
            caseItem.id !== caseId
              ? caseItem
              : {
                  ...caseItem,
                  directives: caseItem.directives.map((directive) =>
                    directive.id !== directiveId ? directive : { ...directive, status, lastUpdated: new Date().toISOString() },
                  ),
                  lastUpdated: new Date().toISOString(),
                },
          ),
          auditLog: [
            {
              id: crypto.randomUUID(),
              timestamp: new Date().toISOString(),
              user: 'Current reviewer',
              role: 'Admin' as Role,
              action: 'Directive status changed',
              item: directiveId,
              caseReference: state.cases.find((caseItem) => caseItem.id === caseId)?.caseNumber ?? caseId,
              changeDetail: auditMessage,
            },
            ...state.auditLog,
          ],
        }));
      },
      updateCaseStatus: (caseId, status, auditMessage) => {
        set((state) => ({
          cases: state.cases.map((caseItem) => (caseItem.id !== caseId ? caseItem : { ...caseItem, status, lastUpdated: new Date().toISOString() })),
          auditLog: [
            {
              id: crypto.randomUUID(),
              timestamp: new Date().toISOString(),
              user: 'System',
              role: 'Admin' as Role,
              action: 'Case updated',
              item: caseId,
              caseReference: state.cases.find((caseItem) => caseItem.id === caseId)?.caseNumber ?? caseId,
              changeDetail: auditMessage,
            },
            ...state.auditLog,
          ],
        }));
      },
      appendAudit: (entry) => set((state) => ({ auditLog: [entry, ...state.auditLog] })),
    }),
    { name: 'nyaayasetu-cases', partialize: (state) => ({ cases: state.cases, auditLog: state.auditLog }) },
  ),
);