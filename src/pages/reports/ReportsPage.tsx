import React from 'react';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_ANALYTICS } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { BarChart3, Clock, Shield, MessageSquare, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const ReportsPage: React.FC = () => {
    const { isMockEnabled } = useMockData();

    if (!isMockEnabled) return <div className="max-w-6xl mx-auto space-y-5"><PageHeader title="Analytics & Reports" /><EmptyState icon={BarChart3} title="No data" description="Enable mock data to preview analytics." /></div>;

    const { overview, volume, topSenders, busyHours, teamPerformance } = MOCK_ANALYTICS;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <PageHeader title="Analytics & Reports" subtitle="Monitor your team's performance and email trends." />

            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={MessageSquare} label="Open Threads" value={String(overview.openThreads)} trend="-5 from yesterday" up />
                <StatCard icon={Clock} label="Avg Response Time" value={overview.avgResponseTime} trend="-3m from avg" up />
                <StatCard icon={Shield} label="SLA Compliance" value={`${(overview.slaCompliance * 100).toFixed(0)}%`} trend="+1% this week" up />
                <StatCard icon={TrendingUp} label="Total Messages" value={overview.totalMessages.toLocaleString()} trend="+42 today" up />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Volume chart (simplified bar representation) */}
                <div className="lg:col-span-2 bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-4">Email Volume (Last 7 Days)</h3>
                    <div className="flex items-end gap-3 h-40">
                        {volume.map((v, i) => {
                            const maxVal = Math.max(...volume.map(d => d.inbound + d.outbound));
                            const totalH = ((v.inbound + v.outbound) / maxVal) * 100;
                            const inH = (v.inbound / (v.inbound + v.outbound)) * totalH;
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <div className="w-full flex flex-col justify-end" style={{ height: '140px' }}>
                                        <div className="bg-[var(--color-primary)] rounded-t" style={{ height: `${inH}%` }} title={`Inbound: ${v.inbound}`} />
                                        <div className="bg-[var(--color-accent)] rounded-b" style={{ height: `${totalH - inH}%` }} title={`Outbound: ${v.outbound}`} />
                                    </div>
                                    <span className="text-[10px] text-[var(--color-text-muted)]">{new Date(v.date).toLocaleDateString('en', { weekday: 'short' })}</span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[var(--color-card-border)]">
                        <span className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]"><div className="w-2.5 h-2.5 rounded-sm bg-[var(--color-primary)]" />Inbound</span>
                        <span className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]"><div className="w-2.5 h-2.5 rounded-sm bg-[var(--color-accent)]" />Outbound</span>
                    </div>
                </div>

                {/* Top Senders */}
                <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-4">Top Senders</h3>
                    <div className="space-y-3">
                        {topSenders.map((s, i) => (
                            <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-7 h-7 rounded-full bg-[var(--color-background)] flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)] shrink-0">{s.email.charAt(0).toUpperCase()}</div>
                                    <span className="text-sm text-[var(--color-text-primary)] truncate">{s.email}</span>
                                </div>
                                <span className="text-sm font-semibold text-[var(--color-text-primary)] ml-2">{s.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Busy Hours */}
                <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-4">Busiest Hours</h3>
                    <div className="flex items-end gap-2 h-32">
                        {busyHours.map((h, i) => {
                            const maxH = Math.max(...busyHours.map(b => b.count));
                            const pct = (h.count / maxH) * 100;
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <div className="w-full bg-[var(--color-accent)]/30 rounded-t flex items-end justify-center" style={{ height: '110px' }}>
                                        <div className="w-full bg-[var(--color-accent)] rounded-t transition-all" style={{ height: `${pct}%` }} />
                                    </div>
                                    <span className="text-[10px] text-[var(--color-text-muted)]">{h.hour}:00</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Team Performance */}
                <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-4">Team Performance</h3>
                    <div className="space-y-4">
                        {teamPerformance.map((t, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-[var(--color-background)]/30 rounded-lg">
                                <div>
                                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">{t.team}</p>
                                    <p className="text-xs text-[var(--color-text-muted)]">Avg response: {t.avgResponseTime} · {t.resolvedThreads} resolved</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-[var(--color-primary)]">{(t.slaCompliance * 100).toFixed(0)}%</p>
                                    <p className="text-[10px] text-[var(--color-text-muted)]">SLA</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ icon: React.FC<{ className?: string }>; label: string; value: string; trend: string; up: boolean }> = ({ icon: Icon, label, value, trend, up }) => (
    <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5">
        <div className="flex items-center justify-between mb-2">
            <Icon className="w-5 h-5 text-[var(--color-accent)]" />
            <span className={`flex items-center gap-0.5 text-xs font-medium ${up ? 'text-emerald-600' : 'text-red-500'}`}>
                {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}{trend}
            </span>
        </div>
        <p className="text-2xl font-bold text-[var(--color-text-primary)]">{value}</p>
        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{label}</p>
    </div>
);

export default ReportsPage;
