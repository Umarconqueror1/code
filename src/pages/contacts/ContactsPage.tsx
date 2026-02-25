import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import Tabs from '../../components/ui/Tabs';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_CONTACTS, MOCK_COMPANIES } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Users, Building2, Search, Plus, Mail, Phone, ExternalLink } from 'lucide-react';

const stageVariant: Record<string, 'success' | 'info' | 'warning' | 'neutral'> = {
    customer: 'success', lead: 'info', partner: 'warning',
};

const ContactsPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [activeTab, setActiveTab] = useState('contacts');
    const [search, setSearch] = useState('');

    const contacts = isMockEnabled ? MOCK_CONTACTS.filter(c => !search || c.fullName.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())) : [];
    const companies = isMockEnabled ? MOCK_COMPANIES.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase())) : [];

    if (!isMockEnabled) return <div className="max-w-6xl mx-auto space-y-5"><PageHeader title="CRM" /><EmptyState icon={Users} title="No contacts" description="Enable mock data to preview CRM." /></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-5">
            <PageHeader title="CRM" subtitle="Manage contacts and companies."
                actions={<button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> Add Contact</button>} />

            <div className="flex items-center gap-4">
                <Tabs tabs={[{ id: 'contacts', label: 'Contacts', icon: Users }, { id: 'companies', label: 'Companies', icon: Building2 }]} activeTab={activeTab} onChange={setActiveTab} />
                <div className="relative ml-auto">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
                        className="pl-9 pr-3 py-2 text-sm border border-[var(--color-card-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none w-60" />
                </div>
            </div>

            {activeTab === 'contacts' && (
                <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                    <table className="w-full text-left">
                        <thead><tr className="border-b border-[var(--color-card-border)]">
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Name</th>
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Company</th>
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Stage</th>
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Emails</th>
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Last Contact</th>
                        </tr></thead>
                        <tbody className="divide-y divide-[var(--color-card-border)]">
                            {contacts.map(c => (
                                <tr key={c.id} className="hover:bg-[var(--color-background)]/30 cursor-pointer">
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-[var(--color-background)] flex items-center justify-center text-xs font-bold text-[var(--color-primary)]">{c.fullName.charAt(0)}</div>
                                            <div>
                                                <p className="text-sm font-medium text-[var(--color-text-primary)]">{c.fullName}</p>
                                                <p className="text-xs text-[var(--color-text-muted)]">{c.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-sm text-[var(--color-text-muted)]">{c.company || '—'}</td>
                                    <td className="px-5 py-3"><StatusBadge label={c.stage} variant={stageVariant[c.stage] || 'neutral'} /></td>
                                    <td className="px-5 py-3 text-sm text-[var(--color-text-muted)]">{c.emailCount}</td>
                                    <td className="px-5 py-3 text-xs text-[var(--color-text-muted)]">{new Date(c.lastContactedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'companies' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {companies.map(co => (
                        <div key={co.id} className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5 hover:border-[var(--color-accent)] transition-colors">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{co.name}</h3>
                                    <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1 mt-0.5"><ExternalLink className="w-3 h-3" />{co.domain}</p>
                                </div>
                                <StatusBadge label={co.industry} variant="neutral" />
                            </div>
                            <div className="flex gap-4 text-xs text-[var(--color-text-muted)]">
                                <span><strong className="text-[var(--color-text-primary)]">{co.contactCount}</strong> contacts</span>
                                <span><strong className="text-[var(--color-text-primary)]">{co.threadCount}</strong> threads</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ContactsPage;
