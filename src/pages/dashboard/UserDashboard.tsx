import React from 'react';
import StatCards from './components/StatCards';
import WorkQueue from './components/WorkQueue';
import ActivityPanel from './components/ActivityPanel';
import SLAChart from './components/SLAChart';
import { useMockData } from '../../hooks/useMockData';
import { MOCK_DASHBOARD_STATS, MOCK_TICKETS, MOCK_ACTIVITY } from '../../mockData';

const EMPTY_STATS = [
    { label: 'My Open Threads', sublabel: '', value: '0', badge: '', badgeType: 'neutral' as const, link: 'View inbox' },
    { label: 'SLAs At Risk', sublabel: '', value: '0', badge: '', badgeType: 'neutral' as const, link: 'View SLAs' },
    { label: 'Avg First Response', sublabel: '', value: '—', badge: '', badgeType: 'neutral' as const, link: '' },
    { label: 'CSAT', sublabel: '', value: '—', badge: '', badgeType: 'neutral' as const, link: '' },
];

const UserDashboard: React.FC = () => {
    const { isMockEnabled } = useMockData();

    const stats = isMockEnabled ? MOCK_DASHBOARD_STATS : EMPTY_STATS;
    const tickets = isMockEnabled ? MOCK_TICKETS : [];
    const activity = isMockEnabled ? MOCK_ACTIVITY : [];

    return (
        <div className="h-full flex flex-col gap-3 max-w-[1400px] mx-auto">
            {/* KPI Cards Row */}
            <div className="shrink-0">
                <StatCards stats={stats} />
            </div>

            {/* Main content grid — fills remaining space */}
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left column: To Do + SLA chart */}
                <div className="lg:col-span-2 flex flex-col gap-4 min-h-0">
                    <div className="shrink-0">
                        <WorkQueue tickets={tickets} />
                    </div>
                    <div className="flex-1 min-h-0">
                        <SLAChart />
                    </div>
                </div>

                {/* Right column: Activity (takes full height, no duplicate box) */}
                <div className="flex flex-col min-h-0">
                    <div className="flex-1 min-h-0">
                        <ActivityPanel activity={activity} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
