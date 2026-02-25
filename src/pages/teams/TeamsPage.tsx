import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../lib/api';
import { Users, Plus, Edit2, Trash2, UserPlus, X, Inbox } from 'lucide-react';
import { clsx } from 'clsx';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';

interface Mailbox { id: string; name: string; email: string; teamId: string | null; }
interface Team { id: string; name: string; description: string | null; mailboxes?: Mailbox[]; _count?: { members: number; }; }
interface TeamMember { id: string; userId: string; role: string; user: { id: string; fullName: string; email: string; }; }

const TeamsPage = () => {
    const { t } = useTranslation();
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
    const [formData, setFormData] = useState({ name: '', description: '' });
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [availableUsers, setAvailableUsers] = useState<{ id: string, fullName: string, email: string }[]>([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [showMailboxesModal, setShowMailboxesModal] = useState(false);
    const [availableMailboxes, setAvailableMailboxes] = useState<Mailbox[]>([]);
    const [selectedMailboxId, setSelectedMailboxId] = useState('');

    useEffect(() => { fetchTeams(); }, []);

    const fetchTeams = async () => {
        try { const r = await api.get('/teams'); setTeams(r.data); } catch (e) { console.error('Failed to fetch teams:', e); } finally { setLoading(false); }
    };

    const handleCreateOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') { await api.post('/teams', formData); setMessage({ text: t('team_created_successfully'), type: 'success' }); }
            else { await api.patch(`/teams/${selectedTeam?.id}`, formData); setMessage({ text: t('team_updated_successfully'), type: 'success' }); }
            setShowModal(false); setFormData({ name: '', description: '' }); fetchTeams();
        } catch (e: any) { setMessage({ text: e.response?.data?.message || 'Error saving team', type: 'error' }); }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm(t('are_you_sure_you_want_to_delete_this_team'))) return;
        try { await api.delete(`/teams/${id}`); setMessage({ text: t('team_deleted_successfully'), type: 'success' }); fetchTeams(); } catch (e) { console.error(e); }
    };

    const openManageMembers = async (team: Team) => {
        setSelectedTeam(team); setShowMembersModal(true);
        try {
            const [membersRes, usersRes] = await Promise.all([api.get(`/teams/${team.id}`), api.get('/users')]);
            setTeamMembers(membersRes.data.members);
            const ids = membersRes.data.members.map((m: TeamMember) => m.userId);
            setAvailableUsers(usersRes.data.filter((u: any) => !ids.includes(u.id)));
        } catch (e) { console.error(e); }
    };

    const handleAddMember = async () => {
        if (!selectedUserId || !selectedTeam) return;
        try { await api.post(`/teams/${selectedTeam.id}/members`, { userId: selectedUserId }); setMessage({ text: t('member_added_successfully'), type: 'success' }); setSelectedUserId(''); openManageMembers(selectedTeam); fetchTeams(); } catch (e) { console.error(e); }
    };

    const handleRemoveMember = async (userId: string) => {
        if (!selectedTeam) return;
        try { await api.delete(`/teams/${selectedTeam.id}/members/${userId}`); setMessage({ text: t('member_removed_successfully'), type: 'success' }); openManageMembers(selectedTeam); fetchTeams(); } catch (e) { console.error(e); }
    };

    const openManageMailboxes = async (team: Team) => {
        setSelectedTeam(team); setShowMailboxesModal(true);
        try { const r = await api.get('/mailboxes'); setAvailableMailboxes(r.data.filter((m: Mailbox) => !m.teamId || m.teamId !== team.id)); } catch (e) { console.error(e); }
    };

    const handleAddMailbox = async () => {
        if (!selectedMailboxId || !selectedTeam) return;
        try { await api.patch(`/mailboxes/${selectedMailboxId}`, { teamId: selectedTeam.id }); setMessage({ text: t('mailbox_added_successfully'), type: 'success' }); setSelectedMailboxId(''); openManageMailboxes(selectedTeam); fetchTeams(); } catch (e) { console.error(e); }
    };

    const handleRemoveMailbox = async (mailboxId: string) => {
        if (!selectedTeam) return;
        try { await api.patch(`/mailboxes/${mailboxId}`, { teamId: '' }); setMessage({ text: t('mailbox_removed_successfully'), type: 'success' }); openManageMailboxes(selectedTeam); fetchTeams(); } catch (e) { console.error(e); }
    };

    const inputCls = "w-full px-3 py-2 border border-[var(--color-input-border)] rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none bg-white transition-colors";
    const selectCls = inputCls;

    return (
        <div className="max-w-6xl mx-auto space-y-5">
            <PageHeader title={t('teams')} subtitle={t('organize_users_into_teams')}
                actions={
                    <button onClick={() => { setModalMode('create'); setFormData({ name: '', description: '' }); setShowModal(true); }}
                        className="flex items-center px-4 py-2 bg-[var(--color-cta-primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--color-cta-secondary)] transition-colors">
                        <Plus className="w-4 h-4 mr-2" /> {t('create_team')}
                    </button>
                }
            />

            {message && (
                <div className={clsx("p-3 rounded-lg flex items-center justify-between border text-sm",
                    message.type === 'success' ? "bg-[var(--color-background)] text-[var(--color-primary)] border-[var(--color-card-border)]" : "bg-red-50 text-red-800 border-red-100")}>
                    <span className="font-medium">{message.text}</span>
                    <button onClick={() => setMessage(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"><X className="w-4 h-4" /></button>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center p-16"><div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent" /></div>
            ) : teams.length === 0 ? (
                <div className="bg-white rounded-lg border-2 border-dashed border-[var(--color-card-border)] p-16 text-center">
                    <div className="bg-[var(--color-background)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"><Users className="w-8 h-8 text-[var(--color-accent)]" /></div>
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-1">{t('no_teams_found')}</h3>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {teams.map((team) => (
                        <div key={team.id} className="bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-shadow p-5 group">
                            <div className="flex justify-between items-start mb-3">
                                <div className="p-2.5 bg-[var(--color-background)] rounded-lg text-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-white transition-colors">
                                    <Users className="w-5 h-5" />
                                </div>
                                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => { setSelectedTeam(team); setModalMode('edit'); setFormData({ name: team.name, description: team.description || '' }); setShowModal(true); }}
                                        className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-background)] rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(team.id)}
                                        className="p-1.5 text-[var(--color-text-muted)] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                            <h3 className="text-lg font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors">{team.name}</h3>
                            <p className="text-sm text-[var(--color-text-muted)] mt-1 line-clamp-2 h-10">{team.description || t('no_description_provided')}</p>
                            <div className="mt-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">{team._count?.members || 0} {t('members')}</span>
                                    <button onClick={() => openManageMembers(team)} className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-secondary)]">{t('manage_members')}</button>
                                </div>
                                <div className="pt-3 border-t border-[var(--color-card-border)]">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">{t('mailboxes')}</span>
                                        <button onClick={() => openManageMailboxes(team)} className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-secondary)]">{t('manage_mailboxes')}</button>
                                    </div>
                                    <div className="space-y-1">
                                        {team.mailboxes && team.mailboxes.length > 0 ? team.mailboxes.map(m => (
                                            <div key={m.id} className="text-xs text-[var(--color-text-muted)] flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />{m.name} ({m.email})</div>
                                        )) : <div className="text-xs text-[var(--color-text-muted)]/60 italic">{t('no_mailboxes_assigned')}</div>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create/Edit Modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={modalMode === 'create' ? t('create_team') : t('edit_team')}
                footer={<>
                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-background)] rounded-lg">{t('cancel')}</button>
                    <button type="submit" form="team-form" className="px-4 py-2 text-sm font-medium bg-[var(--color-cta-primary)] text-white rounded-lg hover:bg-[var(--color-cta-secondary)]">{t('save')}</button>
                </>}>
                <form id="team-form" onSubmit={handleCreateOrUpdate} className="space-y-4">
                    <div><label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('team_name')}</label><input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className={inputCls} /></div>
                    <div><label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('team_description')}</label><textarea rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className={inputCls + ' resize-none'} /></div>
                </form>
            </Modal>

            {/* Members Modal */}
            <Modal isOpen={showMembersModal} size="lg" onClose={() => setShowMembersModal(false)} title={t('manage_members') + (selectedTeam ? ` — ${selectedTeam.name}` : '')}>
                <div className="bg-[var(--color-background)]/50 p-4 rounded-lg mb-4 flex items-end space-x-3">
                    <div className="flex-1"><label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-1.5">{t('add_member_to_team')}</label>
                        <select value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)} className={selectCls}>
                            <option value="">{t('select_a_user')}</option>{availableUsers.map(u => <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>)}
                        </select>
                    </div>
                    <button onClick={handleAddMember} disabled={!selectedUserId} className="px-3 py-2 bg-[var(--color-cta-primary)] text-white rounded-lg hover:bg-[var(--color-cta-secondary)] disabled:opacity-50 h-[38px]"><UserPlus className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2">
                    {teamMembers.map(m => (
                        <div key={m.id} className="flex items-center justify-between p-3 border border-[var(--color-card-border)] rounded-lg hover:bg-[var(--color-background)]/30 transition-colors">
                            <div className="flex items-center space-x-3">
                                <div className="w-9 h-9 rounded-full bg-[var(--color-background)] text-[var(--color-primary)] flex items-center justify-center font-bold text-sm">{m.user.fullName.charAt(0)}</div>
                                <div><div className="text-sm font-semibold text-[var(--color-text-primary)]">{m.user.fullName}</div><div className="text-xs text-[var(--color-text-muted)]">{m.user.email}</div></div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <select
                                    value={m.role}
                                    onChange={async (e) => {
                                        const newRole = e.target.value;
                                        try {
                                            await api.patch(`/teams/${selectedTeam?.id}/members/${m.userId}`, { role: newRole });
                                        } catch (err) { /* graceful fallback for mock */ }
                                        setTeamMembers(prev => prev.map(tm => tm.id === m.id ? { ...tm, role: newRole } : tm));
                                    }}
                                    className="px-2 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border border-[var(--color-card-border)] bg-white text-[var(--color-text-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none cursor-pointer"
                                >
                                    <option value="member">{t('team_member')}</option>
                                    <option value="lead">{t('team_lead')}</option>
                                </select>
                                <button onClick={() => handleRemoveMember(m.userId)} className="p-1.5 text-[var(--color-text-muted)] hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </Modal>

            {/* Mailboxes Modal */}
            <Modal isOpen={showMailboxesModal} size="lg" onClose={() => setShowMailboxesModal(false)} title={t('manage_mailboxes') + (selectedTeam ? ` — ${selectedTeam.name}` : '')}>
                <div className="bg-[var(--color-background)]/50 p-4 rounded-lg mb-4 flex items-end space-x-3">
                    <div className="flex-1"><label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-1.5">{t('add_mailbox')}</label>
                        <select value={selectedMailboxId} onChange={e => setSelectedMailboxId(e.target.value)} className={selectCls}>
                            <option value="">{t('select_a_mailbox')}</option>{availableMailboxes.map(m => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
                        </select>
                    </div>
                    <button onClick={handleAddMailbox} disabled={!selectedMailboxId} className="px-3 py-2 bg-[var(--color-cta-primary)] text-white rounded-lg hover:bg-[var(--color-cta-secondary)] disabled:opacity-50 h-[38px]"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2">
                    {selectedTeam?.mailboxes?.map(m => (
                        <div key={m.id} className="flex items-center justify-between p-3 border border-[var(--color-card-border)] rounded-lg hover:bg-[var(--color-background)]/30 transition-colors">
                            <div className="flex items-center space-x-3">
                                <div className="w-9 h-9 rounded-full bg-[var(--color-background)] text-[var(--color-primary)] flex items-center justify-center"><Inbox className="w-4 h-4" /></div>
                                <div><div className="text-sm font-semibold text-[var(--color-text-primary)]">{m.name}</div><div className="text-xs text-[var(--color-text-muted)]">{m.email || t('no_address_configured')}</div></div>
                            </div>
                            <button onClick={() => handleRemoveMailbox(m.id)} className="p-1.5 text-[var(--color-text-muted)] hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                        </div>
                    ))}
                </div>
            </Modal>
        </div>
    );
};

export default TeamsPage;
