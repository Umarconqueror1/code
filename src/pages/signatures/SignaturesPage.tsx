import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_SIGNATURES } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { FileSignature, Plus, Pencil, Trash2, Lock, Eye, EyeOff } from 'lucide-react';

const SignaturesPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [sigs, setSigs] = useState(isMockEnabled ? [...MOCK_SIGNATURES] : []);
    const [previewId, setPreviewId] = useState<string | null>(null);

    const handleDelete = (id: string) => setSigs(prev => prev.filter(s => s.id !== id));

    if (!isMockEnabled) return <div className="max-w-5xl mx-auto space-y-5"><PageHeader title="Signatures" /><EmptyState icon={FileSignature} title="No signatures" description="Enable mock data to preview signature management." /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-5">
            <PageHeader title="Signatures" subtitle="Create and manage email signatures with template variables."
                actions={<button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> New Signature</button>} />

            {/* Variable reference */}
            <div className="bg-[var(--color-background)]/50 border border-[var(--color-card-border)] rounded-lg p-4">
                <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Available Variables</p>
                <div className="flex flex-wrap gap-2">
                    {['{{user_name}}', '{{user_email}}', '{{user_title}}', '{{org_name}}'].map(v => (
                        <code key={v} className="text-xs px-2 py-1 bg-white rounded border border-[var(--color-card-border)] text-[var(--color-primary)] font-mono">{v}</code>
                    ))}
                </div>
            </div>

            {/* Signatures list */}
            <div className="space-y-3">
                {sigs.map(sig => (
                    <div key={sig.id} className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4">
                            <div className="flex items-center gap-3">
                                <FileSignature className="w-5 h-5 text-[var(--color-accent)]" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{sig.name}</h3>
                                        {sig.isDefault && <StatusBadge label="Default" variant="primary" />}
                                        {sig.isLocked && <Lock className="w-3 h-3 text-[var(--color-text-muted)]" />}
                                    </div>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Scope: {sig.scope} · By {sig.createdBy}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <StatusBadge label={sig.scope} variant={sig.scope === 'organization' ? 'info' : sig.scope === 'team' ? 'warning' : 'neutral'} />
                                <button onClick={() => setPreviewId(previewId === sig.id ? null : sig.id)} className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)]">
                                    {previewId === sig.id ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                                {!sig.isLocked && <>
                                    <button className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)]"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(sig.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-[var(--color-text-muted)] hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                </>}
                            </div>
                        </div>
                        {previewId === sig.id && (
                            <div className="px-5 pb-4 border-t border-[var(--color-card-border)] pt-3">
                                <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Preview</p>
                                <div className="p-4 bg-[var(--color-background)]/30 rounded-lg border border-[var(--color-card-border)] text-sm" dangerouslySetInnerHTML={{ __html: sig.bodyHtml }} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SignaturesPage;
