import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';
import type { CulturalEvent, HeritageSite } from '../types';
import { formatDate, isUpcomingEvent } from '../utils/formatters';
import { DemoBadge } from './Feedback';

export function HeritageCard({ site }: { site: HeritageSite }) {
  return (
    <Link
      to={`/heritage/${site.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-heritage-lg"
    >
      <div className="relative h-56 w-full overflow-hidden bg-espresso-100">
        <img
          src={site.image_url}
          alt={site.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/65 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {site.category && (
            <span className="rounded-full bg-ivory-50/95 px-3 py-1 text-[11px] font-semibold text-espresso-900 shadow-sm backdrop-blur-sm">
              {site.category.name}
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-ivory-100">
          <span className="inline-flex items-center gap-1 font-medium drop-shadow">
            <MapPin className="h-3.5 w-3.5 text-gold-300" />
            {site.district}, {site.state}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta-700">
            {site.historical_period}
          </span>
          <DemoBadge isDemo={site.is_demo_data} />
        </div>

        <h3 className="font-display mt-1.5 text-xl font-bold text-espresso-950 group-hover:text-terracotta-700 transition-colors">
          {site.name}
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-espresso-700">
          {site.short_summary}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-ivory-200 pt-3.5 text-xs font-semibold text-terracotta-700">
          <span>View Historical Dossier</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}

export function EventCard({ event }: { event: CulturalEvent }) {
  const upcoming = isUpcomingEvent(event.event_date, event.end_date);

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-heritage-lg"
    >
      <div className="relative h-48 w-full overflow-hidden bg-espresso-100">
        <img
          src={event.image_url}
          alt={event.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/60 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm ${
              upcoming
                ? 'bg-terracotta-600 text-white'
                : 'bg-espresso-800/90 text-ivory-100'
            }`}
          >
            {upcoming ? 'Upcoming' : 'Past Archive'}
          </span>
          {event.category && (
            <span className="rounded-full bg-ivory-50/95 px-2.5 py-1 text-[11px] font-medium text-espresso-900">
              {event.category.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-terracotta-700 font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(event.event_date)}
            {event.end_date && event.end_date !== event.event_date
              ? ` – ${formatDate(event.end_date)}`
              : ''}
          </span>
          <DemoBadge isDemo={event.is_demo_data} />
        </div>

        <h3 className="font-display mt-2 text-xl font-bold text-espresso-950 group-hover:text-terracotta-700 transition-colors">
          {event.name}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-espresso-700">
          {event.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-ivory-200 pt-3 text-xs text-espresso-600">
          <span className="inline-flex items-center gap-1 truncate max-w-[70%]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta-600" />
            <span className="truncate">{event.location}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-terracotta-700">
            Details <Clock className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
