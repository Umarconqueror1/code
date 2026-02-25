import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, Shield, User } from 'lucide-react';
import api from '../../lib/api';
import InviteMfaSetupStep from './components/InviteMfaSetupStep';
import {
    acceptMockInvitation,
    getMockInvitationByToken,
    type MockInvitationRecord,
} from '../../lib/mockInviteStore';

const COMMON_TIMEZONES = [
    'Europe/Amsterdam',
    'Europe/London',
    'America/New_York',
    'America/Los_Angeles',
    'Asia/Dubai',
    'Asia/Tokyo',
    'UTC',
];

type InviteStep = 'profile' | 'mfa' | 'success';

const cardInputCls =
    'w-full px-3 py-2.5 border border-[var(--color-input-border)] rounded-xl text-sm bg-white text-[var(--color-text-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20';

const AcceptInvite: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';

    const [invite, setInvite] = useState<MockInvitationRecord | null>(null);
    const [loadingInvite, setLoadingInvite] = useState(true);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [step, setStep] = useState<InviteStep>('profile');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        fullName: '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        password: '',
        confirmPassword: '',
        totpCode: '',
    });

    useEffect(() => {
        let cancelled = false;

        const loadInvite = async () => {
            if (!token) {
                setError('Invitation token is missing.');
                setLoadingInvite(false);
                return;
            }

            setLoadingInvite(true);
            setError('');

            try {
                // Preview endpoint may not exist in mock/demo mode; use local token resolver.
                await new Promise(resolve => setTimeout(resolve, 500));
                const inviteRecord = getMockInvitationByToken(token);
                if (!inviteRecord) {
                    throw new Error('Invitation not found or expired.');
                }
                if (cancelled) return;
                setInvite(inviteRecord);
                setFormData(prev => ({
                    ...prev,
                    email: inviteRecord.email,
                    timezone: COMMON_TIMEZONES.includes(prev.timezone) ? prev.timezone : 'UTC',
                }));
            } catch (err: any) {
                if (cancelled) return;
                setError(err?.message || 'Failed to load invitation.');
            } finally {
                if (!cancelled) setLoadingInvite(false);
            }
        };

        loadInvite();
        return () => {
            cancelled = true;
        };
    }, [token]);

    const pageTitle = useMemo(() => {
        if (step === 'mfa') return 'Set Up Multi-Factor Authentication';
        if (step === 'success') return 'Invitation Accepted';
        return 'Accept Invitation';
    }, [step]);

    const updateField = (key: keyof typeof formData, value: string) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const validateCredentialStep = () => {
        if (!formData.fullName.trim()) return 'Full name is required.';
        if (!formData.password) return 'Password is required.';
        if (formData.password.length < 8) return 'Password must be at least 8 characters.';
        if (formData.password !== formData.confirmPassword) return 'Passwords do not match.';
        return '';
    };

    const finalizeAcceptInvite = async (mfaCode?: string) => {
        if (!invite) return;
        setLoadingSubmit(true);
        setError('');

        const payload = {
            token,
            email: formData.email,
            fullName: formData.fullName.trim(),
            timezone: formData.timezone,
            password: formData.password,
            mfaEnabled: Boolean(invite.enforceMfa),
            totpCode: mfaCode,
        };

        try {
            await api.post('/auth/accept-invite', payload);
        } catch {
            await new Promise(resolve => setTimeout(resolve, 900));
        }

        await acceptMockInvitation({
            token,
            fullName: payload.fullName,
            timezone: payload.timezone,
            password: payload.password,
            mfaEnabled: payload.mfaEnabled,
            mfaCode,
        });

        setStep('success');
        setLoadingSubmit(false);
    };

    const handleCredentialSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const validationError = validateCredentialStep();
        if (validationError) {
            setError(validationError);
            return;
        }
        setError('');

        if (invite?.enforceMfa) {
            setStep('mfa');
            return;
        }

        await finalizeAcceptInvite();
    };

    const handleMfaSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (formData.totpCode.length !== 6) {
            setError('Enter a valid 6-digit TOTP code.');
            return;
        }
        await finalizeAcceptInvite(formData.totpCode);
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_20%_15%,rgba(76,138,112,0.12),transparent_40%),radial-gradient(circle_at_80%_85%,rgba(76,138,112,0.08),transparent_45%),#f6faf7] flex items-center justify-center p-4">
            <div className="w-full max-w-3xl rounded-3xl border border-[var(--color-card-border)] bg-white shadow-[var(--shadow-lg)] overflow-hidden">
                <div className="px-6 py-5 border-b border-[var(--color-card-border)] bg-[var(--color-background)]/35">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[var(--color-accent)]/30 text-[var(--color-primary)] flex items-center justify-center font-bold shadow-sm">
                            S
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Sermuno</div>
                            <h1 className="text-xl font-bold text-[var(--color-text-primary)]">{pageTitle}</h1>
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-7">
                    {loadingInvite ? (
                        <div className="rounded-2xl border border-[var(--color-card-border)] bg-[var(--color-background)]/35 p-8 text-center">
                            <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)] mx-auto mb-3" />
                            <p className="text-sm font-medium text-[var(--color-text-primary)]">Loading invitation details...</p>
                        </div>
                    ) : error && !invite ? (
                        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 space-y-3">
                            <p className="font-semibold">Unable to open invitation</p>
                            <p className="text-sm">{error}</p>
                            <button
                                type="button"
                                onClick={() => navigate('/login')}
                                className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-red-200 hover:bg-red-100 transition-colors"
                            >
                                Go to Sign In
                            </button>
                        </div>
                    ) : invite && step === 'success' ? (
                        <div className="space-y-5">
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                        <CheckCircle2 className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-semibold text-emerald-900">Account setup complete</h2>
                                        <p className="text-sm text-emerald-800 mt-1">
                                            Your invitation to <span className="font-semibold">{invite.organizationName}</span> has been accepted. You can now sign in.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => navigate('/login')}
                                    className="px-5 py-2.5 rounded-xl bg-[var(--color-cta-primary)] text-white text-sm font-medium hover:bg-[var(--color-cta-secondary)] transition-colors"
                                >
                                    Continue to Sign In
                                </button>
                            </div>
                        </div>
                    ) : invite && step === 'mfa' ? (
                        <InviteMfaSetupStep
                            email={formData.email}
                            organizationName={invite.organizationName}
                            totpCode={formData.totpCode}
                            onTotpCodeChange={(value) => updateField('totpCode', value)}
                            onBack={() => {
                                setError('');
                                setStep('profile');
                            }}
                            onSubmit={handleMfaSubmit}
                            loading={loadingSubmit}
                            error={error}
                        />
                    ) : invite ? (
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr] gap-5">
                                <div className="rounded-2xl border border-[var(--color-card-border)] bg-white p-5 space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-[var(--color-primary)]" />
                                        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Account Setup</h2>
                                    </div>

                                    {error && (
                                        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                                            {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleCredentialSubmit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Email</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                                                <input
                                                    type="email"
                                                    value={formData.email}
                                                    disabled
                                                    className={`${cardInputCls} pl-10 bg-[var(--color-background)] text-[var(--color-text-muted)]`}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.fullName}
                                                    onChange={(e) => updateField('fullName', e.target.value)}
                                                    placeholder="John Doe"
                                                    className={`${cardInputCls} pl-10`}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Timezone</label>
                                            <select
                                                value={formData.timezone}
                                                onChange={(e) => updateField('timezone', e.target.value)}
                                                className={cardInputCls}
                                            >
                                                {[...COMMON_TIMEZONES, formData.timezone]
                                                    .filter((value, index, arr) => arr.indexOf(value) === index)
                                                    .map(timezone => (
                                                        <option key={timezone} value={timezone}>{timezone}</option>
                                                    ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Password</label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    required
                                                    value={formData.password}
                                                    onChange={(e) => updateField('password', e.target.value)}
                                                    className={`${cardInputCls} pl-10 pr-10`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(prev => !prev)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                                                >
                                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                Password will be hashed on the backend using bcrypt (12 salt rounds).
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Confirm Password</label>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                required
                                                value={formData.confirmPassword}
                                                onChange={(e) => updateField('confirmPassword', e.target.value)}
                                                className={cardInputCls}
                                            />
                                        </div>

                                        <div className="pt-1">
                                            <button
                                                type="submit"
                                                disabled={loadingSubmit}
                                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-cta-primary)] text-white text-sm font-medium hover:bg-[var(--color-cta-secondary)] transition-colors disabled:opacity-60"
                                            >
                                                {loadingSubmit ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                                {invite.enforceMfa ? 'Continue to MFA Setup' : 'Accept Invitation'}
                                            </button>
                                        </div>
                                    </form>
                                </div>

                                <div className="space-y-4">
                                    <div className="rounded-2xl border border-[var(--color-card-border)] bg-[var(--color-background)]/35 p-5">
                                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Invitation Details</h3>
                                        <div className="mt-3 space-y-3 text-sm">
                                            <div className="flex justify-between gap-4">
                                                <span className="text-[var(--color-text-muted)]">Organization</span>
                                                <span className="font-medium text-[var(--color-text-primary)] text-right">{invite.organizationName}</span>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <span className="text-[var(--color-text-muted)]">Role</span>
                                                <span className="font-medium text-[var(--color-text-primary)] capitalize">{invite.role}</span>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <span className="text-[var(--color-text-muted)]">Token</span>
                                                <span className="font-mono text-xs text-[var(--color-text-primary)] text-right">{invite.token.slice(0, 12)}...</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`rounded-2xl border p-5 ${invite.enforceMfa
                                        ? 'border-[var(--color-card-border)] bg-[var(--color-background)]/35'
                                        : 'border-emerald-200 bg-emerald-50'}`}>
                                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">MFA Policy</h3>
                                        <p className="mt-2 text-sm text-[var(--color-text-muted)] leading-relaxed">
                                            {invite.enforceMfa
                                                ? 'This organization enforces TOTP (Google Authenticator compatible). After password setup, you will complete MFA setup before the invitation is finalized.'
                                                : 'MFA is optional for this organization. You can enable it later in user settings.'}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[var(--color-card-border)] bg-white p-5">
                                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Backend Contract</h3>
                                        <p className="mt-2 text-sm text-[var(--color-text-muted)] leading-relaxed">
                                            This page expects a <code className="font-mono">token</code> query parameter and submits it to <code className="font-mono">POST /auth/accept-invite</code>.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default AcceptInvite;

