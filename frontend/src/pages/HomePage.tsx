import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  Calendar,
  Compass,
  Landmark,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import type { CulturalCategory, CulturalEvent, HeritageSite, PublicStats } from '../types';
import { EventCard, HeritageCard } from '../components/Cards';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function HomePage() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [featuredSites, setFeaturedSites] = useState<HeritageSite[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<CulturalEvent[]>([]);
  const [knowledgeCategories, setKnowledgeCategories] = useState<CulturalCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHomeData = async () => {
    setLoading(true);
    setError(null);
    try {
      const bundle = await api.getHomeBundle();
      setStats(bundle.stats);
      setFeaturedSites(bundle.featured_sites);
      setUpcomingEvents(bundle.upcoming_events);
      setKnowledgeCategories(bundle.knowledge_categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portal highlights.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-espresso-950 text-ivory-50">
        <div className="absolute inset-0">
          <img
            src="/images/hero-hampi.jpg"
            alt="Hampi Stone Chariot and Vijayanagara Temple Ruins"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-espresso-950/95 via-espresso-950/75 to-espresso-950/40" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-espresso-900/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-gold-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold-300" />
              Digital Heritage &amp; Cultural Archive
            </div>

            <h1 className="font-display mt-6 text-4xl font-bold tracking-tight text-ivory-50 sm:text-5xl lg:text-6xl leading-[1.08]">
              Preserving Our Past, Connecting Our Future.
            </h1>

            <p className="mt-6 text-base leading-relaxed text-ivory-200 sm:text-lg">
              HERITAGE CONNECT is a centralized digital museum and community preservation portal
              dedicated to documenting historic monuments, living festivals, rare archival
              manuscripts, and regional cultural traditions across Karnataka and beyond.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/heritage"
                className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-terracotta-500"
              >
                Explore Heritage
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-300/60 bg-espresso-900/60 px-6 py-3.5 text-sm font-semibold text-ivory-50 backdrop-blur-sm transition hover:bg-espresso-800/80"
              >
                <Calendar className="h-4 w-4 text-gold-300" />
                Discover Events
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-gold-200 hover:text-gold-100 transition"
              >
                <MapPin className="h-4 w-4" />
                Open Heritage Map
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Database Statistics Strip */}
      <section className="relative z-10 -mt-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-ivory-300 bg-white p-6 shadow-heritage lg:grid-cols-4 lg:gap-8">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-700">
              <Landmark className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-espresso-950">
                {stats ? stats.total_heritage_sites : '—'}
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-espresso-600">
                Heritage Sites
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-700">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-espresso-950">
                {stats ? stats.total_cultural_events : '—'}
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-espresso-600">
                Cultural Events
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-espresso-50 text-espresso-800">
              <Archive className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-espresso-950">
                {stats ? stats.total_digital_archives : '—'}
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-espresso-600">
                Digital Archives
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-700">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-espresso-950">
                {stats ? stats.total_community_contributions : '—'}
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-espresso-600">
                Community Contributions
              </p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Curating featured heritage sites and upcoming festivals..." />
      ) : error ? (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <ErrorBanner message={error} onRetry={loadHomeData} />
        </div>
      ) : (
        <>
          {/* Featured Heritage Sites */}
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
                  Architectural &amp; Historical Landmarks
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold text-espresso-950 sm:text-4xl">
                  Featured Heritage Sites
                </h2>
              </div>
              <Link
                to="/heritage"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:text-terracotta-800"
              >
                Explore All Monuments <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredSites.map((site) => (
                <HeritageCard key={site.id} site={site} />
              ))}
            </div>
          </section>

          {/* Cultural Categories (Intangible Heritage Knowledge Hub) */}
          <section className="border-y border-ivory-300 bg-ivory-100/70 py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
                    Living Intangible Traditions
                  </p>
                  <h2 className="font-display mt-2 text-3xl font-bold text-espresso-950 sm:text-4xl">
                    Cultural Categories &amp; Knowledge Hub
                  </h2>
                </div>
                <Link
                  to="/knowledge"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:text-terracotta-800"
                >
                  Open Knowledge Hub <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {knowledgeCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/knowledge/${cat.slug}`}
                    className="group relative overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-heritage"
                  >
                    <div className="h-36 w-full overflow-hidden bg-espresso-100">
                      <img
                        src={cat.image_url || '/images/hero-hampi.jpg'}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg font-bold text-espresso-950 group-hover:text-terracotta-700">
                        {cat.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-espresso-700">
                        {cat.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Upcoming Cultural Events */}
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
                  Festivals, Music &amp; Workshops
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold text-espresso-950 sm:text-4xl">
                  Upcoming Cultural Events
                </h2>
              </div>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:text-terracotta-800"
              >
                View Event Calendar <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          </section>

          {/* Community Preservation CTA */}
          <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-espresso-900 via-espresso-900 to-terracotta-900 px-6 py-12 text-ivory-50 shadow-heritage-lg sm:px-12 lg:flex lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                  <Compass className="h-4 w-4" />
                  Participatory Cultural Stewardship
                </span>
                <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
                  Know an undocumented heritage site or local folk tradition?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ivory-200 sm:text-base">
                  Share historical photographs, oral histories, local monuments, or cultural event
                  notices. Every community submission is carefully reviewed by our editorial desk
                  before publication.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
                <Link
                  to="/contribute"
                  className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-6 py-3.5 text-sm font-bold text-espresso-950 transition hover:bg-gold-300"
                >
                  Submit Contribution
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/archives"
                  className="inline-flex items-center gap-2 rounded-xl border border-ivory-300/40 px-5 py-3.5 text-sm font-semibold text-ivory-100 hover:bg-white/10"
                >
                  Browse Digital Archives
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
