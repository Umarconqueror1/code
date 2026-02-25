import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, MoreVertical } from 'lucide-react';
import { SEED_PERF_BY_PERIOD } from '../../../mockData';
import { useMockData } from '../../../hooks/useMockData';

const periodTabs = ['Day', 'Week', 'Month'] as const;
type Period = typeof periodTabs[number];

/* Animated number hook */
function useAnimatedNumber(target: number, duration = 500) {
    const [value, setValue] = useState(target);
    const frameRef = useRef<number>(0);
    const startRef = useRef(target);
    const startTimeRef = useRef(0);

    useEffect(() => {
        startRef.current = value;
        startTimeRef.current = performance.now();

        const animate = (now: number) => {
            const elapsed = now - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(startRef.current + (target - startRef.current) * eased));
            if (progress < 1) frameRef.current = requestAnimationFrame(animate);
        };

        frameRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameRef.current);
    }, [target, duration]);

    return value;
}

const PerformanceChart: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [period, setPeriod] = useState<Period>('Week');

    const rawData = SEED_PERF_BY_PERIOD[period];
    const data = isMockEnabled
        ? rawData
        : { ...rawData, totalThreads: 0, breaches: 0, chart: rawData.chart.map(d => ({ ...d, v: 0 })) };

    const animatedThreads = useAnimatedNumber(data.totalThreads);
    const animatedBreaches = useAnimatedNumber(data.breaches);

    return (
        <div className="bg-white rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] px-4 py-3">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5" style={{ fontFamily: 'var(--font-headline)' }}>
                    <CheckCircle2 className="w-4 h-4 text-[var(--color-accent)]" />
                    SLA & Performance
                </h3>
                <div className="flex bg-[var(--color-background)] rounded-lg p-0.5">
                    {periodTabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setPeriod(tab)}
                            className={`px-2 py-0.5 text-[10px] font-medium rounded-md transition-all duration-200 ${period === tab
                                ? 'bg-white text-[var(--color-text-primary)] shadow-sm'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Total Threads — dynamic */}
            <div className="mb-2">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="text-2xl font-bold text-[var(--color-primary)] tabular-nums" style={{ fontFamily: 'var(--font-headline)' }}>{animatedThreads}</div>
                        <div className="text-xs text-[var(--color-text-primary)] font-medium">Total Threads</div>
                        <div className="text-[10px] text-[var(--color-accent)] mt-0.5">{data.totalChange} from last period</div>
                    </div>
                    <button className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors p-0.5">
                        <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* SLA Breaches — dynamic */}
            <div className="pt-2 border-t border-[var(--color-card-border)]">
                <div className="text-2xl font-bold text-red-500 tabular-nums" style={{ fontFamily: 'var(--font-headline)' }}>{animatedBreaches}</div>
                <div className="text-xs text-[var(--color-text-primary)] font-medium">SLA Breaches</div>
                <div className="text-[10px] text-red-400 mt-0.5">{data.breachChange}</div>
            </div>
        </div>
    );
};

export default PerformanceChart;
