import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_SLA_POLICIES } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Shield, Plus, ChevronDown, ChevronRight, Clock } from 'lucide-react';

const formatMinutes = (m: number) => m >= 1440 ? `${m / 1440}d` : m >= 60 ? `${m / 60}h` : `${m}m`;

const SLAPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const policies = isMockEnabled ? MOCK_SLA_POLICIES : [];

    if (!isMockEnabled) return <div className="max-w-5xl mx-auto space-y-5"><PageHeader title="SLA Policies" /><EmptyState icon={Shield} title="No SLA policies" description="Enable mock data to preview SLA management." /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-5">
            <PageHeader title="SLA Policies" subtitle="Define response and resolution time targets for your team."
                actions={<button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> New Policy</button>} />

            <div className="space-y-3">
                {policies.map(policy => (
                    <div key={policy.id} className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-[var(--color-background)]/20" onClick={() => setExpandedId(expandedId === policy.id ? null : policy.id)}>
                            <div className="flex items-center gap-3">
                                {expandedId === policy.id ? <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)]" /> : <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />}
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{policy.name}</h3>
                                        {policy.isDefault && <StatusBadge label="Default" variant="primary" />}
                                    </div>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{policy.threadsCovered} threads · {policy.breachesCount} breaches</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-sm font-bold text-[var(--color-primary)]">{(policy.complianceRate * 100).toFixed(0)}%</p>
                                    <p className="text-[10px] text-[var(--color-text-muted)]">Compliance</p>
                                </div>
                                <StatusBadge label={policy.businessHours.enabled ? 'Business Hours' : '24/7'} variant={policy.businessHours.enabled ? 'info' : 'success'} />
                            </div>
                        </div>

                        {expandedId === policy.id && (
                            <div className="px-5 pb-5 border-t border-[var(--color-card-border)] pt-4">
                                <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">Targets</h4>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead><tr className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">
                                            <th className="pb-2">Metric</th><th className="pb-2">Priority</th><th className="pb-2">Target</th>
                                        </tr></thead>
                                        <tbody className="divide-y divide-[var(--color-card-border)]/50">
                                            {policy.targets.map((t, i) => (
                                                <tr key={i}>
                                                    <td className="py-2 flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-[var(--color-accent)]" />{t.metric.replace('_', ' ')}</td>
                                                    <td className="py-2"><StatusBadge label={t.priority} variant={t.priority === 'high' ? 'error' : t.priority === 'normal' ? 'warning' : 'neutral'} /></td>
                                                    <td className="py-2 font-mono font-medium">{formatMinutes(t.targetMinutes)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {policy.businessHours.enabled && (
                                    <div className="mt-4 pt-3 border-t border-[var(--color-card-border)]">
                                        <p className="text-xs text-[var(--color-text-muted)]">Business hours: {policy.businessHours.timezone} · Mon–Fri {Object.values(policy.businessHours.days)[0]?.start || '09:00'}–{Object.values(policy.businessHours.days)[0]?.end || '17:00'}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SLAPage;
