import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Grid, Search } from 'lucide-react';
import { api } from '../services/api';
import type { CulturalCategory, CulturalEvent } from '../types';
import { EventCard } from '../components/Cards';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function EventsPage() {
  const [events, setEvents] = useState<CulturalEvent[]>([]);
  const [categories, setCategories] = useState<CulturalCategory[]>([]);
  const [timeline, setTimeline] = useState<'all' | 'upcoming' | 'past'>('all');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getCategories('event').then(setCategories).catch(() => {});
  }, []);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getEvents({
        timeline,
        search: search.trim() || undefined,
        category_id: categoryId ? Number(categoryId) : undefined,
      });
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load cultural events.');
    } finally {
      setLoading(false);
    }
  }, [timeline, search, categoryId]);

  useEffect(() => {
    const timer = setTimeout(loadEvents, 180);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  // Calendar computations
  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayIdx = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { day: number | null; isoDate?: string; dayEvents: CulturalEvent[] }[] = [];
    for (let i = 0; i < firstDayIdx; i += 1) {
      cells.push({ day: null, dayEvents: [] });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const matched = events.filter((ev) => {
        const start = ev.event_date;
        const end = ev.end_date || ev.event_date;
        return iso >= start && iso <= end;
      });
      cells.push({ day: d, isoDate: iso, dayEvents: matched });
    }
    return cells;
  }, [calendarMonth, events]);

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
            Festivals, Performances &amp; Gatherings
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold text-espresso-950 sm:text-5xl">
            Cultural Events &amp; Festivals
          </h1>
          <p className="mt-3 text-base text-espresso-700">
            Discover upcoming festivals, classical recitals, folk theatre, craft exhibitions, and
            preservation workshops across Karnataka.
          </p>
        </div>

        {/* View Toggle */}
        <div className="inline-flex self-start rounded-xl border border-ivory-300 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              viewMode === 'grid'
                ? 'bg-espresso-900 text-ivory-50'
                : 'text-espresso-700 hover:bg-ivory-100'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Cards View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              viewMode === 'calendar'
                ? 'bg-espresso-900 text-ivory-50'
                : 'text-espresso-700 hover:bg-ivory-100'
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            Calendar View
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-8 rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Timeline Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Events' },
              { id: 'upcoming', label: 'Upcoming Events' },
              { id: 'past', label: 'Past Events' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTimeline(tab.id as 'all' | 'upcoming' | 'past')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  timeline === tab.id
                    ? 'bg-terracotta-600 text-white shadow-sm'
                    : 'bg-ivory-100 text-espresso-800 hover:bg-ivory-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Category */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search festivals or venues..."
                className="w-full sm:w-64 rounded-xl border border-ivory-300 bg-ivory-50/50 py-2 pl-9 pr-3 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by event category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-xl border border-ivory-300 bg-ivory-50/50 px-3 py-2 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Event Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-10">
        {loading ? (
          <LoadingSpinner label="Loading cultural events..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={loadEvents} />
        ) : viewMode === 'calendar' ? (
          <div className="rounded-2xl border border-ivory-300 bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-5 border-b border-ivory-200">
              <h2 className="font-display text-2xl font-bold text-espresso-950">
                {calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="rounded-lg border border-ivory-300 p-2 text-espresso-800 hover:bg-ivory-100"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="rounded-lg border border-ivory-300 p-2 text-espresso-800 hover:bg-ivory-100"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-wider text-espresso-500">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="py-2">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarCells.map((cell, idx) => (
                <div
                  key={idx}
                  className={`min-h-[96px] rounded-xl border p-2 ${
                    cell.day
                      ? 'border-ivory-200 bg-ivory-50/40'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {cell.day && (
                    <>
                      <div className="text-xs font-semibold text-espresso-700">{cell.day}</div>
                      <div className="mt-1 space-y-1">
                        {cell.dayEvents.map((ev) => (
                          <Link
                            key={ev.id}
                            to={`/events/${ev.slug}`}
                            className="block truncate rounded bg-terracotta-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-terracotta-700"
                            title={ev.name}
                          >
                            {ev.name}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ivory-400 bg-white px-6 py-14 text-center">
            <p className="font-display text-2xl font-bold text-espresso-900">
              No cultural events match this filter
            </p>
            <p className="mt-2 text-sm text-espresso-600">
              Try switching between All, Upcoming, and Past events or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
