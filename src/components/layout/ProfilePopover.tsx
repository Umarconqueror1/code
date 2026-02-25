import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, Database } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMockData } from '../../hooks/useMockData';
import { useTranslation } from 'react-i18next';

interface ProfilePopoverProps {
    isOpen: boolean;
    onClose: () => void;
    isCollapsed: boolean;
}

const ProfilePopover: React.FC<ProfilePopoverProps> = ({ isOpen, onClose, isCollapsed }) => {
    const { t } = useTranslation();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { isMockEnabled, toggleMock } = useMockData();
    const ref = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) onClose();
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [isOpen, onClose]);

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const menuItem = "flex items-center gap-3 w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors";

    return (
        <div
            ref={ref}
            className="absolute bottom-16 left-2 z-[60] w-64 bg-white rounded-xl border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden"
            style={{ left: isCollapsed ? '4px' : '8px' }}
            role="menu"
            aria-label="User menu"
        >
            {/* User info header */}
            <div className="px-4 py-3 border-b border-[var(--color-border)]/20">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-sm font-bold text-[var(--color-primary)] shrink-0 overflow-hidden">
                        {user?.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.fullName || 'Profile'} className="w-full h-full object-cover" />
                        ) : (
                            user?.fullName?.charAt(0) || 'S'
                        )}
                    </div>
                    <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{user?.fullName || 'User'}</div>
                        <div className="text-xs text-[var(--color-text-muted)] truncate">{user?.email || 'user@example.com'}</div>
                    </div>
                </div>
            </div>

            {/* Menu items */}
            <div className="p-1.5">
                <button onClick={() => { navigate('/settings/profile'); onClose(); }} className={`${menuItem} text-[var(--color-text-primary)] hover:bg-[var(--color-background)]`} role="menuitem">
                    <User className="w-4 h-4 text-[var(--color-text-muted)]" /> {t('my_profile')}
                </button>
                <button onClick={() => { navigate('/settings/organization'); onClose(); }} className={`${menuItem} text-[var(--color-text-primary)] hover:bg-[var(--color-background)]`} role="menuitem">
                    <Settings className="w-4 h-4 text-[var(--color-text-muted)]" /> {t('general_settings', 'Organization')}
                </button>

                {/* Mock Data Toggle */}
                <div className={`${menuItem} text-[var(--color-text-primary)] justify-between cursor-default`}>
                    <div className="flex items-center gap-3">
                        <Database className="w-4 h-4 text-[var(--color-text-muted)]" />
                        <span>{t('mock_data_label', 'Mock Data')}</span>
                    </div>
                    <button
                        onClick={toggleMock}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isMockEnabled ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-accent)]/40'}`}
                        role="switch"
                        aria-checked={isMockEnabled}
                        aria-label="Toggle mock data"
                    >
                        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${isMockEnabled ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
                    </button>
                </div>
            </div>

            {/* Logout */}
            <div className="p-1.5 border-t border-[var(--color-border)]/20">
                <button onClick={logout} className={`${menuItem} text-red-600 hover:bg-red-50`} role="menuitem">
                    <LogOut className="w-4 h-4" /> {t('logout', 'Sign out')}
                </button>
            </div>
        </div>
    );
};

export default ProfilePopover;
