
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

interface ResetPasswordInputs {
    password: string;
    confirmPassword: string;
}

export default function ResetPassword() {
    const API_URL = import.meta.env.VITE_API_URL;
    const { t } = useTranslation();
    const { register, handleSubmit, formState: { errors }, watch } = useForm<ResetPasswordInputs>();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get('token');

    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const onSubmit = async (data: ResetPasswordInputs) => {
        if (!token) {
            setError(t('missing_reset_token') || 'Invalid or missing token.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setMessage(null);
        try {
            const response = await axios.post(`${API_URL}/auth/reset-password`, {
                token,
                password: data.password
            });
            setMessage(response.data.message);
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err: any) {
            console.error("Reset Password failed:", err);
            setError(err.response?.data?.message || t('something_went_wrong') || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-gray-900">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
                        <p className="text-red-500">{t('missing_reset_token') || 'Invalid or missing reset token.'}</p>
                        <Link to="/login" className="mt-4 inline-block text-blue-600 hover:text-blue-500">{t('back_to_login') || 'Back to Login'}</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-gray-900 relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
                <div className="absolute top-20 left-1/4 w-72 h-72 bg-purple-300/30 rounded-full blur-3xl mix-blend-multiply filter opacity-70 animate-blob"></div>
                <div className="absolute top-20 right-1/4 w-72 h-72 bg-blue-300/30 rounded-full blur-3xl mix-blend-multiply filter opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-32 left-1/3 w-72 h-72 bg-indigo-300/30 rounded-full blur-3xl mix-blend-multiply filter opacity-70 animate-blob animation-delay-4000"></div>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="text-center">
                    <Link to="/" className="inline-block">
                        <span className="text-4xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Sermuno
                        </span>
                    </Link>
                    <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
                        {t('reset_password_title') || 'Set new password'}
                    </h2>
                </div>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white/80 backdrop-blur-xl py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-white/50">
                    {message && (
                        <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
                            <div className="flex">
                                <div className="ml-3">
                                    <p className="text-sm text-green-700">
                                        {message}
                                    </p>
                                    <p className="text-xs text-green-600 mt-1">{t('redirecting_to_login') || 'Redirecting to login...'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                            <div className="flex">
                                <div className="ml-3">
                                    <p className="text-sm text-red-700">
                                        {error}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                {t('new_password_label') || 'New Password'}
                            </label>
                            <div className="mt-1">
                                <input
                                    {...register("password", {
                                        required: true,
                                        minLength: { value: 8, message: t('password_min_length') || 'Password must be at least 8 characters' }
                                    })}
                                    type="password"
                                    className="block w-full appearance-none rounded-xl border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm transition-all duration-200 bg-white/50"
                                />
                                {errors.password && <span className="text-red-500 text-xs">{errors.password.message || t('password_required') || 'Password is required'}</span>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                {t('confirm_password_label') || 'Confirm Password'}
                            </label>
                            <div className="mt-1">
                                <input
                                    {...register("confirmPassword", {
                                        required: true,
                                        validate: (val: string) => {
                                            if (watch('password') != val) {
                                                return t('passwords_do_not_match') || "Your passwords do no match";
                                            }
                                        }
                                    })}
                                    type="password"
                                    className="block w-full appearance-none rounded-xl border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm transition-all duration-200 bg-white/50"
                                />
                                {errors.confirmPassword && <span className="text-red-500 text-xs">{errors.confirmPassword.message || t('password_confirmation_required') || 'Confirmation is required'}</span>}
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex w-full justify-center items-center rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transform transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:scale-100"
                            >
                                {isLoading ? (t('resetting') || 'Resetting...') : (t('reset_password_btn') || 'Reset Password')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
