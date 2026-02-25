import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../lib/api';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

const VerifyEmail = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setStatus('error');
                setError(t('missing_verification_token'));
                return;
            }

            try {
                await api.post('/auth/verify-email', { token });
                setStatus('success');
                setTimeout(() => {
                    navigate('/dashboard');
                }, 3000);
            } catch (err: any) {
                console.error('Email verification failed:', err);
                setStatus('error');
                setError(err.response?.data?.message || t('invalid_or_expired_verification_token'));
            }
        };

        verifyToken();
    }, [token, navigate, t]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
                    {status === 'loading' && (
                        <div className="space-y-4">
                            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
                            <h2 className="text-xl font-semibold text-gray-900">{t('verifying_your_email')}</h2>
                            <p className="text-gray-500">{t('please_wait_while_we_verify')}</p>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="space-y-4">
                            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
                            <h2 className="text-xl font-semibold text-gray-900">{t('email_verified_success')}</h2>
                            <p className="text-gray-500">{t('redirecting_to_dashboard')}</p>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="space-y-4">
                            <XCircle className="w-12 h-12 text-red-500 mx-auto" />
                            <h2 className="text-xl font-semibold text-gray-900">{t('verification_failed')}</h2>
                            <p className="text-red-600 font-medium">{error}</p>
                            <button
                                onClick={() => navigate('/login')}
                                className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                {t('back_to_login')}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
