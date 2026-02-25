import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MessageSquare, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Activity {
    id: string;
    type: 'mention' | 'reply' | 'system';
    message: string;
    time: string;
}

interface ActivityPanelProps {
    activity: Activity[];
}

const typeIcons = {
    mention: <User className="w-3 h-3 text-[var(--color-primary)]" />,
    reply: <MessageSquare className="w-3 h-3 text-[var(--color-secondary)]" />,
    system: <CheckCircle2 className="w-3 h-3 text-[var(--color-accent)]" />,
};

function extractTicketId(message: string): string | null {
    const match = message.match(/#(\d+)/);
    return match ? match[1] : null;
}

const ActivityPanel: React.FC<ActivityPanelProps> = ({ activity }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    return (
        <div className="bg-white rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] px-4 py-3 h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 shrink-0">
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>
                    {t('dashboard_recent_activity', 'Recent Activity')}
                </h3>
            </div>
            <div className="space-y-3 flex-1 min-h-0">
                {activity.length === 0 ? (
                    <p className="text-xs text-[var(--color-text-muted)] py-4">{t('dashboard_no_recent_activity', 'No recent activity')}</p>
                ) : activity.map((item, idx) => {
                    const ticketId = extractTicketId(item.message);
                    return (
                        <div
                            key={item.id}
                            className={`flex gap-2.5 relative ${ticketId ? 'cursor-pointer hover:bg-[var(--color-background)]/40 -mx-1 px-1 rounded-lg transition-colors' : ''}`}
                            onClick={() => ticketId && navigate(`/inbox/ticket/${ticketId}`)}
                        >
                            {idx !== activity.length - 1 && (
                                <div className="absolute left-[9px] top-5 -bottom-3 w-px bg-[var(--color-card-border)]" />
                            )}
                            <div className="relative z-10 w-[18px] h-[18px] rounded-full bg-[var(--color-background)] border-2 border-white shadow-sm flex items-center justify-center mt-0.5 shrink-0">
                                {typeIcons[item.type]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[13px] text-[var(--color-text-primary)] leading-snug">{item.message}</p>
                                <span className="text-[10px] text-[var(--color-text-muted)]/60 mt-0.5 block">{item.time}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ActivityPanel;
