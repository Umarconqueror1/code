import React from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import Tabs from '../../components/ui/Tabs';
import { MOCK_NOTIFICATIONS } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Bell, CheckCheck, Mail, AlertTriangle, AtSign, Settings as SettingsIcon } from 'lucide-react';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
    thread_assigned: Mail, new_message: Mail, sla_warning: AlertTriangle, mention: AtSign, system: SettingsIcon,
};

const NotificationsPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [activeTab, setActiveTab] = React.useState('feed');
    const notifications = isMockEnabled ? MOCK_NOTIFICATIONS : [];

    if (!isMockEnabled) return <div className="max-w-5xl mx-auto space-y-5"><PageHeader title="Notifications" /><EmptyState icon={Bell} title="No notifications" description="Enable mock data to preview notifications." /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-5">
            <PageHeader title="Notifications" subtitle="View and manage your notification preferences."
                actions={<button className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-secondary)] transition-colors"><CheckCheck className="w-4 h-4" /> Mark all read</button>} />

            <Tabs tabs={[{ id: 'feed', label: 'Feed' }, { id: 'preferences', label: 'Preferences' }]} activeTab={activeTab} onChange={setActiveTab} />

            {activeTab === 'feed' && (
                <div className="space-y-2">
                    {notifications.map(n => {
                        const Icon = iconMap[n.type] || Bell;
                        return (
                            <div key={n.id} className={`flex items-start gap-3 p-4 bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] ${!n.read ? 'border-l-2 border-l-[var(--color-primary)]' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${!n.read ? 'bg-[var(--color-background)]' : 'bg-gray-50'}`}>
                                    <Icon className={`w-4 h-4 ${!n.read ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${!n.read ? 'font-semibold text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}`}>{n.message}</p>
                                    <p className="text-xs text-[var(--color-text-muted)]/60 mt-0.5">{new Date(n.createdAt).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                {!n.read && <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] shrink-0 mt-2" />}
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === 'preferences' && (
                <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-6 space-y-5">
                    {[
                        { label: 'New ticket assigned', desc: 'When a ticket is assigned to you', email: true, push: true },
                        { label: 'New message received', desc: 'When a customer replies', email: true, push: true },
                        { label: 'SLA breach warning', desc: 'Before an SLA target is about to breach', email: true, push: false },
                        { label: 'Mentions', desc: 'When someone mentions you in a note', email: false, push: true },
                        { label: 'System alerts', desc: 'Mailbox health, sync errors', email: true, push: false },
                    ].map(p => (
                        <div key={p.label} className="flex items-center justify-between py-3 border-b border-[var(--color-card-border)]/50 last:border-0">
                            <div>
                                <p className="text-sm font-medium text-[var(--color-text-primary)]">{p.label}</p>
                                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{p.desc}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <ToggleLabel label="Email" checked={p.email} />
                                <ToggleLabel label="Push" checked={p.push} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const ToggleLabel: React.FC<{ label: string; checked: boolean }> = ({ label, checked }) => (
    <label className="flex items-center gap-1.5 cursor-pointer">
        <div className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-[var(--color-primary)]' : 'bg-gray-200'}`}>
            <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
        </div>
        <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
    </label>
);

export default NotificationsPage;
