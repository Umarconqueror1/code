import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Mail, CalendarPlus, Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useTranslation } from 'react-i18next';

const TopHeader: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const isInbox = location.pathname.startsWith('/inbox');
    const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotifications();
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="h-[var(--header-height)] bg-[var(--color-header-bg)] border-b border-[var(--color-card-border)] flex items-center justify-end px-6 shrink-0">
            {/* Right: Action buttons — hidden on inbox */}
            <div className="flex items-center gap-2">
                {!isInbox && (
                    <>
                        <button
                            onClick={() => navigate('/inbox?compose=1')}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--color-text-primary)] border border-[var(--color-card-border)] bg-white hover:bg-[var(--color-background)] transition-colors"
                        >
                            <Mail className="w-4 h-4" />
                            {t('top_compose', 'Compose')}
                        </button>
                        <button
                            onClick={() => navigate('/calendar')}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--color-text-primary)] border border-[var(--color-card-border)] bg-white hover:bg-[var(--color-background)] transition-colors"
                        >
                            <CalendarPlus className="w-4 h-4" />
                            {t('top_add_event', 'Add Event')}
                        </button>
                    </>
                )}
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                        className={`relative p-2 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)] transition-colors border border-[var(--color-card-border)] bg-white ${isNotifOpen ? 'bg-[var(--color-background)] text-[var(--color-text-primary)]' : ''}`}
                    >
                        <Bell className="w-4 h-4" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {isNotifOpen && (
                        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-[var(--color-card-border)] rounded-xl shadow-xl z-50 origin-top-right animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col">
                            <div className="px-4 py-3 border-b border-[var(--color-card-border)] flex justify-between items-center bg-[var(--color-background)]/30 rounded-t-xl">
                                <span className="text-[13px] font-bold text-[var(--color-text-primary)]">{t('notifications_title', 'Notifications')}</span>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="text-[11px] font-medium text-[var(--color-primary)] hover:underline"
                                    >
                                        {t('notifications_mark_all_read', 'Mark all as read')}
                                    </button>
                                )}
                            </div>
                            <div className="max-h-80 overflow-y-auto w-full p-2 space-y-1">
                                {notifications.length === 0 ? (
                                    <div className="p-4 text-center text-[12px] text-[var(--color-text-muted)]">
                                        {t('notifications_empty', 'No notifications yet')}
                                    </div>
                                ) : (
                                    notifications.map(notif => (
                                        <div
                                            key={notif.id}
                                            onClick={() => markAsRead(notif.id)}
                                            className="flex flex-col p-2.5 rounded-lg hover:bg-[var(--color-background)] transition-colors cursor-pointer"
                                        >
                                            <div className="text-[12px] font-medium text-[var(--color-text-primary)] flex items-center gap-2">
                                                {notif.unread && <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] shrink-0" />}
                                                <span>{notif.title}</span>
                                            </div>
                                            <div className="text-[10px] text-[var(--color-text-muted)] mt-1 ml-3.5">
                                                {notif.time}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="p-2 border-t border-[var(--color-card-border)] bg-[var(--color-background)]/30 rounded-b-xl">
                                <Link to="/notifications" onClick={() => setIsNotifOpen(false)} className="w-full text-center block text-[11px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:underline transition-colors py-1">
                                    {t('notifications_view_all', 'View all notifications')}
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default TopHeader;
