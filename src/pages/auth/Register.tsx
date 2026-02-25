/// <reference types="vite/client" />
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import AuthLanguageToggle from './AuthLanguageToggle';
import { setPendingAuthSession } from './authCodeSession';
import { createMockAccount } from '../../lib/mockAuthStore';

interface RegisterInputs {
    email?: string;
    password?: string;
    confirmPassword?: string;
}

export default function Register() {
    const { t, i18n } = useTranslation();
    const { register, handleSubmit } = useForm<RegisterInputs>();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleOAuthRegister = (provider: 'google' | 'microsoft') => {
        setIsLoading(true);
        setError(`OAuth signup with ${provider} is coming soon in testing.`);
        setIsLoading(false);
    };

    const onRegisterSubmit = async (data: RegisterInputs) => {
        setIsLoading(true);
        setError(null);

        if (data.password !== data.confirmPassword) {
            setError(t('passwords_do_not_match'));
            setIsLoading(false);
            return;
        }

        try {
            const email = data.email || 'new.user@sermuno.io';
            const namePart = email.split('@')[0] || 'New User';
            const displayName = namePart
                .split(/[._-]/)
                .filter(Boolean)
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(' ') || 'New User';

            const nextUser = {
                id: 'mock-signup-001',
                email,
                firstName: displayName.split(' ')[0] || 'New',
                lastName: displayName.split(' ').slice(1).join(' ') || 'User',
                fullName: displayName,
                organizationId: 'org-1',
                role: 'USER',
                locale: i18n.language || 'en',
                permissions: ['read'],
                mfaEnabled: false,
                provider: 'credentials'
            };

            createMockAccount({
                email,
                password: data.password || 'mock123',
                user: nextUser
            });

            setPendingAuthSession({
                tokens: { accessToken: 'mock-token', refreshToken: 'mock-refresh' },
                user: nextUser,
                reason: 'signup',
                redirectTo: '/dashboard'
            });
            navigate('/auth-code');
        } catch (err: any) {
            console.error("Registration failed:", err);
            setError(t('auth_register_failed'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="mb-6 text-center">
                <span className="text-5xl font-extrabold tracking-widest text-[#051F20]">
                    SERMUNO
                </span>
            </div>

            <div className="flex items-start justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#051F20]">
                        {t('auth_title_register')}
                    </h2>
                    <p className="text-sm text-[#0B2B26] mt-1">
                        {t('auth_sub_register')}{' '}
                        <Link to="/login" className="font-medium text-[#163832] hover:underline">
                            {t('auth_link_login')}
                        </Link>
                    </p>
                </div>
                <div className="pt-1">
                    <AuthLanguageToggle />
                </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit(onRegisterSubmit)}>
                {error && (
                    <div className="bg-[#235347] py-3 px-4 rounded-md shadow-sm">
                        <p className="text-sm font-medium text-white text-left">
                            {error}
                        </p>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-[#051F20]">
                        {t('email_label')}
                    </label>
                    <div className="mt-1">
                        <input
                            {...register("email", { required: true })}
                            type="email"
                            className="block w-full appearance-none rounded-md border border-[#235347] px-3 py-2.5 text-[#051F20] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#235347] sm:text-sm transition-all"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#051F20]">
                        {t('password_label')}
                    </label>
                    <div className="mt-1">
                        <input
                            {...register("password", { required: true, minLength: 8 })}
                            type="password"
                            className="block w-full appearance-none rounded-md border border-[#235347] px-3 py-2.5 text-[#051F20] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#235347] sm:text-sm transition-all"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#051F20]">
                        {t('confirm_password_label')}
                    </label>
                    <div className="mt-1">
                        <input
                            {...register("confirmPassword", { required: true, minLength: 8 })}
                            type="password"
                            className="block w-full appearance-none rounded-md border border-[#235347] px-3 py-2.5 text-[#051F20] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#235347] sm:text-sm transition-all"
                        />
                    </div>
                </div>

                <div className="pt-3">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex w-full justify-center items-center rounded-md bg-[#163832] px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-[#163832] focus:ring-offset-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {t('loading')}
                            </>
                        ) : (
                            t('auth_btn_register')
                        )}
                    </button>
                </div>
            </form>

            <div className="mt-8">
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#0B2B26]/10"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="bg-white px-2 text-[#0B2B26] text-opacity-70">
                            {t('auth_divider_sign_up_with')}
                        </span>
                    </div>
                </div>

                <div className="mt-6 flex flex-col space-y-3">
                    <button
                        type="button"
                        onClick={() => handleOAuthRegister('google')}
                        className="flex w-full items-center rounded-md bg-[#235347] px-1 py-1 text-sm font-medium text-white shadow-sm hover:bg-opacity-90 transition-all focus:outline-none focus:ring-2 focus:ring-[#235347] focus:ring-offset-2"
                    >
                        <div className="flex items-center justify-center bg-white rounded-md w-9 h-9 ml-0.5">
                            <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                <path d="M1 1h22v22H1z" fill="none" />
                            </svg>
                        </div>
                        <span className="flex-1 text-center pr-10">{t('auth_sign_up_with_google')}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleOAuthRegister('microsoft')}
                        className="flex w-full items-center rounded-md bg-[#235347] px-1 py-1 text-sm font-medium text-white shadow-sm hover:bg-opacity-90 transition-all focus:outline-none focus:ring-2 focus:ring-[#235347] focus:ring-offset-2"
                    >
                        <div className="flex items-center justify-center bg-white rounded-md w-9 h-9 ml-0.5">
                            <svg className="h-5 w-5" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
                                <path fill="#f25022" d="M1 1h9v9H1z" />
                                <path fill="#7fba00" d="M11 1h9v9h-9z" />
                                <path fill="#00a4ef" d="M1 11h9v9H1z" />
                                <path fill="#ffb900" d="M11 11h9v9h-9z" />
                            </svg>
                        </div>
                        <span className="flex-1 text-center pr-10">{t('auth_sign_up_with_microsoft')}</span>
                    </button>
                </div>
            </div>

        </AuthLayout>
    );
}
