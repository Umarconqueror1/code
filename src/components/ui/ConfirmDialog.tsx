import React from 'react';
import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'default';
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen, onClose, onConfirm, title = 'Confirm Action',
    message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', variant = 'default'
}) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
        <div className="flex items-start gap-4 mb-6">
            {variant === 'danger' && (
                <div className="shrink-0 w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
            )}
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed pt-2">{message}</p>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-card-border)]">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] bg-white border border-[var(--color-card-border)] rounded-lg hover:bg-[var(--color-background)] transition-colors">{cancelLabel}</button>
            <button onClick={() => { onConfirm(); onClose(); }} className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${variant === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)]'}`}>{confirmLabel}</button>
        </div>
    </Modal>
);

export default ConfirmDialog;
