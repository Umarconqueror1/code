import React from 'react';

interface CardProps {
    children: React.ReactNode;
    title?: string;
    icon?: React.ReactNode;
    action?: React.ReactNode;
    className?: string;
    noPadding?: boolean;
}

const Card: React.FC<CardProps> = ({ children, title, icon, action, className = '', noPadding = false }) => {
    return (
        <div className={`bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] ${className}`}>
            {title && (
                <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-card-border)]">
                    <h3 className="text-base font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
                        {icon && <span className="text-[var(--color-accent)]">{icon}</span>}
                        {title}
                    </h3>
                    {action && <div>{action}</div>}
                </div>
            )}
            <div className={noPadding ? '' : 'p-5'}>
                {children}
            </div>
        </div>
    );
};

export default Card;
