import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import type { CulturalCategory } from '../types';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function KnowledgeHubPage() {
  const [topics, setTopics] = useState<CulturalCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTopics = () => {
    setLoading(true);
    setError(null);
    api
      .getCategories('knowledge')
      .then(setTopics)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load Knowledge Hub.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTopics();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
          Intangible Cultural Heritage
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-espresso-950 sm:text-5xl">
          Cultural Knowledge Hub
        </h1>
        <p className="mt-3 text-base text-espresso-700">
          Beyond stone monuments lies living heritage—dance dramas, oral literature, handloom
          textiles, culinary geographies, and community-stewarded customs passed across generations.
        </p>
      </div>

      <div className="mt-10">
        {loading ? (
          <LoadingSpinner label="Loading intangible heritage traditions..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={loadTopics} />
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-4">
            {topics.map((topic) => (
              <Link
                key={topic.id}
                to={`/knowledge/${topic.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-heritage-lg"
              >
                <div className="relative h-48 w-full overflow-hidden bg-espresso-100">
                  <img
                    src={topic.image_url || '/images/hero-hampi.jpg'}
                    alt={topic.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/70 via-transparent to-transparent" />
                  {topic.region_focus && (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-espresso-950/75 px-2.5 py-1 text-[11px] font-medium text-gold-200 backdrop-blur-sm">
                      <MapPin className="h-3 w-3" />
                      {topic.region_focus}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-xl font-bold text-espresso-950 group-hover:text-terracotta-700">
                    {topic.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-espresso-700">
                    {topic.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-ivory-200 pt-3 text-xs font-semibold text-terracotta-700">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                      Explore Tradition
                    </span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
