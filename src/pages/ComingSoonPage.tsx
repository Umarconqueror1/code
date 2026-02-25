import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';

const ComingSoonPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="max-w-2xl mx-auto py-16 px-4">
            <div className="rounded-2xl border border-[var(--color-card-border)] bg-white shadow-[var(--shadow-sm)] p-10 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-background)] border border-[var(--color-card-border)] flex items-center justify-center mx-auto mb-6">
                    <Lock className="w-8 h-8 text-[var(--color-text-muted)]" />
                </div>

                <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
                    Coming in Phase 2+
                </h1>
                <p className="text-sm text-[var(--color-text-muted)] leading-relaxed max-w-md mx-auto mb-8">
                    This feature is currently under development and will be available in a future release.
                    Your organization settings and team configurations are ready for use now.
                </p>

                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[var(--color-cta-primary)] text-white rounded-xl hover:bg-[var(--color-cta-secondary)] transition-colors shadow-sm"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </button>
            </div>
        </div>
    );
};

export default ComingSoonPage;
