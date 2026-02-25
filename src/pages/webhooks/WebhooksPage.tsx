import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_WEBHOOKS } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Webhook, Plus, Trash2, ExternalLink, RefreshCw } from 'lucide-react';

const WebhooksPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [webhooks, setWebhooks] = useState(isMockEnabled ? [...MOCK_WEBHOOKS] : []);
    const handleDelete = (id: string) => setWebhooks(prev => prev.filter(w => w.id !== id));

    if (!isMockEnabled) return <div className="max-w-5xl mx-auto space-y-5"><PageHeader title="Webhooks" /><EmptyState icon={Webhook} title="No webhooks" description="Enable mock data to preview webhooks." /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-5">
            <PageHeader title="Webhooks" subtitle="Send real-time event notifications to external services."
                actions={<button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> Add Webhook</button>} />

            <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-[var(--color-card-border)]">
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Endpoint</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Events</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Status</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40 w-24">Actions</th>
                    </tr></thead>
                    <tbody className="divide-y divide-[var(--color-card-border)]">
                        {webhooks.map(wh => (
                            <tr key={wh.id} className="hover:bg-[var(--color-background)]/30">
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-2">
                                        <ExternalLink className="w-3.5 h-3.5 text-[var(--color-text-muted)] shrink-0" />
                                        <span className="text-sm font-mono text-[var(--color-text-primary)] truncate max-w-sm">{wh.url}</span>
                                    </div>
                                    <p className="text-[10px] text-[var(--color-text-muted)]/60 mt-0.5 pl-5">Last triggered: {wh.lastTriggeredAt ? new Date(wh.lastTriggeredAt).toLocaleDateString() : 'Never'}</p>
                                </td>
                                <td className="px-5 py-3">
                                    <div className="flex flex-wrap gap-1">{wh.events.map(e => <span key={e} className="text-[10px] px-1.5 py-0.5 bg-[var(--color-background)] text-[var(--color-text-muted)] rounded-full">{e}</span>)}</div>
                                </td>
                                <td className="px-5 py-3">
                                    <StatusBadge label={wh.status} variant={wh.status === 'active' ? 'success' : 'error'} dot />
                                    {wh.consecutiveFailures > 0 && <p className="text-[10px] text-red-500 mt-0.5">{wh.consecutiveFailures} failures</p>}
                                </td>
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-1">
                                        <button className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)]" title="Test"><RefreshCw className="w-3.5 h-3.5" /></button>
                                        <button onClick={() => handleDelete(wh.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-[var(--color-text-muted)] hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default WebhooksPage;
