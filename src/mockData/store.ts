/**
 * Reactive mock data store for Sermuno.
 * Wraps static seed data with mutable state and actions.
 * All components subscribe via useSyncExternalStore for automatic re-renders.
 */
import { useSyncExternalStore } from 'react';
import {
    SEED_DASHBOARD_STATS, SEED_TICKETS, SEED_ACTIVITY, SEED_PERFORMANCE,
    SEED_SLA_CHART, SEED_THREADS, SEED_MESSAGES, SEED_FOLDERS,
} from './data';

/* ---- Types (explicit to avoid narrow literal inference) ---- */
interface Ticket {
    id: string;
    subject: string;
    customer: { name: string; initial: string };
    status: string;
    priority: string;
    slaDue: string;
    slaWarning: boolean;
    action: string | null;
}

interface Activity {
    id: string;
    type: 'mention' | 'reply' | 'system';
    message: string;
    time: string;
}

interface Thread {
    id: string;
    subject: string;
    status: string;
    priority: string;
    from: string;
    snippet: string;
    assignedTo: string | null;
    tags: string[];
    updatedAt: string;
    unreadCount: number;
    mailboxId: string;
}

/* ---- State shape ---- */
interface MockState {
    tickets: Ticket[];
    activity: Activity[];
    threads: Thread[];
    messages: typeof SEED_MESSAGES;
    folders: typeof SEED_FOLDERS;
    performance: typeof SEED_PERFORMANCE;
    slaChart: typeof SEED_SLA_CHART;
}

/* ---- Internal store ---- */
let state: MockState = {
    tickets: [...SEED_TICKETS],
    activity: [...SEED_ACTIVITY],
    threads: [...SEED_THREADS],
    messages: [...SEED_MESSAGES],
    folders: [...SEED_FOLDERS],
    performance: [...SEED_PERFORMANCE],
    slaChart: [...SEED_SLA_CHART],
};

const listeners = new Set<() => void>();

function emitChange() {
    listeners.forEach(l => l());
}

function subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
}

/* ---- Computed dashboard stats ---- */
function computeStats() {
    const openCount = state.tickets.filter(t => t.status === 'Open' || t.status === 'New').length;
    const slaAtRisk = state.tickets.filter(t => t.slaWarning).length;
    return [
        { ...SEED_DASHBOARD_STATS[0], value: String(openCount > 0 ? openCount : SEED_DASHBOARD_STATS[0].value) },
        { ...SEED_DASHBOARD_STATS[1], value: String(slaAtRisk > 0 ? slaAtRisk : SEED_DASHBOARD_STATS[1].value) },
        SEED_DASHBOARD_STATS[2],
        SEED_DASHBOARD_STATS[3],
    ];
}

/* ---- Actions ---- */
export function updateTicketStatus(ticketId: string, newStatus: string) {
    state = {
        ...state,
        tickets: state.tickets.map(t => t.id === ticketId ? { ...t, status: newStatus as Ticket['status'] } : t),
        activity: [
            { id: String(Date.now()), type: 'system' as const, message: `Ticket ${ticketId} status changed to ${newStatus}`, time: 'just now' },
            ...state.activity,
        ].slice(0, 10),
    };
    emitChange();
}

export function assignTicket(ticketId: string, assignee: string) {
    state = {
        ...state,
        tickets: state.tickets.map(t => t.id === ticketId ? { ...t, action: null } : t),
        activity: [
            { id: String(Date.now()), type: 'system' as const, message: `Ticket ${ticketId} assigned to ${assignee}`, time: 'just now' },
            ...state.activity,
        ].slice(0, 10),
    };
    emitChange();
}

export function addActivity(type: Activity['type'], message: string) {
    state = {
        ...state,
        activity: [
            { id: String(Date.now()), type, message, time: 'just now' },
            ...state.activity,
        ].slice(0, 10),
    };
    emitChange();
}

export function updateThreadStatus(threadId: string, newStatus: string) {
    state = {
        ...state,
        threads: state.threads.map(t => t.id === threadId ? { ...t, status: newStatus } : t),
        activity: [
            { id: String(Date.now()), type: 'system' as const, message: `Thread ${threadId} status changed to ${newStatus}`, time: 'just now' },
            ...state.activity,
        ].slice(0, 10),
    };
    emitChange();
}

/* ---- Hooks ---- */
export function useMockTickets() {
    return useSyncExternalStore(subscribe, () => state.tickets, () => state.tickets);
}

export function useMockActivity() {
    return useSyncExternalStore(subscribe, () => state.activity, () => state.activity);
}

export function useMockStats() {
    return useSyncExternalStore(subscribe, computeStats, computeStats);
}

export function useMockThreads() {
    return useSyncExternalStore(subscribe, () => state.threads, () => state.threads);
}

export function useMockMessages() {
    return useSyncExternalStore(subscribe, () => state.messages, () => state.messages);
}

export function useMockPerformance() {
    return useSyncExternalStore(subscribe, () => state.performance, () => state.performance);
}

export function useMockSLAChart() {
    return useSyncExternalStore(subscribe, () => state.slaChart, () => state.slaChart);
}
