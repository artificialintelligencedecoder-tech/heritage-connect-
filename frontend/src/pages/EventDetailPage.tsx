import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Sparkles, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import type { CulturalEvent } from '../types';
import { DemoBadge, ErrorBanner, LoadingSpinner } from '../components/Feedback';
import { formatDate, isUpcomingEvent } from '../utils/formatters';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<CulturalEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getEvent(slug)
      .then(setEvent)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load event details.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSpinner label="Loading cultural event dossier..." />;
  if (error || !event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorBanner message={error || 'Event not found.'} />
        <Link
          to="/events"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-terracotta-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Cultural Events
        </Link>
      </div>
    );
  }

  const upcoming = isUpcomingEvent(event.event_date, event.end_date);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:text-terracotta-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cultural Events
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-ivory-300 bg-white shadow-heritage">
        <div className="relative h-72 sm:h-96 w-full bg-espresso-950">
          <img
            src={event.image_url}
            alt={event.name}
            className="h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                upcoming ? 'bg-terracotta-600 text-white' : 'bg-espresso-800 text-ivory-100'
              }`}
            >
              {upcoming ? 'Upcoming Event' : 'Past Cultural Record'}
            </span>
            {event.category && (
              <span className="rounded-full bg-ivory-50/95 px-3.5 py-1 text-xs font-semibold text-espresso-900">
                {event.category.name}
              </span>
            )}
            <DemoBadge isDemo={event.is_demo_data} />
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <h1 className="font-display text-3xl font-bold text-espresso-950 sm:text-4xl">
            {event.name}
          </h1>

          <div className="mt-6 grid gap-4 rounded-2xl border border-ivory-200 bg-ivory-50 p-5 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 shrink-0 text-terracotta-600 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                  Date
                </p>
                <p className="mt-0.5 text-sm font-semibold text-espresso-900">
                  {formatDate(event.event_date)}
                  {event.end_date && event.end_date !== event.event_date
                    ? ` – ${formatDate(event.end_date)}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-terracotta-600 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                  Venue &amp; District
                </p>
                <p className="mt-0.5 text-sm font-semibold text-espresso-900">
                  {event.location} ({event.district})
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserCheck className="h-5 w-5 shrink-0 text-terracotta-600 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                  Organizer
                </p>
                <p className="mt-0.5 text-sm font-semibold text-espresso-900">
                  {event.organizer_info || 'Community Cultural Committee'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-espresso-950">Event Overview</h2>
              <p className="mt-2.5 text-base leading-relaxed text-espresso-700 whitespace-pre-line">
                {event.description}
              </p>
            </div>

            <div className="rounded-2xl border border-gold-200 bg-gold-50/70 p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-700">
                <Sparkles className="h-4 w-4" />
                Cultural Significance
              </div>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-espresso-800">
                {event.cultural_significance}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
