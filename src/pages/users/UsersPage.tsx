import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, Search, Mail, Shield, Trash2, Clock, X, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';

interface User {
    id: string; fullName: string; email: string; role: string;
    isActive: boolean; emailVerified: boolean; lastLogin: string | null;
}

const UsersPage = () => {
    const { t } = useTranslation();
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
    const [formData, setFormData] = useState({ email: '', fullName: '', role: 'USER' });

    const fetchUsers = async () => {
        try { setLoading(true); const r = await api.get('/users'); setUsers(r.data); }
        catch (e) { console.error('Failed to fetch users:', e); setMessage({ text: t('failed_to_fetch_users'), type: 'error' }); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/users/invite', formData);
            setMessage({ text: t('user_invited_successfully'), type: 'success' });
            setShowInviteModal(false); setFormData({ email: '', fullName: '', role: 'USER' }); fetchUsers();
            setTimeout(() => setMessage(null), 5000);
        } catch (e) { console.error('Failed to invite user:', e); setMessage({ text: t('failed_to_invite_user'), type: 'error' }); }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!window.confirm(t('confirm_delete_user'))) return;
        try { await api.delete(`/users/${userId}`); setMessage({ text: t('user_removed_successfully'), type: 'success' }); fetchUsers(); setTimeout(() => setMessage(null), 5000); }
        catch (e) { console.error('Failed to delete user:', e); setMessage({ text: t('failed_to_remove_user'), type: 'error' }); }
    };

    const filteredUsers = users.filter(u =>
        u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const roleBadgeStyles: Record<string, string> = {
        ADMIN: 'bg-red-50 text-red-700 border-red-100',
        MANAGER: 'bg-amber-50 text-amber-700 border-amber-100',
        USER: 'bg-[var(--color-background)] text-[var(--color-primary)] border-[var(--color-card-border)]',
    };

    return (
        <div className="max-w-6xl mx-auto space-y-5">
            <PageHeader title={t('users')} subtitle={t('manage_users_description') || 'View and manage all members of your organization.'}
                actions={
                    <button onClick={() => setShowInviteModal(true)} className="inline-flex items-center px-4 py-2 bg-[var(--color-cta-primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--color-cta-secondary)] transition-colors">
                        <UserPlus className="w-4 h-4 mr-2" /> {t('invite_user')}
                    </button>
                }
            />

            {message && (
                <div className={`p-3 rounded-lg flex items-center gap-3 border text-sm ${message.type === 'success' ? 'bg-[var(--color-background)] border-[var(--color-card-border)] text-[var(--color-primary)]' : 'bg-red-50 border-red-100 text-red-800'}`}>
                    {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                    <span className="font-medium">{message.text}</span>
                    <button onClick={() => setMessage(null)} className="ml-auto opacity-50 hover:opacity-100"><X className="w-4 h-4" /></button>
                </div>
            )}

            <div className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                <div className="p-4 border-b border-[var(--color-card-border)]">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-accent)]" />
                        <input type="text" placeholder={t('search_users') || 'Search users...'} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-[var(--color-input-border)] rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none transition-colors" />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-[var(--color-card-border)]">
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">{t('user')}</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">{t('role')}</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">{t('status')}</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">{t('last_login')}</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-right bg-[var(--color-background)]/40"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-card-border)]">
                            {loading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-9 h-9 bg-[var(--color-background)] rounded-full" /><div className="space-y-1.5"><div className="w-28 h-3.5 bg-[var(--color-background)] rounded" /><div className="w-20 h-3 bg-[var(--color-background)]/60 rounded" /></div></div></td>
                                        <td colSpan={4} className="px-5 py-4"><div className="w-full h-6 bg-[var(--color-background)]/40 rounded" /></td>
                                    </tr>
                                ))
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[var(--color-text-muted)]">{t('no_users_found') || 'No users found'}</td></tr>
                            ) : filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-[var(--color-background)]/30 transition-colors group">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-[var(--color-background)] text-[var(--color-primary)] flex items-center justify-center font-bold text-sm">{user.fullName.charAt(0)}</div>
                                            <div>
                                                <div className="text-sm font-semibold text-[var(--color-text-primary)]">{user.fullName}</div>
                                                <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-1"><Mail className="w-3 h-3" />{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1.5">
                                            <Shield className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${roleBadgeStyles[user.role] || roleBadgeStyles.USER}`}>{t(user.role.toLowerCase())}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1.5">
                                            <div className={`w-2 h-2 rounded-full ${user.isActive ? 'bg-[var(--color-accent)]' : 'bg-gray-300'}`} />
                                            <span className="text-xs font-medium text-[var(--color-text-muted)]">{user.isActive ? t('active') : t('inactive')}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                                            <Clock className="w-3.5 h-3.5" />{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : t('never')}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        {currentUser?.id !== user.id && (
                                            <button onClick={() => handleDeleteUser(user.id)} className="p-1.5 text-[var(--color-text-muted)] hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Invite Modal */}
            <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title={t('invite_user')}
                footer={<>
                    <button type="button" onClick={() => setShowInviteModal(false)} className="px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-background)] rounded-lg transition-colors">{t('cancel')}</button>
                    <button type="submit" form="invite-form" className="px-4 py-2 text-sm font-medium bg-[var(--color-cta-primary)] text-white rounded-lg hover:bg-[var(--color-cta-secondary)] transition-colors">{t('send_invitation')}</button>
                </>}>
                <form id="invite-form" onSubmit={handleInvite} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('full_name')}</label>
                        <input type="text" required value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="John Doe"
                            className="w-full px-3 py-2 border border-[var(--color-input-border)] rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('email_address')}</label>
                        <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="john@example.com"
                            className="w-full px-3 py-2 border border-[var(--color-input-border)] rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('role')}</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['ADMIN', 'MANAGER', 'USER'].map((r) => (
                                <button key={r} type="button" onClick={() => setFormData({ ...formData, role: r })}
                                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${formData.role === r
                                        ? 'bg-[var(--color-cta-primary)] border-[var(--color-cta-primary)] text-white'
                                        : 'bg-white border-[var(--color-card-border)] text-[var(--color-text-muted)] hover:border-[var(--color-input-focus)]'
                                        }`}>{t(r.toLowerCase())}</button>
                            ))}
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default UsersPage;
