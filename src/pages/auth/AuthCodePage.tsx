import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AuthLayout from './AuthLayout';
import AuthLanguageToggle from './AuthLanguageToggle';
import { clearPendingAuthSession, getPendingAuthSession, type PendingAuthSession } from './authCodeSession';
import { useAuth } from '../../context/AuthContext';

export default function AuthCodePage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login } = useAuth();
    const [session, setSession] = useState<PendingAuthSession | null>(null);
    const [code, setCode] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setSession(getPendingAuthSession());
    }, []);

    const handleVerify = (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);
        setIsSubmitting(true);

        if (code !== '000000') {
            setError(t('verify_failed_default') || 'Verification failed. Invalid code.');
            setIsSubmitting(false);
            return;
        }

        if (!session) {
            setError(t('something_went_wrong') || 'Something went wrong. Please try again.');
            setIsSubmitting(false);
            return;
        }

        login(session.tokens, session.user);
        clearPendingAuthSession();
        navigate(session.redirectTo || '/dashboard');
    };

    const title = session?.reason === 'signup'
        ? (t('auth_code_title_signup') || 'Verify your account')
        : (t('auth_code_title_login') || 'Enter security code');
    const subtitle = session?.reason === 'signup'
        ? (t('auth_code_sub_signup') || 'Enter the 6-digit code to finish creating your account.')
        : (t('auth_code_sub_login') || 'Enter the 6-digit code to continue to your workspace.');

    return (
        <AuthLayout>
            <div className="mb-6 text-center">
                <span className="text-5xl font-extrabold tracking-widest text-[#051F20]">
                    SERMUNO
                </span>
            </div>

            <div className="flex items-start justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-[#051F20]">{title}</h2>
                    <p className="text-sm text-[#0B2B26] mt-1">{subtitle}</p>
                </div>
                <div className="pt-1">
                    <AuthLanguageToggle />
                </div>
            </div>

            {!session ? (
                <div className="rounded-xl border border-[#235347]/15 bg-white/80 p-5">
                    <p className="text-sm text-[#0B2B26]">
                        {t('auth_code_session_missing') || 'No pending verification was found. Please sign in or sign up again.'}
                    </p>
                    <div className="mt-4 flex gap-3">
                        <Link to="/login" className="inline-flex items-center rounded-md bg-[#163832] px-4 py-2 text-sm font-medium text-white">
                            {t('auth_link_login')}
                        </Link>
                        <Link to="/signup" className="inline-flex items-center rounded-md border border-[#235347]/20 px-4 py-2 text-sm font-medium text-[#163832]">
                            {t('auth_link_create')}
                        </Link>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleVerify} className="space-y-5">
                    {error && (
                        <div className="bg-[#235347] py-3 px-4 rounded-md shadow-sm">
                            <p className="text-sm font-medium text-white text-left">{error}</p>
                        </div>
                    )}

                    <div className="rounded-xl border border-[#235347]/10 bg-[#F8FBF9] p-4">
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#163832] text-white">
                                <ShieldCheck className="h-4 w-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[#051F20]">{t('mfa_code_label') || 'Authentication Code'}</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#051F20]">
                            {t('mfa_code_label') || 'Authentication Code'}
                        </label>
                        <div className="mt-1.5">
                            <input
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                placeholder=""
                                className="block w-full appearance-none rounded-md border border-[#235347] px-3 py-2.5 text-center tracking-[0.35em] text-[#051F20] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#235347] sm:text-lg transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting || code.length !== 6}
                        className="flex w-full justify-center items-center rounded-md bg-[#163832] px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-[#163832] focus:ring-offset-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (t('verifying') || 'Verifying...') : (t('submit_mfa') || 'Verify')}
                    </button>

                    <div className="text-center text-sm">
                        <Link to="/login" className="font-medium text-[#163832] hover:underline">
                            {t('back_to_login') || 'Back to Login'}
                        </Link>
                    </div>
                </form>
            )}
        </AuthLayout>
    );
}
