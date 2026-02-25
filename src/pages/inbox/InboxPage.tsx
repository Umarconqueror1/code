import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { useMockData } from '../../hooks/useMockData';
import { MOCK_THREADS, MOCK_MESSAGES, MOCK_MAILBOXES, MOCK_TAGS } from '../../mockData';
import StatusBadge from '../../components/ui/StatusBadge';
import ComposeDrawer from '../../components/compose/ComposeDrawer';
import SaasCalendarPicker from '../../components/ui/SaasCalendarPicker';
import {
    Inbox as InboxIcon, Send, User, ChevronDown,
    Clock, AlertCircle, Search, Tag, Hash,
    CheckCircle2, MessageSquare, Archive, Trash2,
    Star, MoreHorizontal, Filter, Users, Eye, EyeOff, Bell,
    ArrowLeft, ChevronRight, Check, Plus, X, Loader2
} from 'lucide-react';
import { clsx } from 'clsx';

/* ---- Status mapping ---- */
const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
    new: { label: 'New', variant: 'info' },
    in_progress: { label: 'In Progress', variant: 'warning' },
    waiting: { label: 'Waiting', variant: 'neutral' },
    done: { label: 'Resolved', variant: 'success' },
    todo: { label: 'To Do', variant: 'info' },
    snoozed: { label: 'Snoozed', variant: 'neutral' },
    spam: { label: 'Spam', variant: 'error' },
};

/* ---- Inbox Sidebar Items ---- */
const mainItems = [
    { id: 'my-tickets', label: 'My Tickets', icon: InboxIcon, filter: (t: typeof MOCK_THREADS[number]) => t.assignedTo === 'Noah Metz' },
    { id: 'mentioned', label: 'Mentioned', icon: MessageSquare, filter: () => false },
    { id: 'unassigned', label: 'Unassigned', icon: Users, filter: (t: typeof MOCK_THREADS[number]) => !t.assignedTo },
    { id: 'all', label: 'All Tickets', icon: Archive, filter: () => true },
    { id: 'new', label: 'New', icon: AlertCircle, filter: (t: typeof MOCK_THREADS[number]) => t.status === 'new' },
    { id: 'todo', label: 'To Do', icon: CheckCircle2, filter: (t: typeof MOCK_THREADS[number]) => t.status === 'new' || t.status === 'in_progress' },
    { id: 'waiting', label: 'Waiting', icon: Clock, filter: (t: typeof MOCK_THREADS[number]) => t.status === 'waiting' },
];

const moreItems = [
    { id: 'snoozed', label: 'Snoozed', icon: EyeOff, filter: (t: typeof MOCK_THREADS[number]) => t.status === 'snoozed' },
    { id: 'resolved', label: 'Resolved', icon: CheckCircle2, filter: (t: typeof MOCK_THREADS[number]) => t.status === 'done' },
    { id: 'spam', label: 'Spam', icon: Trash2, filter: () => false },
];

/* ---- Ticket type options (for filter) ---- */
const ticketTypes = ['All', 'Return', 'Cancellation', 'Pre-sales', 'Support', 'Billing'];

/* ================================================================ */
const InboxPage: React.FC = () => {
    const { filter, ticketId } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { isMockEnabled } = useMockData();

    const [activeFilter, setActiveFilter] = useState(filter || 'all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('All');

    // New Collapsible states
    const [expandedMore, setExpandedMore] = useState(true);
    const [expandedTags, setExpandedTags] = useState(false);
    const [isMentionedFilter, setIsMentionedFilter] = useState(false);

    // Persist sent replies during session
    const [localReplies, setLocalReplies] = useState<Record<string, any[]>>({});

    // Dropdown states
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);

    // Local overrides for thread properties
    const [threadOverrides, setThreadOverrides] = useState<Record<string, { status?: string, assignee?: string, tags?: string[], snoozeUntil?: string }>>({});

    // Compose state
    const [isComposeOpen, setIsComposeOpen] = useState(false);

    // Reply state
    const [replyText, setReplyText] = useState('');
    const [isReplying, setIsReplying] = useState(false);
    const [replyError, setReplyError] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Ticket loading state
    const [isTicketLoading, setIsTicketLoading] = useState(false);
    const [showCustomSnoozeDatePicker, setShowCustomSnoozeDatePicker] = useState(false);
    const [customSnoozeDate, setCustomSnoozeDate] = useState<Date | null>(null);

    // Notifications state
    const [unreadCount, setUnreadCount] = useState(3);

    // Notes & Activity state
    const [activeTab, setActiveTab] = useState<'notes' | 'activity'>('notes');
    const [internalNotes, setInternalNotes] = useState<{ id: string, text: string, time: string }[]>([]);
    const [isAddingNote, setIsAddingNote] = useState(false);
    const [newNote, setNewNote] = useState('');
    const [noteError, setNoteError] = useState('');
    const [activityLog, setActivityLog] = useState<{ id: string, text: string, time: string }[]>([
        { id: 'act-1', text: 'Ticket automatically assigned to you', time: '1h ago' },
        { id: 'act-2', text: 'Status changed to New', time: '1h ago' }
    ]);

    // Local messages state to allow appending new replies
    const [localMessages, setLocalMessages] = useState<typeof MOCK_MESSAGES>([]);

    /* Base list with overrides applied */
    const overriddenMocks = useMemo(() => {
        if (!isMockEnabled) return [];
        return MOCK_THREADS.map(t => {
            const override = threadOverrides[t.id];
            if (!override) return t;
            return {
                ...t,
                status: override.status || t.status,
                assignedTo: override.assignee !== undefined ? override.assignee : t.assignedTo,
                tags: override.tags || t.tags,
                snoozeUntil: override.snoozeUntil
            };
        });
    }, [isMockEnabled, threadOverrides]);

    /* Filtered threads */
    const threads = useMemo(() => {
        if (!isMockEnabled) return [];

        const filterDef = [...mainItems, ...moreItems].find(i => i.id === activeFilter);
        let list = filterDef ? overriddenMocks.filter(filterDef.filter) : [...overriddenMocks];
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            list = list.filter(t => t.subject.toLowerCase().includes(term) || t.from.toLowerCase().includes(term));
        }
        if (selectedType !== 'All') {
            // Treat selectedType as a Tag filter for now
            list = list.filter(t => t.tags.includes(selectedType));
        }
        if (isMentionedFilter) {
            // In a real app, this would check mentioned users. Here we just mock it randomly or use a flag.
            // For mock purposes, maybe we just filter to none if false, or show some subset. 
            // Actually, since requested to show "tickets where current user is mentioned", we can mock it
            // by filtering tickets with odd IDs for now, or just filtering out ones not assigned to them if we lack specific "mentioned" data.
            // A better mock: let's say they are mentioned in tickets containing the word "urgent" or specific tags.
            // Or simpler: filter a fixed mock thread 't1'.
            list = list.filter(t => t.id === 't1' || t.id === 't4');
        }
        return list;
    }, [isMockEnabled, activeFilter, searchTerm, selectedType, isMentionedFilter, overriddenMocks]);

    const openThread = ticketId ? MOCK_THREADS.find(t => t.id === `t${ticketId}` || t.id === ticketId) : null;

    useEffect(() => {
        if (ticketId) {
            setIsTicketLoading(true);
            const timer = setTimeout(() => setIsTicketLoading(false), 200);
            return () => clearTimeout(timer);
        } else {
            setIsTicketLoading(false);
        }
    }, [ticketId]);

    // Sync local messages when thread changes
    useEffect(() => {
        if (openThread) {
            const baseMsgs = MOCK_MESSAGES.filter(m => m.threadId === openThread.id);
            const sessionReplies = localReplies[openThread.id] || [];
            setLocalMessages([...baseMsgs, ...sessionReplies]);
        } else {
            setLocalMessages([]);
        }
    }, [openThread?.id, localReplies[openThread?.id || '']]);

    // Scroll to bottom when messages change
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [localMessages]);

    const handleReply = async () => {
        if (!replyText.trim()) {
            setReplyError('Message cannot be empty');
            return;
        }
        if (!openThread) return;

        setReplyError('');
        setIsReplying(true);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        const newMsg = {
            id: `msg-${Date.now()}`,
            threadId: openThread.id,
            fromEmail: 'support@sermuno.io',
            toEmail: [openThread.from],
            subject: openThread.subject,
            bodyText: replyText,
            bodyHtml: '',
            createdAt: new Date().toISOString(),
            direction: 'OUTBOUND' as const,
            attachments: []
        };

        setLocalReplies(prev => ({
            ...prev,
            [openThread.id]: [...(prev[openThread.id] || []), newMsg]
        }));

        // Auto-change status from New to In Progress on first reply
        if (actualOpenThread?.status === 'new') {
            handleOverride(openThread.id, { status: 'in_progress' });
        }

        setReplyText('');
        setIsReplying(false);

        // Map reply action to activity
        setActivityLog(prev => [{
            id: `act-${Date.now()}`,
            text: `Reply sent to ${openThread.from}`,
            time: 'Just now'
        }, ...prev]);
    };

    // Derived open thread with overrides
    const actualOpenThread = useMemo(() => {
        if (!openThread) return null;
        const override = threadOverrides[openThread.id];
        if (!override) return openThread;
        return {
            ...openThread,
            status: override.status || openThread.status,
            assignedTo: override.assignee !== undefined ? override.assignee : openThread.assignedTo,
            tags: override.tags || openThread.tags,
            snoozeUntil: override.snoozeUntil
        };
    }, [openThread, threadOverrides]);

    const handleOverride = (threadId: string, updates: { status?: string, assignee?: string, tags?: string[], snoozeUntil?: string }) => {
        setThreadOverrides(prev => ({
            ...prev,
            [threadId]: {
                ...(prev[threadId] || {}),
                ...updates
            }
        }));
        setOpenDropdown(null);

        // Map overrides to activity
        if (updates.status) {
            const statusVal = updates.status;
            setActivityLog(prev => [{ id: `act-${Date.now()}-status`, text: `Status changed to ${statusVal.replace('_', ' ')}`, time: 'Just now' }, ...prev]);
        }
        if (updates.assignee !== undefined) {
            setActivityLog(prev => [{ id: `act-${Date.now()}-Assignee`, text: `Assignee set to ${updates.assignee || 'Unassigned'}`, time: 'Just now' }, ...prev]);
        }
        if (updates.tags) {
            setActivityLog(prev => [{ id: `act-${Date.now()}-tags`, text: `Tags updated`, time: 'Just now' }, ...prev]);
        }
        if (updates.snoozeUntil) {
            setActivityLog(prev => [{ id: `act-${Date.now()}-snooze`, text: `Snoozed until ${updates.snoozeUntil}`, time: 'Just now' }, ...prev]);
        }
    };

    const handleAddTag = (tag: string) => {
        if (!actualOpenThread) return;
        const currentTags = actualOpenThread.tags;
        if (!currentTags.includes(tag)) {
            handleOverride(actualOpenThread.id, { tags: [...currentTags, tag] });
        }
    };

    const handleRemoveTag = (tag: string) => {
        if (!actualOpenThread) return;
        const currentTags = actualOpenThread.tags;
        handleOverride(actualOpenThread.id, { tags: currentTags.filter(t => t !== tag) });
    };

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (openDropdown && !(e.target as Element).closest('.dropdown-container')) {
                setOpenDropdown(null);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpenDropdown(null);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [openDropdown]);

    useEffect(() => {
        if (openDropdown !== 'snooze') {
            setShowCustomSnoozeDatePicker(false);
        }
    }, [openDropdown]);

    useEffect(() => {
        if (searchParams.get('compose') === '1') {
            setIsComposeOpen(true);
        }
    }, [searchParams]);

    const handleCloseCompose = () => {
        setIsComposeOpen(false);
        if (searchParams.has('compose')) {
            const next = new URLSearchParams(searchParams);
            next.delete('compose');
            setSearchParams(next, { replace: true });
        }
    };

    const owners = ['Noah Metz', 'Sarah Chen', 'James Wilson'];

    const handleNavFilter = (id: string) => {
        setActiveFilter(id);
        setSearchTerm('');
        navigate('/inbox');
    };

    return (
        <div className="flex h-full overflow-hidden bg-white rounded-xl shadow-sm border border-[var(--color-card-border)]">
            {/* ── Inbox Sidebar ── */}


            <div className="w-52 border-r border-[var(--color-card-border)] flex flex-col bg-[var(--color-background)]/30 shrink-0">
                <div className="px-3 pt-4 pb-2">
                    <h2 className="text-sm font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>Inbox</h2>
                </div>

                <nav className="flex-1 overflow-y-auto no-scrollbar px-2 space-y-0.5">
                    {/* Main */}
                    <div className="space-y-0.5">
                        {mainItems.slice(0, 3).map(item => {
                            const count = overriddenMocks.filter(item.filter).length;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleNavFilter(item.id)}
                                    className={clsx(
                                        'w-full flex items-center justify-between px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors',
                                        activeFilter === item.id
                                            ? 'bg-white text-[var(--color-primary)] shadow-sm'
                                            : 'text-[var(--color-text-muted)] hover:bg-white/60 hover:text-[var(--color-text-primary)]'
                                    )}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </div>
                                    {count > 0 && <span className="text-[10px] opacity-50">{count}</span>}
                                </button>
                            );
                        })}
                        <div className="h-px bg-[var(--color-card-border)]/50 mx-3 my-2" />

                        {mainItems.slice(3).map(item => {
                            const count = overriddenMocks.filter(item.filter).length;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleNavFilter(item.id)}
                                    className={clsx(
                                        'w-full flex items-center justify-between px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors',
                                        activeFilter === item.id
                                            ? 'bg-white text-[var(--color-primary)] shadow-sm'
                                            : 'text-[var(--color-text-muted)] hover:bg-white/60 hover:text-[var(--color-text-primary)]'
                                    )}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </div>
                                    {count > 0 && <span className="text-[10px] opacity-50">{count}</span>}
                                </button>
                            );
                        })}
                    </div>

                    {/* More */}
                    <div className="pt-3">
                        <button
                            className="w-full flex items-center justify-between px-3 mb-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]/50 hover:text-[var(--color-text-primary)] transition-colors"
                            onClick={() => setExpandedMore(!expandedMore)}
                        >
                            More
                            <ChevronDown className={clsx("w-3 h-3 transition-transform", expandedMore ? "" : "-rotate-90")} />
                        </button>
                        {expandedMore && moreItems.map(item => {
                            const count = overriddenMocks.filter(item.filter).length;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleNavFilter(item.id)}
                                    className={clsx(
                                        'w-full flex items-center justify-between px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors',
                                        activeFilter === item.id
                                            ? 'bg-white text-[var(--color-primary)] shadow-sm'
                                            : 'text-[var(--color-text-muted)] hover:bg-white/60 hover:text-[var(--color-text-primary)]'
                                    )}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </div>
                                    {count > 0 && <span className="text-[10px] opacity-50">{count}</span>}
                                </button>
                            );
                        })}
                    </div>

                    {/* Tags */}
                    <div className="pt-3 pb-3">
                        <button
                            className="w-full flex items-center justify-between px-3 mb-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]/50 hover:text-[var(--color-text-primary)] transition-colors"
                            onClick={() => setExpandedTags(!expandedTags)}
                        >
                            Tags
                            <ChevronDown className={clsx("w-3 h-3 transition-transform", expandedTags ? "" : "-rotate-90")} />
                        </button>
                        {expandedTags && MOCK_TAGS.map(tag => (
                            <button
                                key={tag.id}
                                onClick={() => setSelectedType(tag.name)} // Just demo interaction
                                className="w-full flex items-center gap-2.5 px-3 py-1.5 text-[13px] text-[var(--color-text-muted)] hover:bg-white/60 rounded-lg transition-colors"
                            >
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: tag.color }} />
                                <span className="truncate">{tag.name}</span>
                            </button>
                        ))}
                    </div>
                </nav>
            </div>

            {/* ── Main Content ── */}
            {isTicketLoading ? (
                <div className="flex-1 flex overflow-hidden bg-white">
                    {/* Main Chat Column Skeleton */}
                    <div className="flex-1 flex flex-col min-w-0 border-r border-[var(--color-card-border)]">
                        {/* Meta bar skeleton */}
                        <div className="px-5 py-3 border-b border-[var(--color-card-border)] flex items-center shrink-0 min-h-[64px]">
                            <div className="w-4 h-4 bg-[var(--color-card-border)] rounded mr-3 animate-pulse"></div>
                            <div className="h-5 w-48 bg-[var(--color-card-border)] rounded animate-pulse"></div>
                        </div>
                        {/* Messages skeleton */}
                        <div className="flex-1 p-6 space-y-6">
                            {[1, 2].map(i => (
                                <div key={i} className="flex flex-col max-w-[85%] mr-auto items-start">
                                    <div className="flex items-center gap-2 mb-1.5 px-1">
                                        <div className="w-6 h-6 rounded-full bg-[var(--color-card-border)] animate-pulse shrink-0"></div>
                                        <div className="h-3 w-20 bg-[var(--color-card-border)] rounded animate-pulse"></div>
                                    </div>
                                    <div className="w-64 h-20 rounded-2xl bg-[var(--color-background)] rounded-tl-sm animate-pulse"></div>
                                </div>
                            ))}
                        </div>
                        {/* Reply bar skeleton */}
                        <div className="p-4 border-t border-[var(--color-card-border)] shrink-0 flex items-center">
                            <div className="w-full h-10 bg-[var(--color-background)] rounded-lg animate-pulse"></div>
                        </div>
                    </div>
                    {/* Right Side Skeleton */}
                    <div className="w-72 bg-[var(--color-background)]/20 shrink-0 hidden lg:block p-5 space-y-6">
                        <div className="w-full h-32 bg-white border border-[var(--color-card-border)] rounded-xl animate-pulse shadow-sm"></div>
                        <div className="w-full h-64 bg-white border border-[var(--color-card-border)] rounded-xl animate-pulse shadow-sm"></div>
                    </div>
                </div>
            ) : actualOpenThread ? (
                /* Ticket Detail View */
                <div className="flex-1 flex overflow-hidden">
                    {/* Main Chat Column */}
                    <div className="flex-1 flex flex-col min-w-0 border-r border-[var(--color-card-border)] bg-white">
                        {/* Meta bar */}
                        <div className="px-5 py-3 border-b border-[var(--color-card-border)] flex flex-wrap gap-y-2 items-center justify-between shrink-0 bg-white min-h-[64px]">
                            <div className="flex items-center gap-3 min-w-0">
                                <button
                                    onClick={() => navigate('/inbox')}
                                    className="p-1.5 -ml-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)] transition-colors"
                                    title="Back to Inbox"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                                <h2 className="text-base font-bold text-[var(--color-text-primary)] truncate max-w-[200px] sm:max-w-md">{actualOpenThread.subject}</h2>
                                <StatusBadge label={statusMap[actualOpenThread.status]?.label || actualOpenThread.status} variant={statusMap[actualOpenThread.status]?.variant || 'neutral'} />
                                {actualOpenThread.snoozeUntil && (
                                    <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-text-muted)] bg-[var(--color-background)] px-2 py-0.5 rounded-full border border-[var(--color-card-border)]">
                                        <Clock className="w-3 h-3" />
                                        {actualOpenThread.snoozeUntil}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <div className="relative dropdown-container">
                                    <button
                                        onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-[var(--color-card-border)] rounded-lg hover:bg-[var(--color-background)] transition-colors text-[var(--color-text-primary)] shadow-sm bg-white"
                                    >
                                        <Check className="w-3.5 h-3.5" />
                                        Mark as...
                                        <ChevronDown className={clsx("w-3 h-3 ml-1 opacity-50 transition-transform", openDropdown === 'status' && "rotate-180")} />
                                    </button>

                                    {openDropdown === 'status' && (
                                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 origin-top-right animate-in fade-in slide-in-from-top-2 duration-150">
                                            {['new', 'in_progress', 'waiting', 'done', 'archived'].map(status => (
                                                <button
                                                    key={status}
                                                    onClick={() => handleOverride(actualOpenThread.id, { status })}
                                                    className="w-full text-left px-3 py-2 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center justify-between"
                                                >
                                                    <span className="capitalize">{status.replace('_', ' ')}</span>
                                                    {actualOpenThread.status === status && <Check className="w-3 h-3 text-[var(--color-primary)]" />}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="relative dropdown-container">
                                    <button
                                        onClick={() => setOpenDropdown(openDropdown === 'snooze' ? null : 'snooze')}
                                        className="flex items-center justify-center p-1.5 border border-[var(--color-card-border)] rounded-lg hover:bg-[var(--color-background)] transition-colors text-[var(--color-text-muted)] shadow-sm bg-white"
                                        title="Snooze"
                                    >
                                        <Clock className="w-4 h-4" />
                                    </button>

                                    {openDropdown === 'snooze' && (
                                        <div
                                            className={clsx(
                                                "absolute right-0 top-full mt-1 bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 origin-top-right animate-in fade-in slide-in-from-top-2 duration-150",
                                                showCustomSnoozeDatePicker ? "w-[19.5rem]" : "w-56"
                                            )}
                                        >
                                            {[
                                                { label: 'Later today', value: 'later today' },
                                                { label: 'Tomorrow', value: 'tomorrow' },
                                                { label: 'Next week', value: 'next week' },
                                                { label: 'Pick date...', value: 'custom date' },
                                            ].map(preset => (
                                                <button
                                                    key={preset.value}
                                                    onClick={() => {
                                                        if (preset.value === 'custom date') {
                                                            setShowCustomSnoozeDatePicker(true);
                                                            return;
                                                        }
                                                        setShowCustomSnoozeDatePicker(false);
                                                        handleOverride(actualOpenThread.id, { status: 'snoozed', snoozeUntil: preset.label });
                                                    }}
                                                    className="w-full text-left px-3 py-2 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center justify-between text-[var(--color-text-primary)]"
                                                >
                                                    {preset.label}
                                                </button>
                                            ))}
                                            {showCustomSnoozeDatePicker && (
                                                <div className="px-2 pb-2 pt-1">
                                                    <div className="rounded-xl border border-[var(--color-card-border)] bg-[var(--color-background)]/60 p-2">
                                                        <SaasCalendarPicker
                                                            value={customSnoozeDate}
                                                            onChange={setCustomSnoozeDate}
                                                            minDate={new Date()}
                                                        />
                                                    </div>
                                                    <div className="mt-2 flex items-center justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowCustomSnoozeDatePicker(false)}
                                                            className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-[var(--color-card-border)] text-[var(--color-text-primary)] hover:bg-white"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={!customSnoozeDate}
                                                            onClick={() => {
                                                                if (!customSnoozeDate) return;
                                                                const dateLabel = format(customSnoozeDate, 'MMM d, yyyy');
                                                                handleOverride(actualOpenThread.id, { status: 'snoozed', snoozeUntil: dateLabel });
                                                                setCustomSnoozeDate(null);
                                                                setShowCustomSnoozeDatePicker(false);
                                                            }}
                                                            className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--color-cta-primary)] text-white hover:bg-[var(--color-cta-secondary)] disabled:opacity-60"
                                                        >
                                                            Apply
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="h-px bg-[var(--color-card-border)] my-1"></div>
                                            <button
                                                onClick={() => handleOverride(actualOpenThread.id, { status: 'new', snoozeUntil: undefined })}
                                                className="w-full text-left px-3 py-2 text-[13px] hover:bg-orange-50 text-orange-600 transition-colors flex items-center justify-between"
                                            >
                                                Remove snooze
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="relative dropdown-container">
                                    <button
                                        onClick={() => setOpenDropdown(openDropdown === 'more' ? null : 'more')}
                                        className={clsx(
                                            "p-1.5 border border-[var(--color-card-border)] rounded-lg hover:bg-[var(--color-background)] transition-colors text-[var(--color-text-muted)] shadow-sm bg-white",
                                            openDropdown === 'more' && "bg-[var(--color-background)] text-[var(--color-text-primary)]"
                                        )}
                                    >
                                        <MoreHorizontal className="w-4 h-4" />
                                    </button>
                                    {openDropdown === 'more' && (
                                        <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 origin-top-right animate-in fade-in slide-in-from-top-2 duration-150">
                                            <button
                                                onClick={() => {
                                                    alert('Merge tickets (mock)');
                                                    setOpenDropdown(null);
                                                }}
                                                className="w-full text-left px-3 py-2 text-[13px] hover:bg-[var(--color-background)] transition-colors font-medium text-[var(--color-text-primary)]"
                                            >
                                                Merge
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setOpenDropdown(null);
                                                    if (window.confirm('Are you sure you want to delete this ticket?')) {
                                                        alert('Ticket deleted (mock)');
                                                        navigate('/inbox');
                                                    }
                                                }}
                                                className="w-full text-left px-3 py-2 text-[13px] hover:bg-red-50 text-red-600 transition-colors font-medium"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
                            {localMessages.map(msg => {
                                const isOutbound = msg.direction === 'OUTBOUND';
                                return (
                                    <div key={msg.id} className={clsx('flex flex-col max-w-[85%]', isOutbound ? 'ml-auto items-end' : 'mr-auto items-start')}>
                                        <div className={clsx('flex items-center gap-2 mb-1.5 px-1', isOutbound ? 'flex-row-reverse' : '')}>
                                            <div className="w-6 h-6 rounded-full bg-[var(--color-background)] flex items-center justify-center border border-[var(--color-card-border)] shrink-0">
                                                <User className="w-3 h-3 text-[var(--color-primary)]" />
                                            </div>
                                            <span className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                                                {isOutbound ? 'Me' : msg.fromEmail.split('@')[0]}
                                            </span>
                                            <span className="text-[11px] text-[var(--color-text-muted)]">
                                                {new Date(msg.createdAt).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className={clsx(
                                            'rounded-2xl p-4 text-[13px] leading-relaxed shadow-sm',
                                            isOutbound
                                                ? 'bg-blue-50 border border-blue-100 text-blue-900 rounded-tr-sm'
                                                : 'bg-white border border-[var(--color-card-border)] text-[var(--color-text-primary)] rounded-tl-sm'
                                        )}>
                                            <div className="prose prose-sm max-w-none break-words" dangerouslySetInnerHTML={{ __html: msg.bodyHtml || msg.bodyText.replace(/\n/g, '<br/>') }} />
                                        </div>
                                    </div>
                                )
                            })}
                            {localMessages.length === 0 && (
                                <div className="text-center text-[var(--color-text-muted)] py-8">
                                    <p className="text-sm">No messages loaded for this thread preview.</p>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Reply bar */}
                        <div className="p-4 border-t border-[var(--color-card-border)] bg-gray-50/50 shrink-0">
                            {replyError && <div className="text-red-500 text-[11px] mb-2 font-medium px-2">{replyError}</div>}
                            <div className="flex items-center gap-3">
                                <div className="hidden sm:flex w-8 h-8 rounded-full bg-white border border-[var(--color-card-border)] items-center justify-center text-[10px] font-bold text-[var(--color-primary)] shadow-sm shrink-0">
                                    Me
                                </div>
                                <div className="flex-1 flex items-center bg-white border border-[var(--color-card-border)] rounded-xl pl-4 pr-1.5 py-1.5 focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20 focus-within:border-[var(--color-primary)] transition-all shadow-sm">
                                    <input
                                        type="text"
                                        value={replyText}
                                        onChange={e => {
                                            setReplyText(e.target.value);
                                            if (e.target.value.trim()) setReplyError('');
                                        }}
                                        placeholder="Type your reply..."
                                        className="flex-1 h-9 text-sm bg-transparent border-none outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)]/50"
                                        onKeyDown={e => {
                                            if (e.key === 'Enter' && !isReplying) {
                                                handleReply();
                                            }
                                        }}
                                    />
                                    <button
                                        onClick={handleReply}
                                        disabled={!replyText.trim() || !actualOpenThread || isReplying}
                                        className="h-9 w-9 shrink-0 bg-[var(--color-cta-primary)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-cta-secondary)] transition-transform active:scale-95 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ml-2"
                                        title="Send Reply"
                                    >
                                        {isReplying ? (
                                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                                        ) : (
                                            <Send className="w-4 h-4 ml-0.5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Ticket Details Box */}
                    <div className="w-72 bg-[var(--color-background)]/20 shrink-0 overflow-y-auto hidden lg:block">
                        <div className="p-5 flex flex-col gap-6">

                            {/* Customer Section */}
                            <div className="bg-white border text-[13px] border-[var(--color-card-border)] rounded-xl p-4 shadow-sm">
                                <div className="flex items-center justify-between mb-3 text-[var(--color-text-muted)]">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-primary)]">Customer</h3>
                                </div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-[var(--color-background)] border border-[var(--color-card-border)] flex items-center justify-center text-sm font-bold text-[var(--color-primary)]">
                                        {actualOpenThread.from.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-semibold text-[var(--color-text-primary)] truncate">{actualOpenThread.from.split('@')[0]}</div>
                                        <div className="text-[11px] text-[var(--color-text-muted)] truncate">{actualOpenThread.from}</div>
                                    </div>
                                </div>
                                <div className="pt-3 border-t border-[var(--color-card-border)]/50 space-y-2">
                                    <div className="flex justify-between text-[12px]">
                                        <span className="text-[var(--color-text-muted)]">Timezone</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">PST (Local)</span>
                                    </div>
                                    <div className="flex justify-between text-[12px]">
                                        <span className="text-[var(--color-text-muted)]">Joined</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">Jan 2025</span>
                                    </div>
                                    <div className="flex justify-between text-[12px]">
                                        <span className="text-[var(--color-text-muted)]">Total Tickets</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">3</span>
                                    </div>
                                </div>
                            </div>

                            <hr className="border-[var(--color-card-border)]" />

                            {/* Ticket Info Section */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] px-1">Ticket Details</h3>

                                <div className="space-y-3 px-1">
                                    <div className="relative dropdown-container">
                                        <label className="text-[11px] font-medium text-[var(--color-text-muted)] block mb-1">Assignee</label>
                                        <div
                                            onClick={() => setOpenDropdown(openDropdown === 'assignee' ? null : 'assignee')}
                                            className="flex items-center justify-between p-2 bg-white border border-[var(--color-card-border)] rounded-lg cursor-pointer hover:bg-[var(--color-background)] transition-colors shadow-sm"
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className="w-5 h-5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center text-[10px] font-bold">
                                                    {actualOpenThread.assignedTo ? actualOpenThread.assignedTo.charAt(0) : '?'}
                                                </div>
                                                <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
                                                    {actualOpenThread.assignedTo || 'Unassigned'}
                                                </span>
                                            </div>
                                            <ChevronDown className={clsx("w-3.5 h-3.5 text-[var(--color-text-muted)] transition-transform", openDropdown === 'assignee' && "rotate-180")} />
                                        </div>

                                        {openDropdown === 'assignee' && (
                                            <div className="absolute left-0 top-full mt-1 w-full bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                                                <button
                                                    onClick={() => handleOverride(actualOpenThread.id, { assignee: '' })}
                                                    className="w-full text-left px-3 py-2 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center gap-2"
                                                >
                                                    <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">?</div>
                                                    <span className="text-slate-500 italic">Unassigned</span>
                                                </button>
                                                {owners.map(owner => (
                                                    <button
                                                        key={owner}
                                                        onClick={() => handleOverride(actualOpenThread.id, { assignee: owner })}
                                                        className="w-full text-left px-3 py-2 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center gap-2"
                                                    >
                                                        <div className="w-5 h-5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center text-[10px] font-bold">
                                                            {owner.charAt(0)}
                                                        </div>
                                                        <span className={clsx(actualOpenThread.assignedTo === owner ? 'font-semibold' : '')}>{owner}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="relative dropdown-container">
                                        <label className="text-[11px] font-medium text-[var(--color-text-muted)] block mb-1">Tags</label>
                                        <div className="flex flex-wrap gap-1.5 p-2 bg-white border border-[var(--color-card-border)] rounded-lg min-h-[40px] items-center shadow-sm">
                                            {actualOpenThread.tags.map(tag => (
                                                <span key={tag} className="px-2 py-0.5 bg-[var(--color-background)] text-[var(--color-text-primary)] rounded-md text-[11px] border border-[var(--color-card-border)] font-medium flex items-center gap-1.5 group">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                                    {tag}
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleRemoveTag(tag); }}
                                                        className="opacity-50 hover:opacity-100 hover:text-red-500 focus:outline-none"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}
                                            <button
                                                onClick={() => setOpenDropdown(openDropdown === 'tags' ? null : 'tags')}
                                                className="px-2 py-0.5 text-[11px] text-[var(--color-text-muted)] hover:text-[var(--color-primary)] border border-transparent hover:border-[var(--color-card-border)] rounded-md transition-colors border-dashed"
                                            >
                                                + Add Tag
                                            </button>
                                        </div>

                                        {openDropdown === 'tags' && (
                                            <div className="absolute left-0 top-full mt-1 w-full bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                                                {['bug', 'mobile', 'billing', 'urgent', 'feature-request'].map(tag => (
                                                    <button
                                                        key={tag}
                                                        onClick={() => handleAddTag(tag)}
                                                        disabled={actualOpenThread.tags.includes(tag)}
                                                        className="w-full text-left px-3 py-1.5 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Hash className="w-3 h-3 text-[var(--color-text-muted)]" />
                                                            {tag}
                                                        </div>
                                                        {actualOpenThread.tags.includes(tag) && <Check className="w-3 h-3 text-[var(--color-primary)]" />}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="text-[11px] text-[var(--color-text-muted)] pt-2 space-y-1">
                                        <div className="flex justify-between">
                                            <span>Created</span>
                                            <span className="text-[var(--color-text-primary)]">Feb 21, 2026</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Channel</span>
                                            <span className="text-[var(--color-text-primary)] capitalize">Email</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <hr className="border-[var(--color-card-border)]" />

                            {/* Notes & Activity */}
                            <div className="px-1 flex-1 min-h-0 flex flex-col">
                                <div className="flex border-b border-[var(--color-card-border)] mb-4 shrink-0">
                                    <button
                                        onClick={() => setActiveTab('notes')}
                                        className={clsx(
                                            "flex-1 pb-2 text-[12px] font-semibold border-b-2 transition-colors",
                                            activeTab === 'notes'
                                                ? "text-[var(--color-text-primary)] border-[var(--color-primary)]"
                                                : "text-[var(--color-text-muted)] border-transparent hover:text-[var(--color-text-primary)]"
                                        )}
                                    >
                                        Notes
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('activity')}
                                        className={clsx(
                                            "flex-1 pb-2 text-[12px] font-medium border-b-2 transition-colors",
                                            activeTab === 'activity'
                                                ? "text-[var(--color-text-primary)] border-[var(--color-primary)]"
                                                : "text-[var(--color-text-muted)] border-transparent hover:text-[var(--color-text-primary)]"
                                        )}
                                    >
                                        Activity
                                    </button>
                                </div>

                                <div className="space-y-3 overflow-y-auto pr-1 pb-4 flex-1">
                                    {activeTab === 'notes' && (
                                        <>
                                            {internalNotes.length === 0 && !isAddingNote ? (
                                                <div className="text-[12px] p-3 bg-white border border-[var(--color-card-border)] rounded-lg text-[var(--color-text-muted)] italic text-center">
                                                    No internal notes yet.
                                                </div>
                                            ) : (
                                                internalNotes.map(note => (
                                                    <div key={note.id} className="text-[12px] p-3 bg-[#fffbec] border border-[#fef0c7] rounded-lg text-[var(--color-text-primary)] relative group">
                                                        <p className="mb-1.5 whitespace-pre-wrap leading-relaxed">{note.text}</p>
                                                        <div className="flex justify-between items-center text-[10px] text-[var(--color-text-muted)]">
                                                            <span>By Me • {note.time}</span>
                                                            <button
                                                                onClick={() => setInternalNotes(prev => prev.filter(n => n.id !== note.id))}
                                                                className="opacity-0 group-hover:opacity-100 hover:text-red-600 transition-opacity"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}

                                            {!isAddingNote ? (
                                                <button
                                                    onClick={() => setIsAddingNote(true)}
                                                    className="w-full py-2 text-[12px] font-medium border border-[var(--color-card-border)] border-dashed rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white transition-colors"
                                                >
                                                    + Add Note
                                                </button>
                                            ) : (
                                                <div className="p-3 bg-white border border-[var(--color-card-border)] rounded-lg shadow-sm">
                                                    <textarea
                                                        value={newNote}
                                                        onChange={e => {
                                                            setNewNote(e.target.value);
                                                            if (e.target.value.trim()) setNoteError('');
                                                        }}
                                                        placeholder="Type your internal note here..."
                                                        className="w-full h-20 text-[12px] p-2 border border-[var(--color-card-border)] rounded-md focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none resize-none mb-2"
                                                        autoFocus
                                                    />
                                                    {noteError && <div className="text-red-500 text-[10px] mb-2">{noteError}</div>}
                                                    <div className="flex items-center gap-2 justify-end">
                                                        <button
                                                            onClick={() => {
                                                                setIsAddingNote(false);
                                                                setNewNote('');
                                                                setNoteError('');
                                                            }}
                                                            className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                if (!newNote.trim()) {
                                                                    setNoteError('Note cannot be empty');
                                                                    return;
                                                                }
                                                                setInternalNotes(prev => [...prev, { id: `note-${Date.now()}`, text: newNote, time: 'Just now' }]);
                                                                setIsAddingNote(false);
                                                                setNewNote('');
                                                            }}
                                                            className="px-3 py-1.5 text-[11px] font-bold text-white bg-[var(--color-cta-primary)] rounded-md hover:bg-[var(--color-cta-secondary)] transition-colors shadow-sm"
                                                        >
                                                            Save
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}

                                    {activeTab === 'activity' && (
                                        <div className="relative border-l-2 border-[var(--color-card-border)] ml-3 space-y-4 pb-2">
                                            {activityLog.map(act => (
                                                <div key={act.id} className="relative pl-4">
                                                    <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-[var(--color-card-border)] border-2 border-white ring-2 ring-[var(--color-background)]" />
                                                    <p className="text-[12px] font-medium text-[var(--color-text-primary)] leading-tight">{act.text}</p>
                                                    <span className="text-[10px] text-[var(--color-text-muted)] block mt-0.5">{act.time}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            ) : ticketId ? (
                <div className="flex-1 flex flex-col items-center justify-center bg-[var(--color-background)]/20">
                    <AlertCircle className="w-12 h-12 text-[var(--color-text-muted)] opacity-30 mb-4 mx-auto" />
                    <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1 text-center">Ticket not found</h3>
                    <p className="text-sm text-[var(--color-text-muted)] mb-6 text-center">The ticket you're looking for doesn't exist or has been deleted.</p>
                    <button
                        onClick={() => navigate('/inbox')}
                        className="px-4 py-2 bg-white border border-[var(--color-card-border)] rounded-lg text-[13px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-background)] transition-colors shadow-sm"
                    >
                        Return to Inbox
                    </button>
                </div>
            ) : (
                /* Ticket List (Table Style) */
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Filter bar */}
                    <div className="px-4 py-2 border-b border-[var(--color-card-border)] flex items-center justify-between shrink-0 bg-white">
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-card-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:outline-none w-48"
                                />
                            </div>

                            <div className="relative dropdown-container">
                                <button
                                    onClick={() => setOpenDropdown(openDropdown === 'filterTags' ? null : 'filterTags')}
                                    className={clsx(
                                        "appearance-none pl-8 pr-8 py-1.5 text-[12px] font-medium border border-[var(--color-card-border)] rounded-lg bg-white shadow-sm cursor-pointer transition-colors w-full text-left flex items-center h-[34px]",
                                        openDropdown === 'filterTags'
                                            ? "bg-[var(--color-background)] text-[var(--color-text-primary)]"
                                            : "hover:bg-[var(--color-background)] text-[var(--color-text-primary)]"
                                    )}
                                >
                                    <Tag className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] pointer-events-none" />
                                    <span className="truncate">{selectedType === 'All' ? 'All Tags' : selectedType}</span>
                                    <ChevronDown className={clsx("w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition-transform pointer-events-none", openDropdown === 'filterTags' && "rotate-180")} />
                                </button>

                                {openDropdown === 'filterTags' && (
                                    <div className="absolute left-0 top-full mt-1 w-48 bg-white border border-[var(--color-card-border)] rounded-xl shadow-lg z-50 py-1 origin-top-left animate-in fade-in slide-in-from-top-2 duration-150">
                                        <button
                                            onClick={() => {
                                                setSelectedType('All');
                                                setOpenDropdown(null);
                                            }}
                                            className="w-full text-left px-3 py-2 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center justify-between font-medium text-[var(--color-text-primary)]"
                                        >
                                            All Tags
                                            {selectedType === 'All' && <Check className="w-3.5 h-3.5 text-[var(--color-primary)]" />}
                                        </button>
                                        <div className="h-px bg-[var(--color-card-border)]/50 mx-2 my-1" />
                                        {MOCK_TAGS.map(t => (
                                            <button
                                                key={t.id}
                                                onClick={() => {
                                                    setSelectedType(t.name);
                                                    setOpenDropdown(null);
                                                }}
                                                className="w-full text-left px-3 py-1.5 text-[13px] hover:bg-[var(--color-background)] transition-colors flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.color }}></span>
                                                    <span className="text-[var(--color-text-primary)] truncate">{t.name}</span>
                                                </div>
                                                {selectedType === t.name && <Check className="w-3.5 h-3.5 text-[var(--color-primary)]" />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => setIsMentionedFilter(!isMentionedFilter)}
                                className={clsx(
                                    "flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border rounded-lg shadow-sm transition-colors",
                                    isMentionedFilter
                                        ? "bg-[var(--color-primary)]/10 border-[var(--color-primary)]/30 text-[var(--color-primary)]"
                                        : "bg-white border-[var(--color-card-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-background)]"
                                )}
                            >
                                <MessageSquare className="w-3.5 h-3.5" />
                                Mentioned
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsComposeOpen(true)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-cta-primary)] text-white text-[13px] font-medium rounded-lg hover:bg-[var(--color-cta-secondary)] transition-colors shadow-sm ml-2"
                            >
                                <Plus className="w-4 h-4" />
                                Compose
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="flex-1 overflow-y-auto no-scrollbar">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="border-b border-[var(--color-card-border)] text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                                    <th className="text-left px-4 py-2.5 w-48">Customer</th>
                                    <th className="text-left px-2 py-2.5">Subject</th>
                                    <th className="text-left px-2 py-2.5 w-32">Status</th>
                                    <th className="text-left px-2 py-2.5 w-32">Assigned To</th>
                                    <th className="text-left px-2 py-2.5 pr-4 w-48">Tags</th>
                                </tr>
                            </thead>
                            <tbody>
                                {threads.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-12 text-[var(--color-text-muted)]">
                                            <InboxIcon className="w-10 h-10 opacity-20 mx-auto mb-2" />
                                            <p className="text-sm font-medium">No tickets found</p>
                                        </td>
                                    </tr>
                                ) : threads.map(thread => (
                                    <tr
                                        key={thread.id}
                                        onClick={() => navigate(`/inbox/ticket/${thread.id.replace('t', '')}`)}
                                        className="border-b border-[var(--color-card-border)]/50 hover:bg-[var(--color-background)]/40 transition-colors cursor-pointer group"
                                    >
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-[var(--color-background)] border border-[var(--color-card-border)] flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)]">
                                                    {thread.from.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-[13px] font-medium text-[var(--color-text-primary)]">{thread.from.split('@')[0]}</span>
                                            </div>
                                        </td>
                                        <td className="px-2 py-2.5">
                                            <div className="text-[13px] text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors truncate max-w-xs">{thread.subject}</div>
                                            <div className="text-[10px] text-[var(--color-text-muted)]/60 truncate max-w-xs">{thread.snippet}</div>
                                        </td>
                                        <td className="px-2 py-2.5">
                                            <StatusBadge label={statusMap[thread.status]?.label || thread.status} variant={statusMap[thread.status]?.variant || 'neutral'} />
                                        </td>
                                        <td className="px-2 py-2.5 text-[13px] text-[var(--color-text-muted)]">
                                            {thread.assignedTo || <span className="opacity-40">—</span>}
                                        </td>
                                        <td className="px-2 py-2.5 pr-4">
                                            <div className="flex items-center gap-1 flex-wrap">
                                                {thread.tags.slice(0, 2).map(tag => (
                                                    <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-[var(--color-background)] text-[var(--color-text-muted)] rounded-full border border-[var(--color-card-border)]">{tag}</span>
                                                ))}
                                                {thread.tags.length > 2 && <span className="text-[10px] text-[var(--color-text-muted)]">+{thread.tags.length - 2}</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )
            }
            <ComposeDrawer
                isOpen={isComposeOpen}
                onClose={handleCloseCompose}
            />
        </div >
    );
};

/* Filter chip sub-component */
const FilterChip: React.FC<{ label: string; icon: React.FC<{ className?: string }> }> = ({ label, icon: Icon }) => (
    <button className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-[var(--color-card-border)] rounded-lg bg-white hover:bg-[var(--color-background)] transition-colors text-[var(--color-text-muted)]">
        <Icon className="w-3.5 h-3.5" />
        {label}
        <ChevronDown className="w-3 h-3 opacity-50" />
    </button>
);

export default InboxPage;
