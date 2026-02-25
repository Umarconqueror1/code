import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_AUDIT_LOG } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { ScrollText, Search, Filter } from 'lucide-react';

const actionVariant: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    SETTINGS_UPDATED: 'info', MAILBOX_CREATED: 'success', USER_INVITED: 'info',
    ASSIGN: 'warning', TAG_ADD: 'neutral', RULE_TRIGGERED: 'primary' as any,
    STATUS_CHANGE: 'warning', REPLY_SENT: 'success',
};

const AuditPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [search, setSearch] = useState('');
    const [entityFilter, setEntityFilter] = useState('all');
    const logs = isMockEnabled ? MOCK_AUDIT_LOG : [];

    const filtered = logs.filter(l => {
        const matchesSearch = !search || l.details.toLowerCase().includes(search.toLowerCase()) || l.userName.toLowerCase().includes(search.toLowerCase());
        const matchesEntity = entityFilter === 'all' || l.entityType === entityFilter;
        return matchesSearch && matchesEntity;
    });

    const entities = [...new Set(logs.map(l => l.entityType))];

    if (!isMockEnabled) return <div className="max-w-6xl mx-auto space-y-5"><PageHeader title="Audit Log" /><EmptyState icon={ScrollText} title="No audit logs" description="Enable mock data to preview audit logs." /></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-5">
            <PageHeader title="Audit Log" subtitle="Track all changes and actions across your organization." />

            {/* Filters */}
            <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input type="text" placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--color-card-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none" />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-[var(--color-text-muted)]" />
                    <select value={entityFilter} onChange={e => setEntityFilter(e.target.value)}
                        className="px-3 py-2 text-sm border border-[var(--color-card-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none">
                        <option value="all">All entities</option>
                        {entities.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-[var(--color-card-border)]">
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Timestamp</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">User</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Action</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Entity</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Details</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">IP</th>
                    </tr></thead>
                    <tbody className="divide-y divide-[var(--color-card-border)]">
                        {filtered.map(log => (
                            <tr key={log.id} className="hover:bg-[var(--color-background)]/30">
                                <td className="px-5 py-3 text-xs text-[var(--color-text-muted)] whitespace-nowrap">{new Date(log.createdAt).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-[var(--color-background)] flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)]">{log.userName.charAt(0)}</div>
                                        <span className="text-sm text-[var(--color-text-primary)]">{log.userName}</span>
                                    </div>
                                </td>
                                <td className="px-5 py-3"><StatusBadge label={log.action.replace(/_/g, ' ')} variant={actionVariant[log.action] || 'neutral'} /></td>
                                <td className="px-5 py-3 text-sm text-[var(--color-text-muted)]">{log.entityType}</td>
                                <td className="px-5 py-3 text-sm text-[var(--color-text-primary)] max-w-xs truncate">{log.details}</td>
                                <td className="px-5 py-3 text-xs text-[var(--color-text-muted)] font-mono">{log.ipAddress || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AuditPage;
