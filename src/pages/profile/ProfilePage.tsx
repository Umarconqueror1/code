import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { UserCircle2, KeyRound, BadgeCheck, ImagePlus, Upload, Trash2, Monitor, Eye, EyeOff } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import AvatarCropModal from './components/AvatarCropModal';
import MfaSetup from '../../components/MfaSetup';
import { SEED_ACTIVE_SESSIONS } from '../../mockData';

interface UserProfileData {
    fullName: string;
    locale: string;
    password?: string;
    confirmPassword?: string;
}

type ProfileTab = 'profile' | 'security';

const cardClass = 'rounded-2xl border border-[var(--color-card-border)] bg-white shadow-[var(--shadow-sm)]';
const inputClass = 'w-full rounded-xl border border-[var(--color-input-border)] bg-white px-3 py-2.5 text-sm text-[var(--color-text-primary)] shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20';

export default function ProfilePage() {
    const { t, i18n } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    const { user, updateUser, logout } = useAuth();

    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    const [avatarDraftFile, setAvatarDraftFile] = useState<File | null>(null);
    const [isAvatarDragOver, setIsAvatarDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [sessions, setSessions] = useState(() => [...SEED_ACTIVE_SESSIONS]);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const activeTab: ProfileTab = searchParams.get('tab') === 'security' ? 'security' : 'profile';
    const setActiveTab = (tab: ProfileTab) => {
        const next = new URLSearchParams(searchParams);
        next.set('tab', tab);
        setSearchParams(next, { replace: true });
    };

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        watch,
        reset,
        setValue
    } = useForm<UserProfileData>({
        defaultValues: {
            fullName: user?.fullName || '',
            locale: user?.locale || 'en'
        }
    });

    useEffect(() => {
        if (!user) return;
        setValue('fullName', user.fullName);
        setValue('locale', user.locale || 'en');
    }, [user, setValue]);

    const password = watch('password');
    const isCredentialsUser = user?.provider === 'credentials' || user?.provider === 'email';

    const initials = useMemo(() => {
        if (!user?.fullName) return 'S';
        return user.fullName.trim().charAt(0).toUpperCase() || 'S';
    }, [user?.fullName]);

    const saveProfileLocally = (data: UserProfileData) => {
        if (!user) return;
        const nextUser = { ...user, fullName: data.fullName, locale: data.locale };
        updateUser(nextUser);
        i18n.changeLanguage(data.locale || 'en');
        reset({ fullName: data.fullName, locale: data.locale, password: '', confirmPassword: '' });
    };

    const onSubmit = async (data: UserProfileData) => {
        setMessage(null);

        try {
            const payload: Record<string, string> = {
                fullName: data.fullName,
                locale: data.locale
            };
            if (data.password) payload.password = data.password;

            const response = await api.patch('/users/me', payload);
            const nextUser = user ? { ...user, ...response.data, fullName: data.fullName, locale: data.locale } : response.data;
            if (nextUser) updateUser(nextUser);
            i18n.changeLanguage(data.locale || 'en');
            reset({ fullName: data.fullName, locale: data.locale, password: '', confirmPassword: '' });
            setMessage({ text: t('profile_updated_successfully'), type: 'success' });
        } catch (error) {
            console.error(error);
            if (localStorage.getItem('mockUser') && user) {
                saveProfileLocally(data);
                setMessage({ text: t('profile_updated_successfully'), type: 'success' });
                return;
            }
            setMessage({ text: t('failed_to_update_profile'), type: 'error' });
        }
    };

    const applyAvatar = (avatarUrl: string | undefined) => {
        if (!user) return;
        updateUser({ ...user, avatarUrl });
        setMessage({ text: t('profile_avatar_updated'), type: 'success' });
    };

    const handleAvatarFile = (file?: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setMessage({ text: t('profile_avatar_invalid_file'), type: 'error' });
            return;
        }
        setAvatarDraftFile(file);
    };

    return (
        <div className="max-w-5xl mx-auto py-2 md:py-4 space-y-6">
            <section className={`${cardClass} p-5 md:p-6`}>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-[var(--color-accent)] text-[var(--color-primary)] flex items-center justify-center text-lg font-extrabold shadow-sm overflow-hidden">
                            {user?.avatarUrl ? (
                                <img src={user.avatarUrl} alt={user.fullName || 'Profile'} className="h-full w-full object-cover" />
                            ) : (
                                initials
                            )}
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-[var(--color-text-primary)]">User Settings</h1>
                            <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{t('profile_page_subtitle')}</p>
                        </div>
                    </div>
                </div>

                <div className="mt-5 inline-flex rounded-xl bg-[var(--color-background)] p-1 border border-[var(--color-card-border)]">
                    <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')}>
                        {t('profile_tab_profile', 'Profile')}
                    </TabButton>
                    <TabButton active={activeTab === 'security'} onClick={() => setActiveTab('security')}>
                        {t('profile_tab_security', 'Security')}
                    </TabButton>
                </div>
            </section>

            {message && (
                <div className={`${cardClass} p-4 ${message.type === 'success' ? 'bg-[var(--color-background)]' : 'bg-red-50 border-red-200'}`}>
                    <p className={`text-sm font-medium ${message.type === 'success' ? 'text-[var(--color-primary)]' : 'text-red-700'}`}>{message.text}</p>
                </div>
            )}

            {activeTab === 'profile' && (
                <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-6 items-start">
                    <section className={`${cardClass} p-5 md:p-6`}>
                        <div className="flex items-center gap-2 mb-5">
                            <UserCircle2 className="h-5 w-5 text-[var(--color-primary)]" />
                            <h2 className="text-base font-bold text-[var(--color-text-primary)]">{t('profile_details_title')}</h2>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('full_name')}</label>
                                    <input type="text" {...register('fullName', { required: t('full_name_is_required') })} className={inputClass} />
                                    {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('email')}</label>
                                    <input type="email" value={user?.email || ''} readOnly disabled className={`${inputClass} bg-[var(--color-background)] text-[var(--color-text-muted)] cursor-not-allowed`} />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('role')}</label>
                                    <div className="h-[42px] px-3 rounded-xl border border-[var(--color-card-border)] bg-[var(--color-background)] flex items-center justify-between">
                                        <span className="text-sm font-medium text-[var(--color-text-primary)]">{user?.role || 'USER'}</span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)]/20 px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
                                            <BadgeCheck className="h-3.5 w-3.5" />
                                            {t('active')}
                                        </span>
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('default_language')}</label>
                                    <select {...register('locale')} className={inputClass}>
                                        <option value="en">English</option>
                                        <option value="nl">Dutch</option>
                                    </select>
                                </div>
                            </div>

                            {isCredentialsUser && (
                                <div className="rounded-xl border border-[var(--color-card-border)] bg-[var(--color-background)] p-4">
                                    <div className="flex items-center gap-2 mb-4">
                                        <KeyRound className="h-4 w-4 text-[var(--color-primary)]" />
                                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{t('change_password')}</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('new_password')}</label>
                                            <div className="relative">
                                                <input
                                                    type={showNewPassword ? 'text' : 'password'}
                                                    {...register('password', { minLength: { value: 6, message: t('password_must_be_at_least_6_characters') } })}
                                                    className={`${inputClass} pr-10`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewPassword(prev => !prev)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                                                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                                                >
                                                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">{t('confirm_password')}</label>
                                            <div className="relative">
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    {...register('confirmPassword', { validate: (value) => !password || value === password || t('passwords_do_not_match') })}
                                                    className={`${inputClass} pr-10`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(prev => !prev)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                                                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                                >
                                                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                            {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end pt-1">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center rounded-xl bg-[var(--color-cta-primary)] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[var(--color-cta-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSubmitting ? t('saving...') : t('save_changes')}
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className={`${cardClass} p-5 md:p-6`}>
                        <div className="flex items-center justify-between gap-3 mb-4">
                            <h2 className="text-base font-bold text-[var(--color-text-primary)]">{t('profile_photo_title')}</h2>
                            {user?.avatarUrl && (
                                <button
                                    type="button"
                                    onClick={() => applyAvatar(undefined)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-card-border)] bg-white px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    {t('profile_remove_photo')}
                                </button>
                            )}
                        </div>

                        <p className="text-xs text-[var(--color-text-muted)] mb-4">{t('profile_photo_help')}</p>

                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleAvatarFile(e.target.files?.[0])} />

                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => fileInputRef.current?.click()}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    fileInputRef.current?.click();
                                }
                            }}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsAvatarDragOver(true);
                            }}
                            onDragLeave={() => setIsAvatarDragOver(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsAvatarDragOver(false);
                                handleAvatarFile(e.dataTransfer.files?.[0]);
                            }}
                            className={`rounded-2xl border-2 border-dashed p-4 transition-colors cursor-pointer min-h-[430px] flex items-center ${isAvatarDragOver ? 'border-[var(--color-primary)] bg-[var(--color-background)]' : 'border-[var(--color-card-border)] bg-[var(--color-background)]/40 hover:bg-[var(--color-background)]'}`}
                        >
                            <div className="w-full flex flex-col items-center text-center">
                                <div className="h-32 w-32 rounded-full overflow-hidden bg-white border border-[var(--color-card-border)] shadow-sm flex items-center justify-center">
                                    {user?.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.fullName || 'Profile avatar'} className="h-full w-full object-cover" />
                                    ) : (
                                        <span className="text-3xl font-extrabold text-[var(--color-primary)]">{initials}</span>
                                    )}
                                </div>

                                <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white border border-[var(--color-card-border)] px-3 py-2 text-sm font-medium text-[var(--color-text-primary)]">
                                    <Upload className="h-4 w-4 text-[var(--color-primary)]" />
                                    {t('profile_upload_photo')}
                                </div>

                                <div className="mt-2 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                                    <ImagePlus className="h-3.5 w-3.5" />
                                    <span>{t('profile_drag_drop_photo')}</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {activeTab === 'security' && (
                <div className="space-y-6">
                    <MfaSetup embedded />

                    <section className={`${cardClass} p-5 md:p-6`}>
                        <div className="flex items-center gap-2 mb-5">
                            <Monitor className="h-5 w-5 text-[var(--color-primary)]" />
                            <h2 className="text-base font-bold text-[var(--color-text-primary)]">Active Sessions</h2>
                        </div>
                        <p className="text-xs text-[var(--color-text-muted)] mb-4">
                            These are sessions that are currently logged in to your account. Revoke any session you don't recognize.
                        </p>
                        <div className="mb-4 flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setSessions(prev => prev.filter(sess => sess.isCurrent));
                                    setMessage({ text: 'All other sessions were revoked.', type: 'success' });
                                }}
                                disabled={!sessions.some(sess => !sess.isCurrent)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-background)] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                Revoke All Other Sessions
                            </button>
                        </div>
                        <div className="space-y-3">
                            {sessions.map(sess => (
                                <div
                                    key={sess.id}
                                    className={`rounded-xl border p-4 transition-colors ${sess.isCurrent
                                        ? 'border-[var(--color-primary)]/30 bg-[var(--color-background)]'
                                        : 'border-[var(--color-card-border)] bg-white hover:bg-[var(--color-background)]/40'
                                        }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className="w-9 h-9 rounded-lg bg-[var(--color-accent)]/20 flex items-center justify-center shrink-0 mt-0.5">
                                                <Monitor className="w-4 h-4 text-[var(--color-primary)]" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-[var(--color-text-primary)]">{sess.device}</span>
                                                    {sess.isCurrent && (
                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                                                            Current
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                                                    {sess.browser} · {sess.location} · {sess.ip}
                                                </div>
                                                <div className="text-xs text-[var(--color-text-muted)] mt-1">
                                                    Last active: {new Date(sess.lastActive).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (sess.isCurrent) {
                                                    logout();
                                                    return;
                                                }
                                                setSessions(prev => prev.filter(s => s.id !== sess.id));
                                                setMessage({ text: `Session revoked: ${sess.device}`, type: 'success' });
                                            }}
                                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${sess.isCurrent
                                                ? 'text-[var(--color-text-primary)] bg-white border-[var(--color-card-border)] hover:bg-[var(--color-background)]'
                                                : 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100'}`}
                                        >
                                            {sess.isCurrent ? 'Log Out' : 'Revoke'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {avatarDraftFile && (
                <AvatarCropModal
                    file={avatarDraftFile}
                    onClose={() => setAvatarDraftFile(null)}
                    onApply={(avatarUrl) => {
                        applyAvatar(avatarUrl);
                        setAvatarDraftFile(null);
                    }}
                />
            )}
        </div>
    );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active
                ? 'bg-white text-[var(--color-text-primary)] shadow-sm border border-[var(--color-card-border)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                }`}
        >
            {children}
        </button>
    );
}
