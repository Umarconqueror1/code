import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { clsx } from 'clsx';
import { User, Mail } from 'lucide-react';

interface Thread {
    id: string;
    subject: string;
    status: string;
    priority: string;
    updatedAt: string;
    contact?: {
        name: string;
        email: string;
        avatarUrl?: string;
    };
    mailbox: {
        name: string;
        email: string;
    };
    messages: Array<{
        bodyText: string;
        fromEmail: string;
        createdAt: string;
    }>;
}

interface ThreadListProps {
    threads: Thread[];
    selectedThreadId?: string;
    onThreadClick: (thread: Thread) => void;
    loading: boolean;
}

const ThreadList: React.FC<ThreadListProps> = ({ threads, selectedThreadId, onThreadClick, loading }) => {
    if (loading) {
        return (
            <div className="flex-1 flex flex-col space-y-4 p-4 animate-pulse">
                {[1, 2, 3, 4, 5].map((idx) => (
                    <div key={idx} className="h-24 bg-slate-100 rounded-lg" />
                ))}
            </div>
        );
    }

    if (threads.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-500">
                <Mail className="w-12 h-12 mb-4 opacity-20" />
                <p>No threads found</p>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {threads.map((thread) => {
                const latestMessage = thread.messages[0];
                const senderName = thread.contact?.name || thread.mailbox.name;
                const isSelected = selectedThreadId === thread.id;

                return (
                    <div
                        key={thread.id}
                        onClick={() => onThreadClick(thread)}
                        className={clsx(
                            "p-4 cursor-pointer transition-colors hover:bg-slate-50",
                            isSelected ? "bg-indigo-50 border-l-4 border-indigo-500" : "bg-white border-l-4 border-transparent"
                        )}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className="font-semibold text-slate-900 truncate flex-1 mr-2">
                                {senderName}
                            </span>
                            <span className="text-xs text-slate-400 whitespace-nowrap">
                                {formatDistanceToNow(new Date(thread.updatedAt), { addSuffix: true })}
                            </span>
                        </div>
                        <h4 className={clsx(
                            "text-sm font-medium mb-1 truncate",
                            thread.status === 'NEW' ? "text-slate-900" : "text-slate-600"
                        )}>
                            {thread.subject || '(No Subject)'}
                        </h4>
                        <p className="text-sm text-slate-500 line-clamp-2">
                            {latestMessage?.bodyText || 'No content'}
                        </p>
                        <div className="mt-2 flex items-center space-x-2">
                            <span className={clsx(
                                "text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider",
                                thread.status === 'NEW' ? "bg-blue-100 text-blue-700" :
                                    thread.status === 'OPEN' ? "bg-green-100 text-green-700" :
                                        thread.status === 'CLOSED' ? "bg-slate-100 text-slate-600" :
                                            "bg-amber-100 text-amber-700"
                            )}>
                                {thread.status}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ThreadList;
