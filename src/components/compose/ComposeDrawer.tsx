import React, { useMemo, useState, useEffect } from 'react';
import { X } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import { format } from 'date-fns';
import 'react-quill-new/dist/quill.snow.css';
import SaasCalendarPicker from '../ui/SaasCalendarPicker';

interface ComposeDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

const ComposeDrawer: React.FC<ComposeDrawerProps> = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        from: 'support@unidesk.com',
        to: '',
        subject: '',
        body: '',
    });
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [scheduledAt, setScheduledAt] = useState<Date | null>(null);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                from: 'support@unidesk.com',
                to: '',
                subject: '',
                body: '',
            });
            setIsScheduleOpen(false);
            setScheduledAt(null);
        }
    }, [isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBodyChange = (value: string) => {
        setFormData(prev => ({ ...prev, body: value }));
    };

    const modules = useMemo(() => ({
        toolbar: [
            [{ 'header': [1, 2, false] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
            [{ 'align': [] }],
            ['image'],
            ['clean']
        ],
    }), []);

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike', 'blockquote',
        'list', 'bullet', 'indent',
        'align',
        'image'
    ];

    const handleSend = () => {
        console.log('Sending Email:', formData);
        alert('Email Sent!');
        onClose();
    };

    const handleSchedule = () => {
        if (!scheduledAt) return;
        console.log('Scheduling Email:', { ...formData, scheduledAt });
        alert(`Message scheduled for ${format(scheduledAt, 'PPP p')}`);
        onClose();
    };

    return (
        <div className={`fixed inset-0 z-50 flex justify-end overflow-hidden transition-all duration-500 ${isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible delay-300'}`}>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-[var(--color-text-primary)]/35 transition-opacity duration-500 ease-in-out ${isOpen ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            ></div>

            <div
                className={`w-full max-w-2xl h-full bg-white shadow-[var(--shadow-lg)] transform transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) flex flex-col relative z-10 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                style={{ transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)' }}
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-card-border)] shrink-0">
                    <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">New Message</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-background)] rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                    <div className="p-6 space-y-6">
                        <div className="space-y-1.5">
                            <label htmlFor="from" className="block text-sm font-medium text-[var(--color-text-primary)]">From</label>
                            <div className="relative">
                                <select
                                    id="from"
                                    name="from"
                                    value={formData.from}
                                    onChange={handleChange}
                                    className="block w-full px-3 py-2.5 text-base border border-[var(--color-input-border)] focus:outline-none sm:text-sm rounded-lg shadow-sm transition-all bg-white"
                                >
                                    <option value="support@unidesk.com">Support &lt;support@unidesk.com&gt;</option>
                                    <option value="sales@unidesk.com">Sales &lt;sales@unidesk.com&gt;</option>
                                </select>
                            </div>
                        </div>

                        {/* To */}
                        <div className="space-y-1.5">
                            <label htmlFor="to" className="block text-sm font-medium text-[var(--color-text-primary)]">To</label>
                            <input
                                type="email"
                                name="to"
                                id="to"
                                value={formData.to}
                                onChange={handleChange}
                                placeholder="Recipient email..."
                                className="block w-full px-3 py-2.5 border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none transition-all shadow-sm sm:text-sm"
                            />
                        </div>

                        {/* Subject */}
                        <div className="space-y-1.5">
                            <label htmlFor="subject" className="block text-sm font-medium text-[var(--color-text-primary)]">Subject</label>
                            <input
                                type="text"
                                name="subject"
                                id="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                className="block w-full px-3 py-2.5 border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none transition-all shadow-sm sm:text-sm"
                            />
                        </div>

                        {/* Body (Editor-like) */}
                        <div className="space-y-1.5 flex-1 flex flex-col min-h-0">
                            <label htmlFor="body" className="block text-sm font-medium text-[var(--color-text-primary)]">Message</label>
                            <div className="compose-quill flex-1 border border-[var(--color-input-border)] rounded-lg bg-white flex flex-col overflow-visible">
                                <ReactQuill
                                    theme="snow"
                                    value={formData.body}
                                    onChange={handleBodyChange}
                                    modules={modules}
                                    formats={formats}
                                    className="h-full flex flex-col"
                                />
                            </div>
                            <style>{`
                                .ql-container.ql-snow {
                                    border: none !important;
                                    flex: 1;
                                    overflow-y: auto;
                                    font-size: 0.875rem;
                                    font-family: inherit;
                                }
                                .ql-toolbar.ql-snow {
                                    border: none !important;
                                    border-bottom: 1px solid var(--color-card-border) !important;
                                    background-color: var(--color-background);
                                    border-top-left-radius: 0.5rem;
                                    border-top-right-radius: 0.5rem;
                                }
                                .ql-editor {
                                    min-height: 400px;
                                }
                                .ql-editor:focus-visible {
                                    outline: none;
                                }
                                .compose-quill:focus-within {
                                    border-color: var(--color-input-border);
                                }
                                /* Disable Quill's link tooltip UI entirely in compose */
                                .compose-quill .ql-tooltip {
                                    display: none !important;
                                }
                            `}</style>
                        </div>
                    </div>
                </div>

                {/* Footer Toolbar */}
                <div className="px-6 py-4 border-t border-[var(--color-card-border)] bg-[var(--color-background)]/40 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        {/* Toolbar moved to Quill */}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-background)] rounded-lg transition-colors cursor-pointer"
                        >
                            Discard
                        </button>
                        <div className="relative">
                            <button
                                onClick={() => setIsScheduleOpen(prev => !prev)}
                                className="px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] border border-[var(--color-card-border)] bg-white hover:bg-[var(--color-background)] rounded-lg transition-colors cursor-pointer"
                            >
                                Schedule
                            </button>
                            {isScheduleOpen && (
                                <div className="absolute right-0 bottom-full mb-2 w-[22rem] bg-white border border-[var(--color-card-border)] rounded-2xl shadow-lg z-20 p-3">
                                    <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-2">
                                        Schedule send for
                                    </label>
                                    <SaasCalendarPicker
                                        value={scheduledAt}
                                        onChange={setScheduledAt}
                                        includeTime
                                        minDate={new Date()}
                                    />
                                    <div className="mt-3 flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsScheduleOpen(false)}
                                            className="px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSchedule}
                                            disabled={!scheduledAt}
                                            className="px-3 py-1.5 text-xs font-medium text-white bg-[var(--color-cta-primary)] rounded-md hover:bg-[var(--color-cta-secondary)] disabled:opacity-60"
                                        >
                                            Schedule Send
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={handleSend}
                            className="px-6 py-2 text-sm font-medium text-white bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] rounded-lg shadow-sm transition-all cursor-pointer"
                        >
                            Send Message
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComposeDrawer;
