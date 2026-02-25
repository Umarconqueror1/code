import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
    children: React.ReactNode;
    variant?: BadgeVariant;
    className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
    success: 'bg-[var(--color-background)] text-[var(--color-primary)]',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
    info: 'bg-[var(--color-background)] text-[var(--color-secondary)]',
    neutral: 'bg-gray-100 text-gray-600',
};

const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className = '' }) => {
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantStyles[variant]} ${className}`}>
            {children}
        </span>
    );
};

export default Badge;
