import React from 'react';

interface FormFieldProps {
    label: string;
    error?: string;
    required?: boolean;
    children: React.ReactNode;
    className?: string;
}

const FormField: React.FC<FormFieldProps> = ({ label, error, required, children, className = '' }) => {
    return (
        <div className={className}>
            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
            {error && (
                <p className="mt-1 text-xs text-red-600">{error}</p>
            )}
        </div>
    );
};

/* Shared input class string for consistent styling */
export const inputClassName =
    'w-full rounded-md border border-[var(--color-input-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/50 focus:border-[var(--color-input-focus)] focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none transition-colors';

export const selectClassName = inputClassName;

export default FormField;
