import React, { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_RULES } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Zap, Plus, ChevronDown, ChevronRight, Power, Trash2, Pencil } from 'lucide-react';

const RulesPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [rules, setRules] = useState(isMockEnabled ? [...MOCK_RULES] : []);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const toggleActive = (id: string) => setRules(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
    const handleDelete = (id: string) => setRules(prev => prev.filter(r => r.id !== id));

    if (!isMockEnabled) return <div className="max-w-5xl mx-auto space-y-5"><PageHeader title="Rules & Automation" /><EmptyState icon={Zap} title="No rules" description="Enable mock data to preview automation rules." /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-5">
            <PageHeader title="Rules & Automation" subtitle="Automate actions when emails match specific conditions."
                actions={<button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"><Plus className="w-4 h-4" /> New Rule</button>} />

            <div className="space-y-3">
                {rules.map(rule => (
                    <div key={rule.id} className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                        {/* Rule header */}
                        <div className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-[var(--color-background)]/20" onClick={() => setExpandedId(expandedId === rule.id ? null : rule.id)}>
                            <div className="flex items-center gap-3">
                                {expandedId === rule.id ? <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)]" /> : <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />}
                                <div>
                                    <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{rule.name}</h3>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Triggered {rule.timesTriggered} times · Priority {rule.priority}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <StatusBadge label={rule.isActive ? 'Active' : 'Inactive'} variant={rule.isActive ? 'success' : 'neutral'} dot />
                                <button onClick={e => { e.stopPropagation(); toggleActive(rule.id); }} className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)]" title="Toggle"><Power className="w-4 h-4" /></button>
                                <button onClick={e => { e.stopPropagation(); }} className="p-1.5 hover:bg-[var(--color-background)] rounded-lg text-[var(--color-text-muted)]"><Pencil className="w-4 h-4" /></button>
                                <button onClick={e => { e.stopPropagation(); handleDelete(rule.id); }} className="p-1.5 hover:bg-red-50 rounded-lg text-[var(--color-text-muted)] hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>

                        {/* Expanded details */}
                        {expandedId === rule.id && (
                            <div className="px-5 pb-5 border-t border-[var(--color-card-border)] pt-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Conditions ({rule.conditions.operator})</h4>
                                        <div className="space-y-2">
                                            {rule.conditions.rules.map((c, i) => (
                                                <div key={i} className="flex items-center gap-2 p-2.5 bg-[var(--color-background)]/50 rounded-lg text-sm">
                                                    <span className="font-medium text-[var(--color-primary)]">{c.field}</span>
                                                    <span className="text-[var(--color-text-muted)]">{c.operator.replace('_', ' ')}</span>
                                                    <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-[var(--color-card-border)]">{c.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Actions</h4>
                                        <div className="space-y-2">
                                            {rule.actions.map((a, i) => (
                                                <div key={i} className="flex items-center gap-2 p-2.5 bg-[var(--color-background)]/50 rounded-lg text-sm">
                                                    <Zap className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                                                    <span className="font-medium text-[var(--color-primary)]">{a.type.replace(/_/g, ' ')}</span>
                                                    <span className="text-[var(--color-text-muted)]">→</span>
                                                    <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-[var(--color-card-border)]">{a.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-[var(--color-card-border)] flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
                                    <span>Mode: <strong className="text-[var(--color-text-primary)]">{rule.executionMode}</strong></span>
                                    {rule.lastTriggeredAt && <span>Last triggered: {new Date(rule.lastTriggeredAt).toLocaleDateString()}</span>}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RulesPage;
