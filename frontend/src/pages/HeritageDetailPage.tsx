import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Clock,
  Compass,
  Landmark,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import type { HeritageSiteDetail } from '../types';
import { HeritageCard } from '../components/Cards';
import { DemoBadge, ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function HeritageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [site, setSite] = useState<HeritageSiteDetail | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    api
      .getHeritageSite(slug)
      .then((data) => {
        setSite(data);
        setActiveImage(data.image_url);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load heritage site details.');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSpinner label="Loading historical dossier..." />;
  if (error || !site) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorBanner message={error || 'Heritage site not found.'} />
        <Link
          to="/heritage"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-terracotta-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Heritage Explorer
        </Link>
      </div>
    );
  }

  const gallery = Array.from(new Set([site.image_url, ...(site.gallery_images || [])]));

  return (
    <div className="pb-20">
      {/* Hero Banner */}
      <div className="relative h-[420px] sm:h-[480px] w-full overflow-hidden bg-espresso-950">
        <img
          src={activeImage || site.image_url}
          alt={site.name}
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <Link
            to="/heritage"
            className="inline-flex items-center gap-1.5 rounded-full bg-espresso-900/75 px-3.5 py-1.5 text-xs font-medium text-ivory-100 backdrop-blur-sm hover:bg-espresso-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Heritage Sites
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {site.category && (
              <span className="rounded-full bg-terracotta-600 px-3 py-1 text-xs font-semibold text-white">
                {site.category.name}
              </span>
            )}
            <span className="rounded-full bg-espresso-900/80 px-3 py-1 text-xs font-medium text-gold-200 border border-gold-400/30">
              {site.historical_period}
            </span>
            <DemoBadge isDemo={site.is_demo_data} />
          </div>

          <h1 className="font-display mt-3 text-3xl font-bold text-ivory-50 sm:text-5xl">
            {site.name}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-ivory-200">
            <MapPin className="h-4 w-4 text-gold-300" />
            {site.location}, {site.district} District, {site.state}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {gallery.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-3">
            {gallery.map((imgUrl, idx) => (
              <button
                key={imgUrl}
                type="button"
                onClick={() => setActiveImage(imgUrl)}
                className={`overflow-hidden rounded-xl border-2 transition ${
                  activeImage === imgUrl
                    ? 'border-terracotta-600 ring-2 ring-terracotta-200'
                    : 'border-ivory-300 opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${site.name} view ${idx + 1}`}
                  className="h-16 w-24 object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-3">
          {/* Left Narrative Columns */}
          <div className="lg:col-span-2 space-y-8">
            <section className="rounded-2xl border border-ivory-300 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2 text-terracotta-700 text-xs font-semibold uppercase tracking-wider">
                <Landmark className="h-4 w-4" />
                Historical Overview
              </div>
              <p className="mt-3 text-base font-medium leading-relaxed text-espresso-900">
                {site.short_summary}
              </p>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-espresso-700 whitespace-pre-line">
                {site.historical_description}
              </p>
            </section>

            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-terracotta-700 text-xs font-semibold uppercase tracking-wider">
                  <Building2 className="h-4 w-4" />
                  Architectural Significance
                </div>
                <p className="mt-3 text-sm leading-relaxed text-espresso-700">
                  {site.architectural_significance}
                </p>
              </section>

              <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-terracotta-700 text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="h-4 w-4" />
                  Cultural Importance
                </div>
                <p className="mt-3 text-sm leading-relaxed text-espresso-700">
                  {site.cultural_importance}
                </p>
              </section>
            </div>

            <section className="rounded-2xl border border-ivory-300 bg-ivory-100/70 p-6">
              <div className="flex items-center gap-2 text-espresso-900 text-xs font-semibold uppercase tracking-wider">
                <BookOpen className="h-4 w-4 text-terracotta-700" />
                References &amp; Historical Sources
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-espresso-700">
                {site.references_sources}
              </p>
            </section>
          </div>

          {/* Right Metadata Card */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-espresso-950">
                Site Information
              </h2>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="border-b border-ivory-200 pb-3">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                    Location &amp; District
                  </dt>
                  <dd className="mt-1 font-medium text-espresso-900">
                    {site.location}
                    <br />
                    {site.district}, {site.state}
                  </dd>
                </div>

                <div className="border-b border-ivory-200 pb-3">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                    Historical Period
                  </dt>
                  <dd className="mt-1 font-medium text-espresso-900">{site.historical_period}</dd>
                </div>

                <div className="border-b border-ivory-200 pb-3">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-espresso-500">
                    <Clock className="h-3.5 w-3.5 text-terracotta-600" />
                    Opening Hours
                  </dt>
                  <dd className="mt-1 text-espresso-800">
                    {site.opening_hours || 'Timings vary by season; verify locally before visiting.'}
                  </dd>
                </div>

                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-espresso-500">
                    <Compass className="h-3.5 w-3.5 text-terracotta-600" />
                    Geographical Coordinates
                  </dt>
                  <dd className="mt-1 font-mono text-xs text-espresso-800">
                    {site.latitude.toFixed(4)}° N, {site.longitude.toFixed(4)}° E
                  </dd>
                </div>
              </dl>

              <Link
                to={`/map?site=${site.slug}`}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-900 px-4 py-3 text-sm font-semibold text-ivory-50 transition hover:bg-terracotta-700"
              >
                <MapPin className="h-4 w-4 text-gold-300" />
                View on Interactive Map
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Heritage Sites */}
        {site.related_sites.length > 0 && (
          <section className="mt-16 border-t border-ivory-300 pt-12">
            <h2 className="font-display text-3xl font-bold text-espresso-950">
              Related Heritage Sites
            </h2>
            <p className="mt-1 text-sm text-espresso-600">
              Continue exploring nearby monuments and related architectural traditions.
            </p>
            <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {site.related_sites.map((rel) => (
                <HeritageCard key={rel.id} site={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
