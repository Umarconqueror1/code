import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, Mail as MailIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Ticket {
    id: string;
    subject: string;
    customer: { name: string; initial: string };
    status: string;
    priority: string;
    slaDue: string;
    slaWarning: boolean;
    action: string | null;
}

interface WorkQueueProps {
    tickets: Ticket[];
}

const statusColors: Record<string, string> = {
    Open: 'bg-green-100 text-green-700',
    New: 'bg-blue-100 text-blue-700',
    Solved: 'bg-gray-100 text-gray-500',
    Cleared: 'bg-gray-100 text-gray-400',
};

const priorityDotColors: Record<string, string> = {
    High: 'bg-red-500',
    Normal: 'bg-yellow-500',
    Cleared: 'bg-gray-300',
};

const WorkQueue: React.FC<WorkQueueProps> = ({ tickets }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const todoTickets = tickets.slice(0, 5);
    const translateStatus = (status: string) => t(`ticket_status_${status.toLowerCase()}`, status);
    const translatePriority = (priority: string) => t(`ticket_priority_${priority.toLowerCase()}`, priority);

    return (
        <div className="bg-white rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3 border-b border-[var(--color-card-border)] flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>
                    {t('dashboard_todo_title', 'To Do')}
                </h3>
            </div>

            {/* Table — fixed height for exactly 5 rows */}
            <table className="w-full text-sm table-fixed">
                <thead>
                    <tr className="border-b border-[var(--color-card-border)] text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                        <th className="text-left pl-5 pr-2 py-2 w-8">
                            <input type="checkbox" className="rounded border-[var(--color-card-border)] accent-[var(--color-primary)]" />
                        </th>
                        <th className="text-left px-2 py-2">{t('dashboard_col_subject', 'Subject')}</th>
                        <th className="text-left px-2 py-2">{t('dashboard_col_customer', 'Customer')}</th>
                        <th className="text-left px-2 py-2">{t('dashboard_col_status', 'Status')}</th>
                        <th className="text-left px-2 py-2">{t('dashboard_col_priority', 'Priority')}</th>
                        <th className="text-left px-2 py-2">{t('dashboard_col_sla', 'SLA')}</th>
                        <th className="text-left px-2 py-2 pr-5"></th>
                    </tr>
                </thead>
                <tbody>
                    {todoTickets.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="text-center align-middle h-[220px] text-xs text-[var(--color-text-muted)]">{t('dashboard_no_tickets_to_do', 'No tickets to do')}</td>
                        </tr>
                    ) : todoTickets.map(ticket => (
                        <tr
                            key={ticket.id}
                            onClick={() => navigate(`/inbox/ticket/${ticket.id.replace('#', '')}`)}
                            className="border-b border-[var(--color-card-border)]/50 hover:bg-[var(--color-background)]/40 transition-colors cursor-pointer group"
                        >
                            <td className="pl-5 pr-2 py-2.5">
                                <input type="checkbox" onClick={e => e.stopPropagation()} className="rounded border-[var(--color-card-border)] accent-[var(--color-primary)]" />
                            </td>
                            <td className="px-2 py-2.5">
                                <div className="font-medium text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors text-[13px]">{ticket.subject}</div>
                                <div className="text-[10px] text-[var(--color-text-muted)]/60">{ticket.id}</div>
                            </td>
                            <td className="px-2 py-2.5">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-[var(--color-background)] border border-[var(--color-card-border)] flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)]">{ticket.customer.initial}</div>
                                    <span className="text-[13px]">{ticket.customer.name}</span>
                                </div>
                            </td>
                            <td className="px-2 py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColors[ticket.status] || 'bg-gray-100 text-gray-500'}`}>{translateStatus(ticket.status)}</span>
                            </td>
                            <td className="px-2 py-2.5">
                                <div className="flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${priorityDotColors[ticket.priority] || 'bg-gray-300'}`} />
                                    <span className="text-[13px]">{translatePriority(ticket.priority)}</span>
                                </div>
                            </td>
                            <td className="px-2 py-2.5">
                                {ticket.slaDue && (
                                    <span className={`text-[12px] flex items-center gap-1 ${ticket.slaWarning ? 'text-red-500 font-medium' : 'text-[var(--color-text-muted)]'}`}>
                                        {ticket.slaWarning && <AlertTriangle className="w-3 h-3" />}
                                        {ticket.slaDue}
                                    </span>
                                )}
                            </td>
                            <td className="px-2 py-2.5 pr-5">
                                {ticket.action && (
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-medium border border-[var(--color-card-border)] text-[var(--color-primary)] hover:bg-[var(--color-background)] transition-colors cursor-pointer">
                                        {ticket.action} ▾
                                    </span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default WorkQueue;
