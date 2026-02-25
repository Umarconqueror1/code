import React, { createContext, useContext, useState } from 'react';

export type Notification = {
    id: number;
    title: string;
    time: string;
    unread: boolean;
};

type NotificationContextType = {
    notifications: Notification[];
    unreadCount: number;
    markAllAsRead: () => void;
    markAsRead: (id: number) => void;
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([
        { id: 1, title: 'Alice replied to your ticket', time: '10m ago', unread: true },
        { id: 2, title: 'Ticket #104 was reassigned to you', time: '1h ago', unread: true },
        { id: 3, title: 'New SLA warning on Ticket #098', time: '2h ago', unread: true },
        { id: 4, title: 'Bob mentioned you in an internal note', time: '1d ago', unread: false },
        { id: 5, title: 'System maintenance scheduled', time: '2d ago', unread: false },
    ]);

    const unreadCount = notifications.filter(n => n.unread).length;

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    };

    const markAsRead = (id: number) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
    };

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, markAllAsRead, markAsRead }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};
