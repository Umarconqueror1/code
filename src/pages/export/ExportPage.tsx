import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_EXPORTS } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Download, Upload, FileDown, HardDrive, Users, Mail } from 'lucide-react';

const exportTypes = [
    { id: 'messages_export', label: 'Messages Export', desc: 'Export all email threads and messages', icon: Mail },
    { id: 'contacts_export', label: 'Contacts Export', desc: 'Export all contacts and companies', icon: Users },
    { id: 'gdpr_export', label: 'GDPR Data Export', desc: 'Full data export for compliance', icon: HardDrive },
];

const ExportPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const exports = isMockEnabled ? MOCK_EXPORTS : [];

    if (!isMockEnabled) return <div className="max-w-5xl mx-auto space-y-5"><PageHeader title="Export & Import" /><EmptyState icon={Download} title="No exports" description="Enable mock data to preview export/import." /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-5">
            <PageHeader title="Export & Import" subtitle="Export your data or import contacts from external sources." />

            {/* Export types */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {exportTypes.map(et => (
                    <div key={et.id} className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5 hover:border-[var(--color-accent)] transition-colors cursor-pointer group">
                        <et.icon className="w-8 h-8 text-[var(--color-accent)] mb-3 group-hover:text-[var(--color-primary)] transition-colors" />
                        <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-1">{et.label}</h3>
                        <p className="text-xs text-[var(--color-text-muted)] mb-3">{et.desc}</p>
                        <button className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-primary)] hover:text-[var(--color-secondary)]">
                            <FileDown className="w-3.5 h-3.5" /> Start Export
                        </button>
                    </div>
                ))}
            </div>

            {/* Import section */}
            <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-6">
                <h3 className="text-base font-bold text-[var(--color-text-primary)] mb-2">Import Data</h3>
                <div className="border-2 border-dashed border-[var(--color-card-border)] rounded-lg p-8 text-center">
                    <Upload className="w-10 h-10 text-[var(--color-accent)] mx-auto mb-3" />
                    <p className="text-sm text-[var(--color-text-muted)]">Drag & drop a CSV or JSON file, or <span className="text-[var(--color-primary)] font-medium cursor-pointer">browse</span></p>
                    <p className="text-xs text-[var(--color-text-muted)]/60 mt-1">Supports contacts import (CSV, JSON). Max 10MB.</p>
                </div>
            </div>

            {/* Export history */}
            <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--color-card-border)]">
                    <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Export History</h3>
                </div>
                <table className="w-full text-left">
                    <thead><tr className="border-b border-[var(--color-card-border)]">
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Type</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Format</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Status</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Size</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Date</th>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40 w-24"></th>
                    </tr></thead>
                    <tbody className="divide-y divide-[var(--color-card-border)]">
                        {exports.map(exp => (
                            <tr key={exp.id} className="hover:bg-[var(--color-background)]/30">
                                <td className="px-5 py-3 text-sm text-[var(--color-text-primary)]">{exp.type.replace(/_/g, ' ')}</td>
                                <td className="px-5 py-3"><StatusBadge label={exp.format} variant="neutral" /></td>
                                <td className="px-5 py-3"><StatusBadge label={exp.status} variant={exp.status === 'completed' ? 'success' : 'warning'} dot /></td>
                                <td className="px-5 py-3 text-sm text-[var(--color-text-muted)]">{exp.fileSize || '—'}</td>
                                <td className="px-5 py-3 text-xs text-[var(--color-text-muted)]">{new Date(exp.createdAt).toLocaleDateString()}</td>
                                <td className="px-5 py-3">
                                    {exp.status === 'completed' && <button className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-primary)]"><Download className="w-4 h-4" /></button>}
                                    {exp.status === 'processing' && <div className="w-full bg-[var(--color-background)] rounded-full h-1.5"><div className="bg-[var(--color-primary)] h-1.5 rounded-full transition-all" style={{ width: `${(exp as any).progress || 0}%` }} /></div>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ExportPage;
