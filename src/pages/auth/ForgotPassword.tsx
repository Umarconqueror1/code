/// <reference types="vite/client" />
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import AuthLanguageToggle from './AuthLanguageToggle';

interface ForgotPasswordInputs {
    email?: string;
}

export default function ForgotPassword() {
    const { t } = useTranslation();
    const { register, handleSubmit } = useForm<ForgotPasswordInputs>();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const onForgotSubmit = async (data: ForgotPasswordInputs) => {
        setIsLoading(true);
        setError(null);

        try {
            // Mock API network delay
            await new Promise(res => setTimeout(res, 800));
            // Simulate success
            setIsSuccess(true);
        } catch (err: any) {
            console.error("Forgot password failed:", err);
            setError(t('auth_reset_failed'));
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
                        {t('auth_title_forgot')}
                    </h2>
                    <p className="text-sm text-[#0B2B26] mt-1">
                        {t('auth_sub_forgot')}{' '}
                        <Link to="/login" className="font-medium text-[#163832] hover:underline">
                            {t('auth_link_login')}
                        </Link>
                    </p>
                </div>
                <div className="pt-1">
                    <AuthLanguageToggle />
                </div>
            </div>

            {isSuccess ? (
                <div className="bg-[#DAF1DE] py-4 px-4 rounded-md shadow-sm border border-[#8EB69B]/50">
                    <p className="text-sm font-medium text-[#163832] text-center">
                        If an account exists for that email, we have sent password reset instructions.
                    </p>
                    <div className="mt-4 flex justify-center">
                        <Link to="/login" className="text-sm font-medium text-[#163832] hover:underline">
                            Return to login
                        </Link>
                    </div>
                </div>
            ) : (
                <form className="space-y-4" onSubmit={handleSubmit(onForgotSubmit)}>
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
                                placeholder="unidesk@email.com"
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
                                t('auth_link_send_reset')
                            )}
                        </button>
                    </div>
                </form>
            )}

        </AuthLayout>
    );
}
