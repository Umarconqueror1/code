import React, { useState, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Send, User, ChevronDown, Link as LinkIcon } from 'lucide-react';
import { clsx } from 'clsx';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import api from '../lib/api';

interface ComposeModalProps {
    isOpen: boolean;
    onClose: () => void;
    mailboxes: any[];
    onSuccess?: (thread: any) => void;
}

const ComposeModal: React.FC<ComposeModalProps> = ({ isOpen, onClose, mailboxes, onSuccess }) => {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [isMailboxDropdownOpen, setIsMailboxDropdownOpen] = useState(false);
    const [linkModalOpen, setLinkModalOpen] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');
    const quillRef = useRef<ReactQuill>(null);
    const [formData, setFormData] = useState({
        mailboxId: mailboxes[0]?.id || '',
        to: '',
        subject: '',
        body: ''
    });

    const modules = useMemo(() => ({
        toolbar: {
            container: [
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                ['link', 'clean']
            ],
            handlers: {
                link: function (value: any) {
                    if (value) {
                        setLinkModalOpen(true);
                    } else {
                        // type-safe way to get quill instance inside handler
                        const quill = (this as any).quill;
                        quill.format('link', false);
                    }
                }
            }
        }
    }), []);

    const handleLinkSubmit = () => {
        if (quillRef.current && linkUrl) {
            const editor = quillRef.current.getEditor();
            editor.format('link', linkUrl.startsWith('http') ? linkUrl : `https://${linkUrl}`);
        }
        setLinkModalOpen(false);
        setLinkUrl('');
    };

    React.useEffect(() => {
        if (!formData.mailboxId && mailboxes.length > 0) {
            setFormData(prev => ({ ...prev, mailboxId: mailboxes[0].id }));
        }
    }, [mailboxes, formData.mailboxId]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        console.log('[ComposeModal] Submitting:', {
            mailboxId: formData.mailboxId,
            to: formData.to,
            subject: formData.subject,
            bodyLength: formData.body.length
        });

        if (!formData.mailboxId) {
            alert('Please select a mailbox to send from.');
            return;
        }

        try {
            setLoading(true);
            const response = await api.post('/threads/compose', {
                mailboxId: formData.mailboxId,
                to: formData.to,
                subject: formData.subject,
                bodyHtml: formData.body,
                bodyText: formData.body.replace(/<[^>]*>/g, '') // Basic HTML strip for plain text
            });

            if (onSuccess) onSuccess(response.data);
            onClose();
            // Reset form
            setFormData({
                mailboxId: mailboxes[0]?.id || '',
                to: '',
                subject: '',
                body: ''
            });
        } catch (error) {
            console.error('Failed to send email:', error);
            alert('Failed to send email. Please check your connection and try again.');
        } finally {
            setLoading(false);
        }
    };

    const selectedMailbox = mailboxes?.find(m => m.id === formData.mailboxId);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-text-primary)]/40 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 border border-[var(--color-card-border)]">
                {/* Header */}
                <div className="px-6 py-4 border-b border-[var(--color-card-border)] flex items-center justify-between bg-white">
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">{t('compose')}</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-[var(--color-background)] rounded-full text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                    <div className="p-6 space-y-4 overflow-y-auto min-h-0">
                        {/* From Sector */}
                        <div className="flex items-center space-x-4 relative">
                            <label className="w-16 text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">{t('from')}</label>
                            <div className="relative flex-1">
                                <button
                                    type="button"
                                    onClick={() => setIsMailboxDropdownOpen(!isMailboxDropdownOpen)}
                                    className="w-full flex justify-between items-center pl-3 pr-3 py-2.5 bg-white border border-[var(--color-card-border)] rounded-xl text-sm font-medium text-[var(--color-text-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none transition-all hover:bg-gray-50/50 shadow-sm"
                                >
                                    <span>
                                        {selectedMailbox ? `${selectedMailbox.name} (${selectedMailbox.email})` : 'Select mailbox...'}
                                    </span>
                                    <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)] opacity-50" />
                                </button>

                                {isMailboxDropdownOpen && (
                                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                                        {mailboxes.map(mb => (
                                            <button
                                                key={mb.id}
                                                type="button"
                                                onClick={() => {
                                                    setFormData({ ...formData, mailboxId: mb.id });
                                                    setIsMailboxDropdownOpen(false);
                                                }}
                                                className={clsx(
                                                    "w-full text-left px-4 py-2 text-sm transition-colors",
                                                    mb.id === formData.mailboxId
                                                        ? "bg-[var(--color-background)] text-[var(--color-primary)] font-semibold"
                                                        : "text-[var(--color-text-primary)] hover:bg-gray-50"
                                                )}
                                            >
                                                <div className="flex flex-col">
                                                    <span>{mb.name}</span>
                                                    <span className="text-xs text-[var(--color-text-muted)] opacity-70">{mb.email}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* To */}
                        <div className="flex items-center space-x-4 border-t border-[var(--color-card-border)]/50 pt-4">
                            <label className="w-16 text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">{t('to')}</label>
                            <input
                                type="email"
                                placeholder="recipient@example.com"
                                className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-[var(--color-text-primary)] py-1 placeholder-[var(--color-text-muted)]/40"
                                value={formData.to}
                                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                                required
                            />
                        </div>

                        {/* Subject */}
                        <div className="flex items-center space-x-4 border-t border-[var(--color-card-border)]/50 pt-4">
                            <label className="w-16 text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">{t('subject')}</label>
                            <input
                                type="text"
                                placeholder="Subject"
                                className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-[var(--color-text-primary)] py-1 placeholder-[var(--color-text-muted)]/40"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                required
                            />
                        </div>

                        {/* Body */}
                        <div className="mt-6 flex-1 flex flex-col min-h-[300px] relative">
                            <ReactQuill
                                ref={quillRef}
                                theme="snow"
                                modules={modules}
                                placeholder="Write your message here..."
                                className="flex-1 flex flex-col bg-white rounded-2xl overflow-hidden border border-[var(--color-card-border)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20 focus-within:border-[var(--color-primary)] transition-all"
                                value={formData.body}
                                onChange={(value) => setFormData({ ...formData, body: value })}
                            />
                        </div>
                    </div>

                    <style>{`
                        .ql-container.ql-snow { border: none !important; flex: 1; overflow-y: auto; font-size: 0.875rem; }
                        .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid #e2e8f0 !important; background-color: #f8fafc; border-radius: 1rem 1rem 0 0; }
                        .ql-editor { min-height: 200px; }
                        .ql-editor.ql-blank::before { color: #94a3b8; font-style: normal; }
                    `}</style>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50/50 border-t border-[var(--color-card-border)] flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-xs text-[var(--color-text-muted)] italic">
                            {selectedMailbox && (
                                <>
                                    <User className="w-3 h-3 opacity-50" />
                                    <span className="opacity-70">Sending as {selectedMailbox.email}</span>
                                </>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className={clsx(
                                "flex items-center space-x-2 bg-[var(--color-cta-primary)] text-white px-6 py-2.5 rounded-xl font-bold shadow-sm hover:bg-[var(--color-cta-secondary)] active:scale-95 transition-all text-sm tracking-wide",
                                loading && "opacity-50 cursor-not-allowed scale-100"
                            )}
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                            <span>{loading ? 'Sending...' : t('send')}</span>
                        </button>
                    </div>
                </form>
            </div>

            {/* Custom Link Modal */}
            {linkModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[var(--color-text-primary)]/20">
                    <div className="bg-white w-full max-w-sm rounded-xl shadow-xl border border-[var(--color-card-border)] p-4 animate-in zoom-in-95 duration-150">
                        <div className="flex items-center gap-2 mb-4 text-[var(--color-text-primary)] font-bold text-sm">
                            <LinkIcon className="w-4 h-4" />
                            <span>Insert Link</span>
                        </div>
                        <input
                            type="url"
                            placeholder="https://example.com"
                            className="w-full px-3 py-2 border border-[var(--color-card-border)] rounded-lg text-sm mb-4 focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none"
                            value={linkUrl}
                            onChange={e => setLinkUrl(e.target.value)}
                            onKeyDown={e => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleLinkSubmit();
                                }
                            }}
                            autoFocus
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setLinkModalOpen(false);
                                    setLinkUrl('');
                                }}
                                className="px-3 py-1.5 text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-background)] rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleLinkSubmit}
                                className="px-3 py-1.5 text-sm font-medium bg-[var(--color-cta-primary)] text-white hover:bg-[var(--color-cta-secondary)] rounded-lg shadow-sm transition-colors"
                            >
                                Insert
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComposeModal;
