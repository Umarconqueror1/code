import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
    Settings, Users, UsersRound, ShieldQuestion,
    CreditCard, ScrollText, Save, Mail, Tag, Zap, FileSignature,
    Upload, ImagePlus, Globe2, Palette, Plug, Building2, Check, Search, Filter,
    CheckCircle2, XCircle, ShieldCheck, ShieldOff, RotateCcw, Download
} from 'lucide-react';
import { MOCK_AUDIT_LOG, MOCK_USERS, MOCK_TEAMS, MOCK_MAILBOXES, MOCK_TAGS } from '../../mockData';
import AvatarCropModal from '../profile/components/AvatarCropModal';
import { getMockOrganizationSettings, saveMockOrganizationSettings, type MockOrganizationSettings } from '../../lib/mockOrganizationStore';
import InviteUserModal from './components/InviteUserModal';
import EditUserModal from './components/EditUserModal';
import SoftDeleteModal from './components/SoftDeleteModal';
import TeamModal, { type TeamRecord } from './components/TeamModal';
import { createMockInvitation, type InviteRole } from '../../lib/mockInviteStore';
import api from '../../lib/api';
import StatusBadge from '../../components/ui/StatusBadge';
import UpgradeBlockerModal from '../../components/ui/UpgradeBlockerModal';

const COMMON_TIMEZONES = ['UTC', 'Europe/Amsterdam', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo', 'Asia/Dubai'];
const auditActionVariant: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    SETTINGS_UPDATED: 'info',
    MAILBOX_CREATED: 'success',
    USER_INVITED: 'info',
    ASSIGN: 'warning',
    TAG_ADD: 'neutral',
    RULE_TRIGGERED: 'neutral',
    STATUS_CHANGE: 'warning',
    REPLY_SENT: 'success',
};
const MOCK_RENEWAL_DATE = 'March 15, 2026';
const MOCK_PAYMENT_METHOD = { brand: 'Visa', last4: '1234' };
const MOCK_BILLING_HISTORY = [
    { id: 'inv_2026_02', date: 'Feb 15, 2026', amount: '$20.00', plan: 'Professional' },
    { id: 'inv_2026_01', date: 'Jan 15, 2026', amount: '$20.00', plan: 'Professional' },
    { id: 'inv_2025_12', date: 'Dec 15, 2025', amount: '$20.00', plan: 'Professional' },
];
const formatPlanLabel = (value?: string) => {
    const upper = String(value || 'PROFESSIONAL').toUpperCase();
    return upper === 'PRO' ? 'PROFESSIONAL' : upper;
};

const SettingsPage: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('organization');
    const [orgData, setOrgData] = useState<MockOrganizationSettings>(() => getMockOrganizationSettings());
    const [saved, setSaved] = useState(false);
    const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
    const [isDragOverLogo, setIsDragOverLogo] = useState(false);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [showInviteUserModal, setShowInviteUserModal] = useState(false);
    const [inviteFeedback, setInviteFeedback] = useState<{ email: string; role: InviteRole; link: string } | null>(null);
    const [auditSubTab, setAuditSubTab] = useState<'audit' | 'security'>('audit');
    const [auditSearch, setAuditSearch] = useState('');
    const [auditEntityFilter, setAuditEntityFilter] = useState('all');
    const [localUsers, setLocalUsers] = useState(() => [...MOCK_USERS]);
    const [localTeams, setLocalTeams] = useState<TeamRecord[]>(() => MOCK_TEAMS.map(team => ({ ...team, leadId: (team as any).leadId || '' })));
    const [editingUser, setEditingUser] = useState<typeof MOCK_USERS[0] | null>(null);
    const [showEditUserModal, setShowEditUserModal] = useState(false);
    const [deletingUser, setDeletingUser] = useState<typeof MOCK_USERS[0] | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingTeam, setEditingTeam] = useState<TeamRecord | null>(null);
    const [showTeamModal, setShowTeamModal] = useState(false);
    const [showUpgradeBlocker, setShowUpgradeBlocker] = useState(false);

    useEffect(() => {
        setOrgData(getMockOrganizationSettings());
    }, []);

    const handleSave = () => {
        saveMockOrganizationSettings(orgData);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };
    const updateField = (key: string, value: string) => setOrgData(prev => ({ ...prev, [key]: value }));
    const savePartial = (updates: Partial<MockOrganizationSettings>) => {
        setOrgData(prev => {
            const next = { ...prev, ...updates };
            saveMockOrganizationSettings(next);
            return next;
        });
    };
    const handleLogoFile = (file?: File | null) => {
        if (!file || !file.type.startsWith('image/')) return;
        setPendingLogoFile(file);
    };
    const handleInviteUser = async ({ email, role }: { email: string; role: InviteRole }) => {
        const normalizedEmail = email.trim().toLowerCase();
        const payload = { email: normalizedEmail, role };
        try {
            await api.post('/users/invite', payload);
        } catch {
            await new Promise(resolve => setTimeout(resolve, 900));
        }

        const invite = createMockInvitation({
            ...payload,
            organizationId: orgData.id,
            organizationName: orgData.name,
            enforceMfa: Boolean(orgData.enforceMfa),
        });

        setInviteFeedback({
            email: normalizedEmail,
            role,
            link: `/accept-invite?token=${invite.token}`
        });
    };

    const inputCls = 'w-full px-3 py-2 border border-[var(--color-input-border)] rounded-lg text-sm focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none bg-white transition-colors';
    const labelCls = 'block text-sm font-medium text-[var(--color-text-primary)] mb-1.5';
    const auditEntities = useMemo(() => [...new Set(MOCK_AUDIT_LOG.map(log => log.entityType))], []);
    const filteredAuditLogs = useMemo(() => {
        return MOCK_AUDIT_LOG.filter(log => {
            const term = auditSearch.trim().toLowerCase();
            const matchesSearch = !term
                || log.details.toLowerCase().includes(term)
                || log.userName.toLowerCase().includes(term)
                || log.action.toLowerCase().includes(term);
            const matchesEntity = auditEntityFilter === 'all' || log.entityType === auditEntityFilter;
            return matchesSearch && matchesEntity;
        });
    }, [auditSearch, auditEntityFilter]);

    const tabs = [
        { id: 'organization', label: t('general', 'General'), icon: Settings },
        { id: 'users', label: t('users', 'Users & Invites'), icon: Users },
        { id: 'teams', label: t('teams', 'Teams'), icon: UsersRound },
        { id: 'roles', label: t('roles', 'Roles & Permissions'), icon: ShieldQuestion },
        { id: 'billing', label: t('billing', 'Billing & Subscription'), icon: CreditCard },
        { id: 'audit', label: t('audit', 'Audit & Security'), icon: ScrollText },
    ];

    return (
        <div className="w-full max-w-[90rem] mx-auto space-y-5">
            <div className="rounded-2xl border border-[var(--color-card-border)] bg-white shadow-[var(--shadow-sm)] p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="group relative h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-card-border)] bg-[var(--color-background)] overflow-hidden shadow-sm"
                        title="Change organization image"
                    >
                        {orgData.logoUrl ? (
                            <img src={orgData.logoUrl} alt={orgData.name} className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full w-full flex items-center justify-center bg-[var(--color-accent)]/30 text-xl font-bold text-[var(--color-primary)]">
                                {(orgData.name?.charAt(0) || 'S').toUpperCase()}
                            </div>
                        )}
                        <div className="absolute inset-0 bg-[var(--color-primary)]/0 group-hover:bg-[var(--color-primary)]/20 transition-colors flex items-center justify-center">
                            <ImagePlus className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </button>
                    <div className="min-w-0">
                        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">
                            {t('organization_settings', 'Organization Settings')}
                        </h1>
                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            Manage your organization&apos;s core settings.
                        </p>
                    </div>
                </div>
                <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleLogoFile(e.target.files?.[0])}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-5">
                <aside className="bg-white rounded-2xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-3 h-fit sticky top-4">
                    <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                        Settings
                    </div>
                    <div className="space-y-1">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors border ${isActive
                                        ? 'bg-[var(--color-background)] border-[var(--color-card-border)] text-[var(--color-text-primary)] shadow-sm'
                                        : 'border-transparent text-[var(--color-text-muted)] hover:bg-[var(--color-background)]/70 hover:text-[var(--color-text-primary)]'}`}
                                >
                                    <Icon className="w-4 h-4 shrink-0" />
                                    <span className="truncate">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <div className="bg-white rounded-2xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                    <div className="p-6">
                        {activeTab === 'organization' && (
                            <div className="space-y-6 animate-in fade-in">
                                <div className="rounded-2xl border border-[var(--color-card-border)] bg-white p-5 space-y-5">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 shrink-0 text-[var(--color-primary)]" />
                                        <h3 className="text-base font-bold text-[var(--color-text-primary)]">General</h3>
                                    </div>

                                    <div className="grid grid-cols-1 xl:grid-cols-[360px_minmax(0,1fr)] gap-5">
                                        <div className="space-y-4">
                                            <div className="rounded-2xl border border-[var(--color-card-border)] bg-[var(--color-background)]/35 p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-sm font-bold text-[var(--color-text-primary)]">Organization Image</h4>
                                                    {orgData.logoUrl && (
                                                        <button
                                                            type="button"
                                                            onClick={() => savePartial({ logoUrl: undefined })}
                                                            className="text-xs font-medium text-red-600 hover:underline"
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => logoInputRef.current?.click()}
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        setIsDragOverLogo(true);
                                                    }}
                                                    onDragLeave={() => setIsDragOverLogo(false)}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        setIsDragOverLogo(false);
                                                        handleLogoFile(e.dataTransfer.files?.[0]);
                                                    }}
                                                    className={`w-full rounded-2xl border-2 border-dashed p-4 transition-colors text-left ${isDragOverLogo
                                                        ? 'border-[var(--color-primary)] bg-[var(--color-background)]'
                                                        : 'border-[var(--color-card-border)] bg-white hover:bg-[var(--color-background)]/35'}`}
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <div className="h-20 w-20 rounded-2xl border border-[var(--color-card-border)] bg-white overflow-hidden shadow-sm shrink-0 flex items-center justify-center">
                                                            {orgData.logoUrl ? (
                                                                <img src={orgData.logoUrl} alt={orgData.name} className="h-full w-full object-cover" />
                                                            ) : (
                                                                <div className="h-full w-full flex items-center justify-center bg-[var(--color-accent)]/25 text-2xl font-bold text-[var(--color-primary)]">
                                                                    {(orgData.name?.charAt(0) || 'S').toUpperCase()}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] shadow-sm mb-2">
                                                                <Upload className="w-3.5 h-3.5 shrink-0" />
                                                                Upload / Edit Image
                                                            </div>
                                                            <p className="text-sm font-medium text-[var(--color-text-primary)]">Drag and drop your organization image here</p>
                                                        </div>
                                                    </div>
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={labelCls}>Organization Name</label>
                                                    <input type="text" value={orgData.name} onChange={e => updateField('name', e.target.value)} className={inputCls} />
                                                </div>
                                                <div>
                                                    <label className={labelCls}>Tenant ID</label>
                                                    <input type="text" value={orgData.id} readOnly className={`${inputCls} bg-gray-50 text-gray-500 cursor-not-allowed font-mono text-xs`} />
                                                </div>
                                                <div>
                                                    <label className={labelCls}>Default Language</label>
                                                    <select value={orgData.defaultLocale} onChange={e => updateField('defaultLocale', e.target.value)} className={inputCls}>
                                                        <option value="en">English</option>
                                                        <option value="nl">Dutch</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className={labelCls}>Default Timezone</label>
                                                    <select value={orgData.defaultTimezone} onChange={e => updateField('defaultTimezone', e.target.value)} className={inputCls}>
                                                        {COMMON_TIMEZONES.map(tz => (
                                                            <option key={tz} value={tz}>{tz}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                            <div>
                                                <label className={labelCls}>Email Footer</label>
                                                <textarea
                                                    value={orgData.emailFooter}
                                                    onChange={e => updateField('emailFooter', e.target.value)}
                                                    rows={4}
                                                    className={`${inputCls} min-h-[112px] resize-y`}
                                                />
                                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">Appended to outgoing emails from your organization.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <SaveButton onClick={handleSave} saved={saved} />
                            </div>
                        )}

                        {activeTab === 'users' && (
                            <div className="space-y-4 animate-in fade-in">
                                <div className="flex items-center justify-between border-b border-[var(--color-card-border)] pb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Users & Invites</h3>
                                        <p className="text-sm text-[var(--color-text-muted)]">Manage people within your organization.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const userCount = localUsers.filter(u => u.isActive).length;
                                            if (userCount >= orgData.maxUsers) {
                                                setShowUpgradeBlocker(true);
                                            } else {
                                                setShowInviteUserModal(true);
                                            }
                                        }}
                                        className="px-4 py-2 bg-[var(--color-cta-primary)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-cta-secondary)] transition-colors shadow-sm"
                                    >
                                        Invite User
                                    </button>
                                </div>
                                {inviteFeedback && (
                                    <div className="rounded-xl border border-[var(--color-card-border)] bg-[var(--color-background)]/35 p-3 space-y-1">
                                        <div className="text-sm font-medium text-[var(--color-text-primary)]">
                                            Invitation sent to {inviteFeedback.email} as {inviteFeedback.role}.
                                        </div>
                                        <div className="text-xs text-[var(--color-text-muted)]">
                                            Public accept route (demo): <code className="font-mono text-[var(--color-primary)]">{inviteFeedback.link}</code>
                                        </div>
                                    </div>
                                )}
                                <div className="border border-[var(--color-card-border)] rounded-lg overflow-hidden">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-[var(--color-background)] text-[var(--color-text-muted)] border-b border-[var(--color-card-border)]">
                                            <tr>
                                                <th className="px-4 py-3 font-medium">Name</th>
                                                <th className="px-4 py-3 font-medium">Email</th>
                                                <th className="px-4 py-3 font-medium">Role</th>
                                                <th className="px-4 py-3 font-medium">Verified</th>
                                                <th className="px-4 py-3 font-medium">Status</th>
                                                <th className="px-4 py-3 font-medium text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--color-card-border)]">
                                            {localUsers.map(u => (
                                                <tr key={u.id} className={`hover:bg-[var(--color-background)]/50 ${!u.isActive ? 'opacity-60' : ''}`}>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] text-[var(--color-primary)] flex items-center justify-center font-bold text-xs">
                                                                {(u as any).avatarUrl ? <img src={(u as any).avatarUrl} alt="" className="w-full h-full rounded-full object-cover" /> : u.fullName.charAt(0)}
                                                            </div>
                                                            <span className="font-medium text-[var(--color-text-primary)]">{u.fullName}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-[var(--color-text-muted)]">{u.email}</td>
                                                    <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{u.role}</span></td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <span title={u.emailVerified ? 'Email verified' : 'Email not verified'}>
                                                                {u.emailVerified
                                                                    ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                                                    : <XCircle className="w-4 h-4 text-gray-300" />}
                                                            </span>
                                                            <span title={u.mfaEnabled ? 'MFA enabled' : 'MFA not enabled'}>
                                                                {u.mfaEnabled
                                                                    ? <ShieldCheck className="w-4 h-4 text-blue-500" />
                                                                    : <ShieldOff className="w-4 h-4 text-gray-300" />}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {u.isActive ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                                Active
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                                                Inactive
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => { setEditingUser(u); setShowEditUserModal(true); }}
                                                                className="text-[var(--color-primary)] hover:underline text-xs font-medium"
                                                            >
                                                                Edit
                                                            </button>
                                                            {u.isActive ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => { setDeletingUser(u); setShowDeleteModal(true); }}
                                                                    className="text-red-500 hover:underline text-xs font-medium"
                                                                >
                                                                    Deactivate
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setLocalUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: true } : x))}
                                                                    className="inline-flex items-center gap-1 text-emerald-600 hover:underline text-xs font-medium"
                                                                >
                                                                    <RotateCcw className="w-3 h-3" />
                                                                    Restore
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'teams' && (
                            <div className="space-y-4 animate-in fade-in">
                                <div className="flex items-center justify-between border-b border-[var(--color-card-border)] pb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Teams</h3>
                                        <p className="text-sm text-[var(--color-text-muted)]">Organize users into squads and departments.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingTeam(null);
                                            setShowTeamModal(true);
                                        }}
                                        className="px-4 py-2 bg-[var(--color-cta-primary)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-cta-secondary)] transition-colors shadow-sm"
                                    >
                                        Create Team
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {localTeams.map(team => (
                                        <div key={team.id} className="border border-[var(--color-card-border)] rounded-lg p-4 hover:shadow-sm transition-shadow">
                                            <div className="flex items-start justify-between mb-3">
                                                <h4 className="font-bold text-[var(--color-text-primary)]">{team.name}</h4>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingTeam(team);
                                                        setShowTeamModal(true);
                                                    }}
                                                    className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                                                >
                                                    Edit
                                                </button>
                                            </div>
                                            <div className="flex -space-x-2 overflow-hidden mb-3">
                                                {team.members.map(tid => {
                                                    const u = localUsers.find(u => u.id === tid);
                                                    if (!u) return null;
                                                    return (
                                                        <div key={tid} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-[var(--color-accent)] flex items-center justify-center text-xs font-bold text-[var(--color-primary)] overflow-hidden" title={u.fullName}>
                                                            {(u as any).avatarUrl ? <img src={(u as any).avatarUrl} alt="" className="w-full h-full object-cover" /> : u.fullName.charAt(0)}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-xs text-[var(--color-text-muted)] font-medium bg-[var(--color-background)] py-1 px-2 rounded inline-block">
                                                Lead: {localUsers.find(u => u.id === team.leadId)?.fullName || 'None'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'roles' && (
                            <div className="space-y-6 animate-in fade-in">
                                <div className="border-b border-[var(--color-card-border)] pb-4">
                                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Roles & Permissions</h3>
                                    <p className="text-sm text-[var(--color-text-muted)]">Control access levels across the platform.</p>
                                </div>

                                <div className="border border-[var(--color-card-border)] rounded-lg overflow-hidden">
                                    <div className="bg-[var(--color-background)] px-4 py-3 border-b border-[var(--color-card-border)]">
                                        <h4 className="text-sm font-bold text-[var(--color-text-primary)]">Permissions</h4>
                                    </div>
                                    <div className="divide-y divide-[var(--color-card-border)]">
                                        {['Organization', 'Users', 'Teams', 'Mailboxes', 'Messages', 'Threads', 'Tags', 'Rules', 'Signatures', 'Audit', 'Settings'].map(category => (
                                            <div key={category} className="flex items-center justify-between py-3 px-4 hover:bg-gray-50 transition-colors">
                                                <span className="text-sm font-medium text-[var(--color-text-primary)] w-32">{category}</span>
                                                <div className="flex items-center gap-6 flex-1 justify-end">
                                                    {['View', 'Create', 'Manage', 'Delete'].map(action => (
                                                        <label key={action} className="flex items-center gap-2 cursor-pointer">
                                                            <input type="checkbox" className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)] w-4 h-4 border-gray-300" defaultChecked={['View', 'Create'].includes(action)} />
                                                            <span className="text-xs text-[var(--color-text-muted)]">{action}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button className="px-5 py-2.5 bg-[var(--color-cta-primary)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-cta-secondary)] transition-colors shadow-sm">
                                        Update Permissions
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'billing' && (
                            <div className="space-y-6 animate-in fade-in">
                                <div className="border-b border-[var(--color-card-border)] pb-4">
                                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Billing & Subscription</h3>
                                    <p className="text-sm text-[var(--color-text-muted)]">Manage your plan and usage limits.</p>
                                </div>
                                <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6">
                                    <div className="bg-gradient-to-br from-[var(--color-primary)] to-[#0B2B26] rounded-xl p-6 text-white shadow-md relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-8 opacity-10">
                                            <CreditCard className="w-32 h-32" />
                                        </div>
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-3 mb-1">
                                                <p className="text-white/70 text-sm font-medium uppercase tracking-wider">Current Plan</p>
                                                <StatusBadge
                                                    label={orgData.subscriptionStatus || 'active'}
                                                    variant={orgData.subscriptionStatus === 'active' ? 'success' : orgData.subscriptionStatus === 'past_due' ? 'warning' : orgData.subscriptionStatus === 'canceled' ? 'error' : orgData.subscriptionStatus === 'trialing' ? 'info' : 'success'}
                                                />
                                            </div>
                                            <h3 className="text-3xl font-bold mb-4">{formatPlanLabel(orgData.plan)}</h3>
                                            <div className="space-y-2 mb-5 text-sm text-white/90">
                                                <p>? Unlimited Tickets</p>
                                                <p>? Custom SLA Policies</p>
                                                <p>? Advanced API Access</p>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                                                <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2.5">
                                                    <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Renewal Date</p>
                                                    <p className="text-sm font-semibold mt-1">Next billing: {MOCK_RENEWAL_DATE}</p>
                                                </div>
                                                <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2.5">
                                                    <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Payment Method</p>
                                                    <div className="mt-1 flex items-center gap-2">
                                                        <span className="inline-flex items-center justify-center rounded-md bg-white text-[#1A1F36] text-[10px] font-extrabold px-1.5 py-0.5 min-w-9">VISA</span>
                                                        <span className="text-sm font-semibold">**** {MOCK_PAYMENT_METHOD.last4}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate('/plans')}
                                                    className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-[var(--color-primary)] shadow-sm transition-colors hover:bg-white/90"
                                                >
                                                    Upgrade Plan
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate('/billing/manage')}
                                                    className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/20"
                                                >
                                                    Manage Billing
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="space-y-4 border border-[var(--color-card-border)] rounded-xl p-5 shadow-sm bg-white h-full">
                                            <h3 className="text-base font-bold text-[var(--color-text-primary)]">Usage Metrics</h3>
                                            <ProgressBar label="Users" current={orgData._count?.users || 4} max={orgData.maxUsers} />
                                            <ProgressBar label="Mailboxes" current={3} max={orgData.maxMailboxes} />
                                            <ProgressBar label="Storage" current={2.1} max={orgData.maxStorageGb} unit="GB" />
                                        </div>
                                    </div>
                                </div>

                                <div className="border border-[var(--color-card-border)] rounded-xl shadow-sm bg-white overflow-hidden">
                                    <div className="px-4 py-3 border-b border-[var(--color-card-border)]">
                                        <h4 className="text-base font-bold text-[var(--color-text-primary)]">Billing History</h4>
                                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Recent invoices for your organization subscription.</p>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="border-b border-[var(--color-card-border)] bg-[var(--color-background)]/30">
                                                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Date</th>
                                                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Amount</th>
                                                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Plan</th>
                                                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] text-right">Invoice</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--color-card-border)]">
                                                {MOCK_BILLING_HISTORY.map(row => (
                                                    <tr key={row.id} className="hover:bg-[var(--color-background)]/30">
                                                        <td className="px-4 py-2.5 text-sm text-[var(--color-text-primary)]">{row.date}</td>
                                                        <td className="px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)]">{row.amount}</td>
                                                        <td className="px-4 py-2.5 text-sm text-[var(--color-text-muted)]">{formatPlanLabel(row.plan)}</td>
                                                        <td className="px-4 py-2.5 text-right">
                                                            <button type="button" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:underline">
                                                                <Download className="w-4 h-4" />
                                                                Download Invoice
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'audit' && (
                            <div className="space-y-6 animate-in fade-in">
                                <div className="border-b border-[var(--color-card-border)] pb-4">
                                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">Audit & Security</h3>
                                    <p className="text-sm text-[var(--color-text-muted)]">Review organization activity and manage security enforcement.</p>
                                </div>

                                <div className="rounded-2xl border border-[var(--color-card-border)] bg-[var(--color-background)]/35 p-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setAuditSubTab('audit')}
                                            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border transition-colors ${auditSubTab === 'audit'
                                                ? 'bg-white border-[var(--color-card-border)] text-[var(--color-text-primary)] shadow-sm'
                                                : 'border-transparent text-[var(--color-text-muted)] hover:bg-white/60'}`}
                                        >
                                            <ScrollText className="w-4 h-4 shrink-0" />
                                            Audit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setAuditSubTab('security')}
                                            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border transition-colors ${auditSubTab === 'security'
                                                ? 'bg-white border-[var(--color-card-border)] text-[var(--color-text-primary)] shadow-sm'
                                                : 'border-transparent text-[var(--color-text-muted)] hover:bg-white/60'}`}
                                        >
                                            <ShieldQuestion className="w-4 h-4 shrink-0" />
                                            Security
                                        </button>
                                    </div>
                                </div>

                                {auditSubTab === 'audit' && (
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                            <div className="relative flex-1 max-w-md">
                                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                                <input
                                                    type="text"
                                                    placeholder="Search logs..."
                                                    value={auditSearch}
                                                    onChange={(e) => setAuditSearch(e.target.value)}
                                                    className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--color-card-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)]/20 bg-white"
                                                />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Filter className="w-4 h-4 text-[var(--color-text-muted)]" />
                                                <select
                                                    value={auditEntityFilter}
                                                    onChange={(e) => setAuditEntityFilter(e.target.value)}
                                                    className="px-3 py-2 text-sm border border-[var(--color-card-border)] rounded-lg bg-white focus:ring-2 focus:ring-[var(--color-primary)]/20"
                                                >
                                                    <option value="all">All entities</option>
                                                    {auditEntities.map(entity => (
                                                        <option key={entity} value={entity}>{entity}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                                            <div className="overflow-hidden">
                                                <table className="w-full table-fixed text-left">
                                                    <thead>
                                                        <tr className="border-b border-[var(--color-card-border)]">
                                                            <th className="w-[17%] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Timestamp</th>
                                                            <th className="w-[15%] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">User</th>
                                                            <th className="w-[16%] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Action</th>
                                                            <th className="w-[13%] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Entity</th>
                                                            <th className="w-[27%] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">Details</th>
                                                            <th className="w-[12%] px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40">IP</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-[var(--color-card-border)]">
                                                        {filteredAuditLogs.map(log => (
                                                            <tr key={log.id} className="hover:bg-[var(--color-background)]/30">
                                                                <td className="px-3 py-3 text-xs text-[var(--color-text-muted)] whitespace-nowrap align-top">
                                                                    {new Date(log.createdAt).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                                </td>
                                                                <td className="px-3 py-3 align-top">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="w-6 h-6 rounded-full bg-[var(--color-background)] flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)]">
                                                                            {log.userName.charAt(0)}
                                                                        </div>
                                                                        <span className="text-sm text-[var(--color-text-primary)] break-words leading-tight">{log.userName}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-3 py-3 align-top">
                                                                    <StatusBadge label={log.action.replace(/_/g, ' ')} variant={auditActionVariant[log.action] || 'neutral'} />
                                                                </td>
                                                                <td className="px-3 py-3 text-sm text-[var(--color-text-muted)] align-top break-words">{log.entityType}</td>
                                                                <td className="px-3 py-3 text-sm text-[var(--color-text-primary)] align-top whitespace-normal break-words leading-snug">{log.details}</td>
                                                                <td className="px-3 py-3 text-xs text-[var(--color-text-muted)] font-mono align-top break-all">{log.ipAddress || '—'}</td>
                                                            </tr>
                                                        ))}
                                                        {filteredAuditLogs.length === 0 && (
                                                            <tr>
                                                                <td colSpan={6} className="px-3 py-10 text-center text-sm text-[var(--color-text-muted)]">
                                                                    No audit logs found for the selected filters.
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {auditSubTab === 'security' && (
                                    <div className="space-y-4">
                                        <div className="rounded-2xl border border-[var(--color-card-border)] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
                                            <div>
                                                <h4 className="text-base font-bold text-[var(--color-text-primary)]">Enforce MFA for Organization</h4>
                                                <p className="text-sm text-[var(--color-text-muted)] mt-1">
                                                    When enabled, invited users must complete MFA setup before accepting the organization invitation.
                                                </p>
                                                <p className="text-xs text-[var(--color-text-muted)] mt-2">
                                                    This affects the public invite acceptance flow and requires TOTP setup (Google Authenticator compatible).
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => savePartial({ enforceMfa: !orgData.enforceMfa })}
                                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 ${orgData.enforceMfa
                                                    ? 'bg-[var(--color-cta-primary)]'
                                                    : 'bg-[var(--color-accent)]/40 hover:bg-[var(--color-accent)]/80'}`}
                                                aria-pressed={Boolean(orgData.enforceMfa)}
                                                aria-label="Toggle enforce MFA"
                                            >
                                                <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${orgData.enforceMfa ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </div>

                                        <div className={`rounded-2xl border p-4 ${orgData.enforceMfa ? 'border-emerald-200 bg-emerald-50' : 'border-[var(--color-card-border)] bg-[var(--color-background)]/35'}`}>
                                            <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                {orgData.enforceMfa ? 'MFA enforcement is ON' : 'MFA enforcement is OFF'}
                                            </div>
                                            <p className="text-sm text-[var(--color-text-muted)] mt-1">
                                                {orgData.enforceMfa
                                                    ? 'New invitations will require the user to complete MFA setup before account activation is completed.'
                                                    : 'Invited users can accept invitations without MFA setup, and enable MFA later from User Settings.'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Phase 2: Workspace Configurations — hidden for Phase 1 */}
                    </div>
                </div>
            </div>

            {pendingLogoFile && (
                <AvatarCropModal
                    file={pendingLogoFile}
                    onClose={() => setPendingLogoFile(null)}
                    onApply={(logoDataUrl) => {
                        savePartial({ logoUrl: logoDataUrl });
                        setPendingLogoFile(null);
                    }}
                />
            )}
            <InviteUserModal
                isOpen={showInviteUserModal}
                onClose={() => setShowInviteUserModal(false)}
                onInvite={handleInviteUser}
            />
            <EditUserModal
                isOpen={showEditUserModal}
                onClose={() => { setShowEditUserModal(false); setEditingUser(null); }}
                user={editingUser}
                onSave={(updated) => {
                    setLocalUsers(prev => prev.map(u => u.id === updated.id ? { ...u, ...updated } : u));
                }}
            />
            <SoftDeleteModal
                isOpen={showDeleteModal}
                onClose={() => { setShowDeleteModal(false); setDeletingUser(null); }}
                userName={deletingUser?.fullName || ''}
                onConfirm={() => {
                    if (deletingUser) {
                        setLocalUsers(prev => prev.map(u => u.id === deletingUser.id ? { ...u, isActive: false } : u));
                    }
                }}
            />
            <UpgradeBlockerModal
                isOpen={showUpgradeBlocker}
                onClose={() => setShowUpgradeBlocker(false)}
                resourceName="users"
            />
            <TeamModal
                isOpen={showTeamModal}
                onClose={() => { setShowTeamModal(false); setEditingTeam(null); }}
                team={editingTeam}
                users={localUsers}
                onSave={(team) => {
                    setLocalTeams(prev => {
                        const exists = prev.some(t => t.id === team.id);
                        if (exists) return prev.map(t => (t.id === team.id ? team : t));
                        return [...prev, team];
                    });
                }}
            />
        </div>
    );
};

/* --- Sub-components --- */

const SaveButton: React.FC<{ onClick: () => void; saved?: boolean }> = ({ onClick, saved = false }) => (
    <div className="pt-4 mt-6 border-t border-[var(--color-card-border)] flex justify-end">
        <button
            onClick={onClick}
            className={`inline-flex items-center px-5 py-2.5 text-sm font-medium text-white rounded-lg transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-cta-primary)] ${saved
                ? 'bg-emerald-600 hover:bg-emerald-600'
                : 'bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)]'}`}
        >
            {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {saved ? 'Applied' : 'Apply Changes'}
        </button>
    </div>
);

const LimitRow: React.FC<{ label: string; current: number; max: number }> = ({ label, current, max }) => {
    const pct = Math.min((current / max) * 100, 100);
    return (
        <div className="rounded-xl border border-[var(--color-card-border)] bg-[var(--color-background)]/25 p-3">
            <div className="flex items-center justify-between text-sm mb-2">
                <span className="font-medium text-[var(--color-text-primary)]">{label}</span>
                <span className="text-xs text-[var(--color-text-muted)]">{current} / {max}</span>
            </div>
            <div className="h-2 rounded-full bg-white border border-[var(--color-card-border)]/80 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-[var(--color-primary)]'}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
};

const ProgressBar: React.FC<{ label: string; current: number; max: number; unit?: string }> = ({ label, current, max, unit = '' }) => {
    const pct = Math.min((current / max) * 100, 100);
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-sm font-medium">
                <span className="text-[var(--color-text-primary)]">{label}</span>
                <span className="text-[var(--color-text-muted)]">{current} / {max} {unit}</span>
            </div>
            <div className="w-full bg-[var(--color-background)] rounded-full h-2.5 overflow-hidden border border-[var(--color-card-border)]/50">
                <div className={`h-full rounded-full transition-all duration-500 ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-[var(--color-primary)]'}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
};

export default SettingsPage;
