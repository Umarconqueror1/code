import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import { useTranslation } from 'react-i18next';
import {
    LayoutTemplate,
    Plus,
    Mail,
    Calendar,
    Pencil,
    Trash2,
    Globe2,
    Building2,
    User
} from 'lucide-react';
import { useMockData } from '../../hooks/useMockData';

// Mock Data for Templates
const MOCK_EMAIL_TEMPLATES = [
    {
        id: 't1',
        name: 'Welcome Series - Day 1',
        description: 'Initial welcome email for new signups',
        subject: 'Welcome to {{organization_name}}! 🎉',
        scope: 'organization', // organization, team, personal
        lastUpdated: '2024-03-15'
    },
    {
        id: 't2',
        name: 'Bug Report Follow-up',
        description: 'Standardized response when engineering needs more details',
        subject: 'Update regarding your bug report #{{ticket_id}}',
        scope: 'team',
        lastUpdated: '2024-03-10'
    },
    {
        id: 't3',
        name: 'My Signature Response',
        description: 'Personal quick-reply closing',
        subject: 'Re: {{ticket_subject}}',
        scope: 'personal',
        lastUpdated: '2024-03-20'
    }
];

const MOCK_APPOINTMENT_TEMPLATES = [
    {
        id: 'a1',
        name: 'Technical Interview (Level 2)',
        description: 'Standard 45-min engineering interview',
        duration: '45 min',
        location: 'Google Meet',
        scope: 'organization',
        active: true
    },
    {
        id: 'a2',
        name: 'Client Onboarding Call',
        description: 'Initial setup and requirements gathering',
        duration: '60 min',
        location: 'Microsoft Teams',
        scope: 'team',
        active: true
    }
];

const TemplatesPage: React.FC = () => {
    const { t } = useTranslation();
    const { isMockEnabled } = useMockData();
    const [activeTab, setActiveTab] = useState<'email' | 'appointment'>('email');

    // State for templates
    const [emailTemplates, setEmailTemplates] = useState(MOCK_EMAIL_TEMPLATES);
    const [apptTemplates, setApptTemplates] = useState(MOCK_APPOINTMENT_TEMPLATES);

    const deleteEmailTemplate = (id: string) => setEmailTemplates(prev => prev.filter(t => t.id !== id));
    const deleteApptTemplate = (id: string) => setApptTemplates(prev => prev.filter(t => t.id !== id));

    const renderScopeIcon = (scope: string) => {
        switch (scope) {
            case 'organization': return <Globe2 className="w-3.5 h-3.5 text-blue-500" title="Organization" />;
            case 'team': return <Building2 className="w-3.5 h-3.5 text-emerald-500" title="Team" />;
            case 'personal': return <User className="w-3.5 h-3.5 text-purple-500" title="Personal" />;
            default: return null;
        }
    };

    if (!isMockEnabled) {
        return (
            <div className="max-w-6xl mx-auto space-y-6">
                <PageHeader title="Templates" />
                <EmptyState
                    icon={LayoutTemplate}
                    title="No templates available"
                    description="Enable mock data to preview the templates management system."
                />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
            <PageHeader
                title="Templates"
                subtitle="Create reusable email formats and appointment types to save time."
                actions={
                    <button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-primary)]">
                        <Plus className="w-4 h-4" />
                        {activeTab === 'email' ? 'New Email Template' : 'New Appointment Type'}
                    </button>
                }
            />

            {/* Tabs */}
            <div className="flex items-center gap-4 border-b border-[var(--color-card-border)] pb-0">
                <button
                    onClick={() => setActiveTab('email')}
                    className={`flex items-center gap-2 pb-3 px-1 border-b-2 text-sm font-medium transition-colors ${activeTab === 'email'
                        ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                        : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-card-border)]'}`}
                >
                    <Mail className="w-4 h-4" />
                    Email Templates
                </button>
                <button
                    onClick={() => setActiveTab('appointment')}
                    className={`flex items-center gap-2 pb-3 px-1 border-b-2 text-sm font-medium transition-colors ${activeTab === 'appointment'
                        ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                        : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-card-border)]'}`}
                >
                    <Calendar className="w-4 h-4" />
                    Appointment Templates
                </button>
            </div>

            {/* List Content */}
            <div className="bg-white rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                {activeTab === 'email' && (
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-[var(--color-background)] border-b border-[var(--color-card-border)] text-[var(--color-text-muted)]">
                            <tr>
                                <th className="px-5 py-3 font-medium">Template Name</th>
                                <th className="px-5 py-3 font-medium">Subject Preview</th>
                                <th className="px-5 py-3 font-medium">Scope</th>
                                <th className="px-5 py-3 font-medium">Last Updated</th>
                                <th className="px-5 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-card-border)]">
                            {emailTemplates.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-5 py-8 text-center text-[var(--color-text-muted)] text-sm">
                                        No email templates found. Create one to get started.
                                    </td>
                                </tr>
                            ) : (
                                emailTemplates.map(template => (
                                    <tr key={template.id} className="hover:bg-[var(--color-background)]/50 transition-colors group">
                                        <td className="px-5 py-4">
                                            <div className="font-semibold text-[var(--color-text-primary)]">{template.name}</div>
                                            <div className="text-xs text-[var(--color-text-muted)] mt-0.5 truncate max-w-[200px]">{template.description}</div>
                                        </td>
                                        <td className="px-5 py-4 text-[var(--color-text-muted)] font-mono text-xs truncate max-w-[250px]">
                                            {template.subject}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1.5 px-2 py-1 bg-[var(--color-background)] rounded w-fit border border-[var(--color-card-border)]">
                                                {renderScopeIcon(template.scope)}
                                                <span className="text-xs font-medium capitalize text-[var(--color-text-primary)]">{template.scope}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-[var(--color-text-muted)]">
                                            {template.lastUpdated}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors" aria-label="Edit">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => deleteEmailTemplate(template.id)}
                                                    className="p-1.5 hover:bg-red-50 rounded-lg text-[var(--color-text-muted)] hover:text-red-500 transition-colors" aria-label="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {activeTab === 'appointment' && (
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-[var(--color-background)] border-b border-[var(--color-card-border)] text-[var(--color-text-muted)]">
                            <tr>
                                <th className="px-5 py-3 font-medium">Type Name</th>
                                <th className="px-5 py-3 font-medium">Duration</th>
                                <th className="px-5 py-3 font-medium">Location</th>
                                <th className="px-5 py-3 font-medium">Scope</th>
                                <th className="px-5 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-card-border)]">
                            {apptTemplates.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-5 py-8 text-center text-[var(--color-text-muted)] text-sm">
                                        No appointment templates found. Create one to get started.
                                    </td>
                                </tr>
                            ) : (
                                apptTemplates.map(template => (
                                    <tr key={template.id} className="hover:bg-[var(--color-background)]/50 transition-colors group">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${template.active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                                                <div>
                                                    <div className="font-semibold text-[var(--color-text-primary)]">{template.name}</div>
                                                    <div className="text-xs text-[var(--color-text-muted)] mt-0.5 max-w-[200px] truncate">{template.description}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-[var(--color-text-primary)] font-medium">
                                            {template.duration}
                                        </td>
                                        <td className="px-5 py-4 text-[var(--color-text-muted)]">
                                            {template.location}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1.5 px-2 py-1 bg-[var(--color-background)] rounded w-fit border border-[var(--color-card-border)]">
                                                {renderScopeIcon(template.scope)}
                                                <span className="text-xs font-medium capitalize text-[var(--color-text-primary)]">{template.scope}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors" aria-label="Edit">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => deleteApptTemplate(template.id)}
                                                    className="p-1.5 hover:bg-red-50 rounded-lg text-[var(--color-text-muted)] hover:text-red-500 transition-colors" aria-label="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default TemplatesPage;
