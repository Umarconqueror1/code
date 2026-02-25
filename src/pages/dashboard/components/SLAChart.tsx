import React, { useState, useEffect, useRef } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ComposedChart
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { SEED_SLA_BY_PERIOD, SEED_PERF_BY_PERIOD } from '../../../mockData';
import { useMockData } from '../../../hooks/useMockData';
import { useTranslation } from 'react-i18next';

const periodTabs = ['Day', 'Week', 'Month'] as const;
type Period = typeof periodTabs[number];

const VOLUME_DOMAIN_MAX = Math.max(
    1,
    ...periodTabs.flatMap(p =>
        (SEED_SLA_BY_PERIOD[p] || []).map((d: any) => Number(d?.volume ?? 0))
    )
);

function VolumeTooltip({ active, payload, label, isEnabled }: { active?: boolean; payload?: any; label?: string | number; isEnabled: boolean }) {
    if (!isEnabled || !active || !payload?.length) return null;

    const volumePoint = payload.find((p: any) => p?.dataKey === 'volume');
    if (!volumePoint) return null;
    if (Number(volumePoint.value ?? 0) <= 0) return null;

    return (
        <div className="rounded-lg bg-white border border-[var(--color-card-border)] shadow-[var(--shadow-md)] px-3 py-2">
            <div className="text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">{label}</div>
            <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-primary)]">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#235347' }} />
                <span className="font-medium">Volume:</span>
                <span className="font-semibold tabular-nums">{volumePoint.value}</span>
            </div>
        </div>
    );
}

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
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            setValue(Math.round(startRef.current + (target - startRef.current) * eased));
            if (progress < 1) frameRef.current = requestAnimationFrame(animate);
        };

        frameRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameRef.current);
    }, [target, duration]);

    return value;
}

const SLAChart: React.FC = () => {
    const { t } = useTranslation();
    const { isMockEnabled } = useMockData();
    const [period, setPeriod] = useState<Period>('Week');

    // Animate to 0 when mock data is disabled, otherwise use real data
    const rawChartData = SEED_SLA_BY_PERIOD[period];
    const rawPerfData = SEED_PERF_BY_PERIOD[period];

    const chartData = isMockEnabled ? rawChartData : rawChartData.map(d => ({ ...d, volume: 0, sla: 0 }));
    const perfData = isMockEnabled ? rawPerfData : { ...rawPerfData, totalThreads: 0, breaches: 0 };

    const animatedThreads = useAnimatedNumber(perfData.totalThreads);
    const animatedBreaches = useAnimatedNumber(perfData.breaches);

    return (
        <div className="bg-white rounded-xl border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] px-4 py-3 h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-2 shrink-0">
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5" style={{ fontFamily: 'var(--font-headline)' }}>
                    <TrendingUp className="w-4 h-4 text-[var(--color-accent)]" />
                    {t('dashboard_sla_performance', 'SLA & Performance')}
                </h3>
                <div className="flex bg-[var(--color-background)] rounded-lg p-0.5">
                    {periodTabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setPeriod(tab)}
                            className={`px-2.5 py-0.5 text-[10px] font-medium rounded-md transition-all duration-200 ${period === tab
                                ? 'bg-white text-[var(--color-text-primary)] shadow-sm'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                                }`}
                        >
                            {t(`dashboard_period_${tab.toLowerCase()}`, tab)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-6 mb-2 shrink-0">
                <div>
                    <span className="text-xl font-bold text-[var(--color-primary)] tabular-nums" style={{ fontFamily: 'var(--font-headline)' }}>{animatedThreads}</span>
                    <span className="text-xs text-[var(--color-text-muted)] ml-1.5">{t('dashboard_threads', 'Threads')}</span>
                    <span className="text-[10px] text-[var(--color-accent)] ml-1">{perfData.totalChange}</span>
                </div>
                <div>
                    <span className="text-xl font-bold text-red-500 tabular-nums" style={{ fontFamily: 'var(--font-headline)' }}>{animatedBreaches}</span>
                    <span className="text-xs text-[var(--color-text-muted)] ml-1.5">{t('dashboard_sla_breaches', 'SLA Breaches')}</span>
                    <span className="text-[10px] text-red-400 ml-1">{perfData.breachChange}</span>
                </div>
                <div className="flex items-center gap-2 ml-auto text-[9px] text-[var(--color-text-muted)]">
                    <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-[var(--color-secondary)]" /> {t('dashboard_volume', 'Volume')}</span>
                </div>
            </div>

            {/* Chart */}
            <div className="flex-1 min-h-0 -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: 12, bottom: 20 }}>
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#8EB69B' }}
                            dy={4}
                            height={20}
                            tickMargin={6}
                        />
                        <YAxis yAxisId="left" hide domain={[0, VOLUME_DOMAIN_MAX]} padding={{ top: 0, bottom: 0 }} />
                        <Tooltip
                            cursor={false}
                            isAnimationActive={false}
                            content={(p) => <VolumeTooltip {...p} isEnabled={isMockEnabled} />}
                            wrapperStyle={{ outline: 'none', transition: 'none' }}
                        />
                        <Bar
                            yAxisId="left"
                            dataKey="volume"
                            fill="#235347"
                            radius={[3, 3, 0, 0]}
                            barSize={32}
                            opacity={0.7}
                            isAnimationActive={isMockEnabled}
                            animationDuration={220}
                            animationEasing="linear"
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default SLAChart;
