import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopHeader from '../components/layout/TopHeader';
import { Menu } from 'lucide-react';
import { clsx } from 'clsx';

const MainLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(() => {
        try { return localStorage.getItem('sermuno_sidebar_collapsed') === 'true'; } catch { return false; }
    });
    const location = useLocation();
    const isDashboard = location.pathname === '/dashboard' || location.pathname === '/dashboard/';
    const isInbox = location.pathname.startsWith('/inbox');

    const handleToggleCollapse = () => {
        const next = !isCollapsed;
        setIsCollapsed(next);
        localStorage.setItem('sermuno_sidebar_collapsed', String(next));
    };

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isCollapsed={isCollapsed}
                onToggleCollapse={handleToggleCollapse}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Mobile Header */}
                <div className="md:hidden bg-[var(--color-primary)] h-[var(--header-height)] flex items-center px-4 shrink-0">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 -ml-2 text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] rounded-lg transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <div className="ml-3 font-bold text-[var(--color-sidebar-text)]">Sermuno</div>
                </div>

                {/* Desktop Top Header */}
                {!isInbox && (
                    <div className="hidden md:block">
                        <TopHeader />
                    </div>
                )}

                {/* Page Content */}
                <main
                    className={clsx(
                        'flex-1 bg-[var(--color-content-bg)]',
                        isDashboard || isInbox ? 'overflow-hidden p-3 md:p-4' : 'overflow-y-auto p-[var(--content-padding)]'
                    )}
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
