import React, { useState, useMemo } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import { MOCK_CALENDAR_EVENTS } from '../../mockData';
import { useMockData } from '../../hooks/useMockData';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Clock, MapPin, Users } from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarPage: React.FC = () => {
    const { isMockEnabled } = useMockData();
    const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1)); // Feb 2026
    const [selectedEvent, setSelectedEvent] = useState<typeof MOCK_CALENDAR_EVENTS[0] | null>(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const calendarDays = useMemo(() => {
        const days: (number | null)[] = [];
        for (let i = 0; i < firstDay; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(i);
        return days;
    }, [firstDay, daysInMonth]);

    const getEventsForDay = (day: number) => {
        if (!isMockEnabled) return [];
        return MOCK_CALENDAR_EVENTS.filter(e => {
            const d = new Date(e.startAt);
            return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
        });
    };

    const today = new Date();
    const isToday = (day: number) => today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
    const monthName = currentDate.toLocaleString('en', { month: 'long', year: 'numeric' });

    if (!isMockEnabled) return <div className="max-w-6xl mx-auto space-y-5"><PageHeader title="Calendar" /><EmptyState icon={CalendarIcon} title="No events" description="Enable mock data to preview calendar." /></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-5">
            <PageHeader title="Calendar" subtitle="View and manage scheduled events."
                actions={<button className="flex items-center gap-2 bg-[var(--color-cta-primary)] hover:bg-[var(--color-cta-secondary)] text-white px-4 py-2 rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> New Event</button>} />

            <div className="flex gap-5">
                {/* Calendar grid */}
                <div className="flex-1 bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] overflow-hidden">
                    {/* Month nav */}
                    <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-card-border)]">
                        <button onClick={prevMonth} className="p-1.5 hover:bg-[var(--color-background)] rounded-lg"><ChevronLeft className="w-5 h-5 text-[var(--color-text-muted)]" /></button>
                        <h2 className="text-base font-bold text-[var(--color-text-primary)]">{monthName}</h2>
                        <button onClick={nextMonth} className="p-1.5 hover:bg-[var(--color-background)] rounded-lg"><ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" /></button>
                    </div>
                    {/* Day headers */}
                    <div className="grid grid-cols-7">
                        {DAYS.map(d => <div key={d} className="px-2 py-2 text-center text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-card-border)]">{d}</div>)}
                    </div>
                    {/* Day cells */}
                    <div className="grid grid-cols-7">
                        {calendarDays.map((day, i) => {
                            const events = day ? getEventsForDay(day) : [];
                            return (
                                <div key={i} className={`min-h-[100px] p-1.5 border-b border-r border-[var(--color-card-border)]/50 ${!day ? 'bg-[var(--color-background)]/20' : 'hover:bg-[var(--color-background)]/10'}`}>
                                    {day && (
                                        <>
                                            <span className={`inline-flex items-center justify-center w-7 h-7 text-sm rounded-full mb-1 ${isToday(day) ? 'bg-[var(--color-primary)] text-white font-bold' : 'text-[var(--color-text-primary)]'}`}>{day}</span>
                                            {events.map(e => (
                                                <button key={e.id} onClick={() => setSelectedEvent(e)}
                                                    className="w-full text-left px-1.5 py-0.5 rounded text-[10px] font-medium truncate mb-0.5 transition-opacity hover:opacity-80"
                                                    style={{ backgroundColor: e.color + '20', color: e.color }}>
                                                    {e.allDay ? e.title : `${new Date(e.startAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })} ${e.title}`}
                                                </button>
                                            ))}
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Event detail sidebar */}
                {selectedEvent && (
                    <div className="w-72 bg-white rounded-lg border border-[var(--color-card-border)] shadow-[var(--shadow-sm)] p-5 space-y-4 shrink-0 self-start">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedEvent.color }} />
                            <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{selectedEvent.title}</h3>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                                <Clock className="w-4 h-4" />
                                {selectedEvent.allDay ? 'All Day' : `${new Date(selectedEvent.startAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })} — ${new Date(selectedEvent.endAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}`}
                            </div>
                            {selectedEvent.location && (
                                <div className="flex items-center gap-2 text-[var(--color-text-muted)]"><MapPin className="w-4 h-4" />{selectedEvent.location}</div>
                            )}
                            {selectedEvent.attendees > 0 && (
                                <div className="flex items-center gap-2 text-[var(--color-text-muted)]"><Users className="w-4 h-4" />{selectedEvent.attendees} attendees</div>
                            )}
                        </div>
                        <button onClick={() => setSelectedEvent(null)} className="w-full text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)] mt-2">Close</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CalendarPage;
