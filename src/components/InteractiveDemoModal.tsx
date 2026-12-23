import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  LogIn,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { portfolioData, type DemoKey, type QcAuditItem } from '../data/portfolio';
import { useModalA11y } from '../lib/useModalA11y';

interface InteractiveDemoModalProps {
  demoKey: DemoKey | null;
  instantEnter?: boolean;
  initialQcTab?: 'overview' | 'roles' | 'audit';
  initialLidarRange?: 'yesterday' | 'last7' | 'last14' | 'last30' | 'allTime';
  onClose: () => void;
  onNotify: (message: string) => void;
}

const LIDAR_RANGES: Array<{ id: 'yesterday' | 'last7' | 'last14' | 'last30' | 'allTime'; label: string; maxDays: number }> = [
  { id: 'yesterday', label: 'Yesterday', maxDays: 1 },
  { id: 'last7', label: '7 Days', maxDays: 7 },
  { id: 'last14', label: '14 Days', maxDays: 14 },
  { id: 'last30', label: '30 Days', maxDays: 30 },
  { id: 'allTime', label: 'All Time', maxDays: 999 },
];

export function InteractiveDemoModal({
  demoKey,
  instantEnter = false,
  initialQcTab = 'overview',
  initialLidarRange = 'allTime',
  onClose,
  onNotify,
}: InteractiveDemoModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [authenticated, setAuthenticated] = useState<Record<DemoKey, boolean>>({
    qc: false,
    lidar: false,
  });
  const [userInput, setUserInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // QC Sandbox state
  const [qcTab, setQcTab] = useState<'overview' | 'roles' | 'audit'>(initialQcTab);
  const [qcShift, setQcShift] = useState<'ALL' | 'M' | 'N' | 'ON'>('ALL');
  const [qcSearch, setQcSearch] = useState('');
  const [qcRole, setQcRole] = useState<'ALL' | 'Admin' | 'SSV' | 'SV' | 'QC'>('ALL');
  const [auditItems, setAuditItems] = useState<QcAuditItem[]>(() =>
    portfolioData.demoData.qc.audit.map((item) => ({ ...item }))
  );

  // LiDAR Sandbox state
  const [lidarRange, setLidarRange] = useState<'yesterday' | 'last7' | 'last14' | 'last30' | 'allTime'>(initialLidarRange);

  useModalA11y(Boolean(demoKey), onClose, containerRef);

  useEffect(() => {
    if (!demoKey) return;
    const meta = portfolioData.demoData[demoKey];
    setUserInput(meta.user);
    setPassInput(meta.pass);
    setLoginError(null);
    if (instantEnter) {
      setAuthenticated((prev) => ({ ...prev, [demoKey]: true }));
    }
    if (demoKey === 'qc') setQcTab(initialQcTab);
    if (demoKey === 'lidar') setLidarRange(initialLidarRange);
  }, [demoKey, instantEnter, initialQcTab, initialLidarRange]);

  const qcFilteredRows = useMemo(() => {
    const q = qcSearch.trim().toLowerCase();
    return portfolioData.demoData.qc.rows.filter((row) => {
      const matchShift = qcShift === 'ALL' || row.shift === qcShift;
      const matchSearch = !q || row.name.toLowerCase().includes(q);
      return matchShift && matchSearch;
    });
  }, [qcShift, qcSearch]);

  const qcStats = useMemo(() => {
    const totalPassed = qcFilteredRows.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = qcFilteredRows.reduce((sum, r) => sum + r.failed, 0);
    const avgRate = qcFilteredRows.length
      ? (qcFilteredRows.reduce((sum, r) => sum + r.rate, 0) / qcFilteredRows.length).toFixed(1)
      : '0.0';
    return { totalPassed, totalFailed, avgRate };
  }, [qcFilteredRows]);

  const qcFilteredUsers = useMemo(
    () => portfolioData.demoData.qc.users.filter((user) => qcRole === 'ALL' || user.role === qcRole),
    [qcRole]
  );

  const lidarFiltered = useMemo(() => {
    const config = LIDAR_RANGES.find((r) => r.id === lidarRange) ?? LIDAR_RANGES[4];
    return portfolioData.demoData.lidar.tasks.filter((task) => task.daysAgo <= config.maxDays);
  }, [lidarRange]);

  const lidarCampaigns = useMemo(() => {
    const grouped = new Map<string, { count: number; artifacts: number; attribute: number; total: number }>();
    for (const task of lidarFiltered) {
      const existing = grouped.get(task.campaign) ?? { count: 0, artifacts: 0, attribute: 0, total: 0 };
      existing.count += 1;
      existing.artifacts += task.artifacts;
      existing.attribute += task.attribute;
      existing.total += task.total;
      grouped.set(task.campaign, existing);
    }
    return Array.from(grouped.entries()).map(([campaign, sums]) => ({
      campaign,
      count: sums.count,
      artifacts: Number((sums.artifacts / sums.count).toFixed(1)),
      attribute: Number((sums.attribute / sums.count).toFixed(1)),
      total: Number((sums.total / sums.count).toFixed(1)),
    }));
  }, [lidarFiltered]);

  if (!demoKey) return null;

  const meta = portfolioData.demoData[demoKey];
  const isLoggedIn = authenticated[demoKey];

  const handleLoginSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (userInput.trim() === meta.user && passInput === meta.pass) {
      setAuthenticated((prev) => ({ ...prev, [demoKey]: true }));
      setLoginError(null);
      return;
    }
    setLoginError(`Use demo credentials: ${meta.user} / ${meta.pass}`);
  };

  const handleRestore = (auditId: string) => {
    setAuditItems((prev) =>
      prev.map((item) =>
        item.id === auditId
          ? { ...item, restored: true, kind: 'restore', action: 'RESTORED' }
          : item
      )
    );
    onNotify('Audit entry rolled back in anonymized sandbox');
  };

  const scoreTone = (value: number) =>
    value >= 99 ? '#34D399' : value >= 90 ? '#FBBF24' : '#F87171';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        className="w-full max-w-5xl max-h-[92dvh] rounded-2xl border overflow-hidden flex flex-col modal-panel"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Header */}
        <div
          className="px-4 sm:px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <ShieldCheck className="size-4 shrink-0" style={{ color: 'var(--gold)' }} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-[11px] font-mono-tech font-medium" style={{ color: 'var(--gold)' }}>
                Anonymized Sandbox · No Real Company Data
              </span>
            </div>
            <h3
              id="demo-modal-title"
              className="text-sm sm:text-base font-semibold tracking-tight truncate"
            >
              {meta.title}
            </h3>
            <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
              {meta.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close interactive demo"
            className="size-10 rounded-xl btn-secondary flex items-center justify-center shrink-0"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 overscroll-contain">
          {!isLoggedIn ? (
            <div
              className="max-w-md mx-auto my-2 sm:my-6 rounded-2xl p-6 sm:p-8 border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono-tech font-medium"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  Interactive Sandbox
                </span>
                <span className="text-[11px] font-mono-tech" style={{ color: 'var(--ink-muted)' }}>
                  {meta.roleLabel}
                </span>
              </div>

              <h4 className="font-serif-display text-2xl font-semibold mb-1.5">Demo Access</h4>
              <p className="text-xs sm:text-sm leading-relaxed mb-5" style={{ color: 'var(--ink-secondary)' }}>
                Sign in with the sandbox credentials below to explore this enterprise interface safely without real company data.
              </p>

              <div
                className="p-3 rounded-xl mb-5 text-xs flex flex-wrap items-center justify-between gap-2 border"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <div className="font-mono-tech">
                  <span style={{ color: 'var(--ink-muted)' }}>User:</span>{' '}
                  <strong style={{ color: 'var(--accent)' }}>{meta.user}</strong>
                  <span className="mx-2" style={{ color: 'var(--border-strong)' }}>|</span>
                  <span style={{ color: 'var(--ink-muted)' }}>Pass:</span>{' '}
                  <strong style={{ color: 'var(--accent)' }}>{meta.pass}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthenticated((prev) => ({ ...prev, [demoKey]: true }))}
                  className="text-xs font-semibold underline"
                  style={{ color: 'var(--gold)' }}
                >
                  1-Click Enter
                </button>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="sandbox-user" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                    Username / Email
                  </label>
                  <input
                    id="sandbox-user"
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl text-base sm:text-sm font-mono-tech border outline-none focus-visible:outline-2"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  />
                </div>
                <div>
                  <label htmlFor="sandbox-pass" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                    Password
                  </label>
                  <input
                    id="sandbox-pass"
                    type="password"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl text-base sm:text-sm font-mono-tech border outline-none focus-visible:outline-2"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  />
                </div>

                {loginError && (
                  <p role="alert" className="text-xs font-medium" style={{ color: 'var(--danger)' }}>
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 btn-primary rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2"
                >
                  <LogIn className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Enter Interactive Demo</span>
                </button>
              </form>
            </div>
          ) : demoKey === 'qc' ? (
            <div>
              {/* Sub-tabs */}
              <div
                className="flex flex-wrap gap-2 mb-5 pb-4 border-b"
                style={{ borderColor: 'var(--border)' }}
                role="tablist"
                aria-label="QC Production Sandbox views"
              >
                {([
                  { id: 'overview', label: 'Overview & Shifts' },
                  { id: 'roles', label: 'Users & RBAC' },
                  { id: 'audit', label: 'Audit Log & Restore' },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={qcTab === tab.id}
                    aria-pressed={qcTab === tab.id}
                    onClick={() => setQcTab(tab.id)}
                    className="filter-tab h-9 px-3.5 rounded-lg text-xs font-medium"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {qcTab === 'overview' && (
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                    <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
                      <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>Active QCs</span>
                      <p className="font-mono-tech text-2xl font-semibold mt-1">{qcFilteredRows.length}</p>
                    </div>
                    <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
                      <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>Avg Pass Rate</span>
                      <p className="font-mono-tech text-2xl font-semibold mt-1" style={{ color: 'var(--accent)' }}>{qcStats.avgRate}%</p>
                    </div>
                    <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
                      <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>Passed Labelers</span>
                      <p className="font-mono-tech text-2xl font-semibold mt-1" style={{ color: 'var(--success)' }}>{qcStats.totalPassed}</p>
                    </div>
                    <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
                      <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>Failed Labelers</span>
                      <p className="font-mono-tech text-2xl font-semibold mt-1" style={{ color: 'var(--danger)' }}>{qcStats.totalFailed}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by shift">
                      {(['ALL', 'M', 'N', 'ON'] as const).map((shift) => (
                        <button
                          key={shift}
                          type="button"
                          aria-pressed={qcShift === shift}
                          onClick={() => setQcShift(shift)}
                          className="filter-tab h-9 px-3 rounded-lg text-xs font-mono-tech font-medium"
                        >
                          {shift}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-60">
                      <Search
                        className="size-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'var(--ink-muted)' }}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <label htmlFor="qc-search" className="sr-only">Search QC specialist</label>
                      <input
                        id="qc-search"
                        type="text"
                        value={qcSearch}
                        onChange={(e) => setQcSearch(e.target.value)}
                        placeholder="Search QC specialist"
                        className="w-full h-10 pl-9 pr-3 rounded-lg text-base sm:text-xs border outline-none"
                        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
                    <table className="w-full min-w-[520px] text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
                          <th className="py-3 px-4 font-medium">QC Specialist</th>
                          <th className="py-3 px-4 font-medium">Shift</th>
                          <th className="py-3 px-4 font-medium">Passed / Target</th>
                          <th className="py-3 px-4 font-medium">Failed</th>
                          <th className="py-3 px-4 font-medium text-right">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                        {qcFilteredRows.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
                              No specialists match that filter.
                            </td>
                          </tr>
                        ) : (
                          qcFilteredRows.map((row) => (
                            <tr key={row.id}>
                              <td className="py-3 px-4 font-medium">{row.name}</td>
                              <td className="py-3 px-4">
                                <span
                                  className="px-2 py-0.5 rounded font-mono-tech font-medium text-[11px]"
                                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                                >
                                  {row.shift}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono-tech">{row.passed} / {row.target}</td>
                              <td className="py-3 px-4 font-mono-tech" style={{ color: 'var(--danger)' }}>{row.failed}</td>
                              <td
                                className="py-3 px-4 font-mono-tech font-semibold text-right"
                                style={{ color: row.rate >= 90 ? 'var(--success)' : 'var(--warning)' }}
                              >
                                {row.rate.toFixed(1)}%
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {qcTab === 'roles' && (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
                      Server-enforced PostgreSQL <code className="font-mono-tech text-xs px-1 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }}>handle_new_user()</code> invite-link lock and RLS scopes:
                    </p>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter users by role">
                      {(['ALL', 'Admin', 'SSV', 'SV', 'QC'] as const).map((role) => (
                        <button
                          key={role}
                          type="button"
                          aria-pressed={qcRole === role}
                          onClick={() => setQcRole(role)}
                          className="filter-tab h-9 px-3 rounded-lg text-xs font-mono-tech font-medium"
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {qcFilteredUsers.map((user) => (
                      <div
                        key={user.id}
                        className="p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">{user.name}</span>
                          <span
                            className="px-2 py-0.5 rounded text-[11px] font-mono-tech font-medium"
                            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                          >
                            {user.role}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-[11px] font-mono-tech"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                          >
                            Shift: {user.shift}
                          </span>
                        </div>
                        <span className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                          {user.scope}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {qcTab === 'audit' && (
                <div>
                  <p className="text-xs sm:text-sm mb-4" style={{ color: 'var(--ink-secondary)' }}>
                    Test one-click SQL RPC rollback on any un-restored entry below.
                  </p>
                  <div className="overflow-x-auto rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
                    <table className="w-full min-w-[580px] text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
                          <th className="py-3 px-4 font-medium">Target &amp; Actor</th>
                          <th className="py-3 px-4 font-medium">Action</th>
                          <th className="py-3 px-4 font-medium">Delta</th>
                          <th className="py-3 px-4 font-medium">Reason</th>
                          <th className="py-3 px-4 font-medium text-right">Rollback</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                        {auditItems.map((item) => {
                          const actionBg =
                            item.kind === 'delete'
                              ? 'var(--danger-soft)'
                              : item.kind === 'edit'
                              ? 'var(--warning-soft)'
                              : 'var(--success-soft)';
                          const actionColor =
                            item.kind === 'delete'
                              ? 'var(--danger)'
                              : item.kind === 'edit'
                              ? 'var(--warning)'
                              : 'var(--success)';

                          return (
                            <tr key={item.id}>
                              <td className="py-3 px-4">
                                <p className="font-semibold">{item.target}</p>
                                <p className="text-[11px] font-mono-tech" style={{ color: 'var(--ink-muted)' }}>
                                  [{item.shift}] {item.actor}
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className="px-2 py-0.5 rounded font-mono-tech text-[11px] font-medium"
                                  style={{ backgroundColor: actionBg, color: actionColor }}
                                >
                                  {item.action}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono-tech">{item.delta}</td>
                              <td className="py-3 px-4">
                                <span
                                  className="px-2 py-0.5 rounded text-[11px]"
                                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                                >
                                  {item.reason}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                {item.restored ? (
                                  <span
                                    className="inline-flex items-center gap-1 text-xs font-medium"
                                    style={{ color: 'var(--success)' }}
                                  >
                                    <CheckCircle2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
                                    Restored
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleRestore(item.id)}
                                    className="h-8 px-3 rounded-lg btn-secondary text-xs font-medium inline-flex items-center gap-1.5"
                                  >
                                    <RotateCcw className="size-3" strokeWidth={1.75} aria-hidden="true" />
                                    <span>Restore</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* LiDAR Quality Dashboard Sandbox */
            <div
              className="rounded-2xl p-4 sm:p-6 border"
              style={{
                background: 'linear-gradient(155deg, #0B101B 0%, #121B2E 100%)',
                borderColor: '#24324B',
                color: '#E7ECF6',
              }}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#24324B]">
                <div>
                  <p className="text-[11px] font-mono-tech text-[#7AB8FF] mb-1">
                    Signed in: demo@meti.ai · Apps Script REST API (Simulated)
                  </p>
                  <h4 className="text-lg sm:text-xl font-semibold text-white">
                    METI LiDAR Quality Dashboard
                  </h4>
                </div>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by date range">
                  {LIDAR_RANGES.map((range) => {
                    const active = lidarRange === range.id;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setLidarRange(range.id)}
                        className="h-9 px-3 rounded-full text-xs font-medium border transition-colors"
                        style={{
                          backgroundColor: active ? '#2563EB' : 'rgba(255,255,255,0.03)',
                          borderColor: active ? '#60A5FA' : '#2C3B57',
                          color: active ? '#FFFFFF' : '#A9B6CE',
                        }}
                      >
                        {range.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl p-5 mb-6 text-center border border-[#3B82F6]/30 bg-[#17233B]/75">
                <p className="font-mono-tech text-3xl sm:text-4xl font-semibold text-[#7AB8FF]">
                  {lidarFiltered.length}
                </p>
                <p className="text-xs text-[#A9B6CE] mt-1">LiDAR Tasks Matched</p>
              </div>

              <h5 className="text-xs font-mono-tech font-medium text-[#7AB8FF] mb-3">
                Campaign Accuracy Averages
              </h5>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                {lidarCampaigns.map((camp) => (
                  <div
                    key={camp.campaign}
                    className="p-4 rounded-xl bg-[#101829] border border-[#24324B]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-white truncate">{camp.campaign}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-tech font-medium bg-[#1D4ED8]/40 text-[#93C5FD] shrink-0">
                        {camp.count} {camp.count === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs font-mono-tech">
                      {[
                        { label: 'Artifacts', value: camp.artifacts },
                        { label: 'Attribute', value: camp.attribute },
                        { label: 'Total Accuracy', value: camp.total },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#17233B]/80 border border-[#24324B]"
                        >
                          <span className="flex items-center gap-2 text-[#A9B6CE]">
                            <span
                              className="size-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: scoreTone(metric.value) }}
                              aria-hidden="true"
                            />
                            {metric.label}
                          </span>
                          <span style={{ color: scoreTone(metric.value) }}>{metric.value.toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <h5 className="text-xs font-mono-tech font-medium text-[#7AB8FF] mb-3">
                Recent Task History
              </h5>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {lidarFiltered.map((task) => (
                  <div
                    key={task.id}
                    className="p-3.5 rounded-xl bg-[#101829] border border-[#24324B] flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-tech font-semibold text-white">{task.id}</p>
                      <p className="text-[11px] text-[#A9B6CE] truncate">
                        {task.campaign} · {task.date}
                      </p>
                    </div>
                    <span
                      className="font-mono-tech font-semibold px-2.5 py-1 rounded-lg bg-[#17233B] shrink-0"
                      style={{ color: scoreTone(task.total) }}
                    >
                      {task.total.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
