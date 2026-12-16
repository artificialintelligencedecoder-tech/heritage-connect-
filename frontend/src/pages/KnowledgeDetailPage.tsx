import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import type { CulturalCategory } from '../types';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function KnowledgeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [topic, setTopic] = useState<CulturalCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getCategory(slug)
      .then(setTopic)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load topic.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSpinner label="Loading cultural knowledge record..." />;
  if (error || !topic) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorBanner message={error || 'Knowledge topic not found.'} />
        <Link
          to="/knowledge"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-terracotta-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Knowledge Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/knowledge"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:text-terracotta-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cultural Knowledge Hub
      </Link>

      <article className="mt-6 overflow-hidden rounded-3xl border border-ivory-300 bg-white shadow-heritage">
        <div className="relative h-72 sm:h-96 w-full bg-espresso-950">
          <img
            src={topic.image_url || '/images/hero-hampi.jpg'}
            alt={topic.name}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/85 via-espresso-950/35 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-ivory-50">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-600 px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Intangible Cultural Heritage
            </span>
            <h1 className="font-display mt-3 text-3xl font-bold sm:text-5xl">{topic.name}</h1>
            {topic.region_focus && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-gold-200">
                <MapPin className="h-4 w-4" />
                Regional Focus: {topic.region_focus}
              </p>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
          <section>
            <h2 className="font-display text-2xl font-bold text-espresso-950">
              Overview &amp; Living Practice
            </h2>
            <p className="mt-3 text-base leading-relaxed text-espresso-700">{topic.description}</p>
          </section>

          {topic.cultural_significance && (
            <section className="rounded-2xl border border-gold-200 bg-gold-50/70 p-6">
              <h2 className="font-display text-xl font-bold text-espresso-950">
                Cultural Significance
              </h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-espresso-800">
                {topic.cultural_significance}
              </p>
            </section>
          )}

          {topic.key_examples && topic.key_examples.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-espresso-950">
                Notable Regional Traditions &amp; Examples
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {topic.key_examples.map((ex) => (
                  <li
                    key={ex}
                    className="flex items-start gap-2.5 rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-sm font-medium text-espresso-900"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-terracotta-600 mt-0.5" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ivory-200 pt-6">
            <p className="text-xs text-espresso-600">
              Have regional photographs, recipes, or oral stories in this category?
            </p>
            <Link
              to="/contribute"
              className="rounded-xl bg-terracotta-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-terracotta-700"
            >
              Contribute to Living Heritage
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
