import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, XCircle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import { getMockOrganizationSettings, saveMockOrganizationSettings } from '../../lib/mockOrganizationStore';

type PaymentMethod = {
    id: string;
    brand: 'VISA' | 'MASTERCARD';
    last4: string;
    exp: string;
    holder: string;
    isDefault: boolean;
};

const INITIAL_METHODS: PaymentMethod[] = [
    { id: 'pm_1', brand: 'VISA', last4: '1234', exp: '03/28', holder: 'ADMIN USER', isDefault: true },
    { id: 'pm_2', brand: 'MASTERCARD', last4: '8821', exp: '09/27', holder: 'ADMIN USER', isDefault: false },
];

const BILLING_HISTORY = [
    { id: 'inv_2026_02', date: 'FEB 15, 2026', amount: '$20.00', plan: 'PROFESSIONAL', status: 'PAID' },
    { id: 'inv_2026_01', date: 'JAN 15, 2026', amount: '$20.00', plan: 'PROFESSIONAL', status: 'PAID' },
    { id: 'inv_2025_12', date: 'DEC 15, 2025', amount: '$20.00', plan: 'PROFESSIONAL', status: 'PAID' },
];

export default function BillingManagePage() {
    const navigate = useNavigate();
    const [org, setOrg] = useState(() => getMockOrganizationSettings());
    const [subscriptionStatus, setSubscriptionStatus] = useState<'ACTIVE' | 'CANCELED'>(
        String(org.subscriptionStatus || 'ACTIVE').toUpperCase() === 'CANCELED' ? 'CANCELED' : 'ACTIVE',
    );
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);

    const defaultMethod = useMemo(() => INITIAL_METHODS.find(m => m.isDefault) || INITIAL_METHODS[0], []);
    const normalizedPlan = String(org.plan || 'PROFESSIONAL').toUpperCase() === 'PRO' ? 'PROFESSIONAL' : String(org.plan || 'PROFESSIONAL').toUpperCase();

    const persistOrg = (updates: Partial<typeof org>) => {
        const next = { ...org, ...updates };
        setOrg(next);
        saveMockOrganizationSettings(next);
    };

    const applySubscriptionStatus = (next: 'ACTIVE' | 'CANCELED') => {
        setSubscriptionStatus(next);
        persistOrg({ subscriptionStatus: next.toLowerCase() });
    };

    const handleSubscriptionAction = () => {
        if (subscriptionStatus === 'ACTIVE') {
            setShowCancelConfirm(true);
            return;
        }
        applySubscriptionStatus('ACTIVE');
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6 uppercase">
            <PageHeader
                title="Manage Billing"
                subtitle="SUBSCRIPTION AND INVOICE HISTORY"
                actions={
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-background)] transition-colors"
                        style={{ fontFamily: 'var(--font-ui)' }}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        BACK
                    </button>
                }
            />

            <div className="grid grid-cols-1 gap-6">
                <section className="rounded-2xl border border-[var(--color-card-border)] bg-white p-5 shadow-[var(--shadow-sm)] md:p-6">
                    <div>
                        <h2 className="text-base font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>SUBSCRIPTION</h2>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>CURRENT PLAN, BILLING STATUS, AND CANCELLATION CONTROLS</p>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
                        <div className="rounded-2xl border border-[var(--color-card-border)] bg-[var(--color-background)] p-5">
                            <div className="text-xs font-semibold text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-ui)' }}>PLAN</div>
                            <div className="mt-1 text-2xl font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>{normalizedPlan}</div>
                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                                <div className="rounded-xl border border-[var(--color-card-border)] bg-white p-3">
                                    <div className="text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-ui)' }}>STATUS</div>
                                    <div className="mt-1 font-semibold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-ui)' }}>{subscriptionStatus}</div>
                                </div>
                                <div className="rounded-xl border border-[var(--color-card-border)] bg-white p-3">
                                    <div className="text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-ui)' }}>NEXT BILLING</div>
                                    <div className="mt-1 font-semibold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-ui)' }}>MAR 15, 2026</div>
                                </div>
                            </div>
                            {defaultMethod && (
                                <div className="mt-3 rounded-xl border border-[var(--color-card-border)] bg-white p-3 text-xs">
                                    <div className="text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-ui)' }}>BILLED TO</div>
                                    <div className="mt-1 font-semibold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-ui)' }}>
                                        {defaultMethod.brand} •••• {defaultMethod.last4}
                                    </div>
                                    <div className="mt-1 text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                                        EXP {defaultMethod.exp}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-[var(--color-card-border)] bg-white p-4">
                            <div className="space-y-3">
                                <button
                                    type="button"
                                    onClick={() => navigate('/plans')}
                                    className="w-full rounded-xl bg-[var(--color-cta-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--color-cta-secondary)] transition-colors"
                                    style={{ fontFamily: 'var(--font-ui)' }}
                                >
                                    CHANGE PLAN
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSubscriptionAction}
                                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${subscriptionStatus === 'ACTIVE'
                                        ? 'border-[var(--color-card-border)] bg-white text-[var(--color-text-primary)] hover:border-red-600 hover:bg-red-600 hover:text-white'
                                        : 'border-[var(--color-card-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] hover:bg-white'}`}
                                    style={{ fontFamily: 'var(--font-ui)' }}
                                >
                                    <XCircle className="h-4 w-4" />
                                    {subscriptionStatus === 'ACTIVE' ? 'CANCEL SUBSCRIPTION' : 'RESUME SUBSCRIPTION'}
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <section className="rounded-2xl border border-[var(--color-card-border)] bg-white shadow-[var(--shadow-sm)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--color-card-border)]">
                    <h2 className="text-base font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>INVOICES</h2>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>DOWNLOAD OR REVIEW PAST BILLING DOCUMENTS</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-[var(--color-card-border)] bg-[var(--color-background)]/30">
                                <th className="px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)]">DATE</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)]">AMOUNT</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)]">PLAN</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)]">STATUS</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] text-right">INVOICE</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-card-border)]">
                            {BILLING_HISTORY.map(invoice => (
                                <tr key={invoice.id} className="hover:bg-[var(--color-background)]/25">
                                    <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-body)' }}>{invoice.date}</td>
                                    <td className="px-4 py-3 text-sm font-medium text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-ui)' }}>{invoice.amount}</td>
                                    <td className="px-4 py-3 text-sm text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>{invoice.plan}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <span className="inline-flex items-center rounded-full border border-[var(--color-accent)] bg-[var(--color-accent)] px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]" style={{ fontFamily: 'var(--font-ui)' }}>
                                            {invoice.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button type="button" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:underline" style={{ fontFamily: 'var(--font-ui)' }}>
                                            <Download className="w-4 h-4" />
                                            DOWNLOAD
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {showCancelConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close confirmation"
                        onClick={() => setShowCancelConfirm(false)}
                        className="absolute inset-0 bg-black/30"
                    />
                    <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--color-card-border)] bg-white p-5 shadow-[var(--shadow-md)]">
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-card-border)] bg-[var(--color-background)] text-[var(--color-primary)]">
                                <XCircle className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-base font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>
                                    CONFIRM CANCELLATION
                                </h3>
                                <p className="mt-1 text-sm text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                                    ARE YOU SURE YOU WANT TO CANCEL YOUR SUBSCRIPTION? YOU CAN RESUME IT LATER.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowCancelConfirm(false)}
                                className="rounded-xl border border-[var(--color-card-border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-background)] transition-colors"
                                style={{ fontFamily: 'var(--font-ui)' }}
                            >
                                KEEP SUBSCRIPTION
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    applySubscriptionStatus('CANCELED');
                                    setShowCancelConfirm(false);
                                }}
                                className="rounded-xl border border-red-600 bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 hover:border-red-700 transition-colors"
                                style={{ fontFamily: 'var(--font-ui)' }}
                            >
                                CONFIRM CANCEL
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
