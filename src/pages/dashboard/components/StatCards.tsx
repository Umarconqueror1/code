import React from 'react';
import { Inbox, AlertTriangle, Clock, ThumbsUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const icons = {
    threads: <Inbox className="w-4 h-4 text-[var(--color-primary)]" />,
    sla: <AlertTriangle className="w-4 h-4 text-red-500" />,
    response: <Clock className="w-4 h-4 text-[var(--color-secondary)]" />,
    csat: <ThumbsUp className="w-4 h-4 text-[var(--color-accent)]" />,
};

interface Stat {
    label: string;
    sublabel: string;
    value: string;
    badge: string;
    badgeType: 'success' | 'danger' | 'neutral';
    link: string;
}

interface StatCardsProps {
    stats: Stat[];
}

const badgeStyles: Record<string, string> = {
    success: 'text-[var(--color-primary)]',
    danger: 'text-red-500',
    neutral: 'text-[var(--color-text-muted)]',
};

const iconKeys = ['threads', 'sla', 'response', 'csat'] as const;

const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
    const { t } = useTranslation();

    const translateStat = (value: string) => {
        const keyMap: Record<string, string> = {
            'My Open Threads': 'stat_my_open_threads',
            'SLAs At Risk': 'stat_slas_at_risk',
            'Avg First Response': 'stat_avg_first_response',
            'CSAT': 'stat_csat',
            'View inbox': 'stat_link_view_inbox',
            'View SLAs': 'stat_link_view_slas',
        };
        const key = keyMap[value];
        return key ? t(key, value) : value;
    };

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, idx) => (
                <div
                    key={stat.label}
                    className="bg-white px-5 py-4 rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all duration-200"
                >
                    <div className="flex items-center gap-1.5 mb-2">
                        <div className="p-1.5 rounded-lg bg-[var(--color-background)]">
                            {icons[iconKeys[idx] || 'threads']}
                        </div>
                        <span className="text-[13px] font-medium text-[var(--color-text-primary)]">{translateStat(stat.label)}</span>
                    </div>
                    <div className="flex items-baseline gap-1.5 mb-0.5">
                        <span className="text-2xl lg:text-3xl font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>{stat.value}</span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${badgeStyles[stat.badgeType]}`}>{stat.badge}</span>
                    </div>
                    <div className="text-[10px] text-[var(--color-text-muted)]/70">{translateStat(stat.sublabel)}</div>
                    <div className="text-[10px] font-medium text-[var(--color-primary)] mt-0.5 cursor-pointer hover:underline">{translateStat(stat.link)}</div>
                </div>
            ))}
        </div>
    );
};

export default StatCards;
