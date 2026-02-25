import React from 'react';
import { clsx } from 'clsx';

interface Tab { id: string; label: string; icon?: React.FC<{ className?: string }>; }

interface TabsProps {
    tabs: Tab[];
    activeTab: string;
    onChange: (id: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => (
    <div className="flex border-b border-[var(--color-card-border)]">
        {tabs.map(tab => (
            <button
                key={tab.id}
                onClick={() => onChange(tab.id)}
                className={clsx(
                    'flex items-center py-2.5 px-5 border-b-2 text-sm font-medium transition-colors',
                    activeTab === tab.id
                        ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                        : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent)]'
                )}
            >
                {tab.icon && <tab.icon className="w-4 h-4 mr-2" />}
                {tab.label}
            </button>
        ))}
    </div>
);

export default Tabs;
