import { useCallback, useEffect, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';
import type { HeritageFilters, HeritageSite } from '../types';
import { HeritageCard } from '../components/Cards';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function HeritageExplorerPage() {
  const [sites, setSites] = useState<HeritageSite[]>([]);
  const [filters, setFilters] = useState<HeritageFilters>({
    districts: [],
    periods: [],
    categories: [],
  });
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [period, setPeriod] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getHeritageFilters()
      .then(setFilters)
      .catch(() => {
        /* non-fatal; list query surfaces connectivity errors */
      });
  }, []);

  const fetchSites = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getHeritageSites({
        search: search.trim() || undefined,
        district: district || undefined,
        category_id: categoryId ? Number(categoryId) : undefined,
        period: period || undefined,
        sort_by: sortBy,
      });
      setSites(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load heritage sites.');
    } finally {
      setLoading(false);
    }
  }, [search, district, categoryId, period, sortBy]);

  useEffect(() => {
    const timer = setTimeout(fetchSites, 200);
    return () => clearTimeout(timer);
  }, [fetchSites]);

  const clearFilters = () => {
    setSearch('');
    setDistrict('');
    setCategoryId('');
    setPeriod('');
    setSortBy('featured');
  };

  const hasActiveFilters = Boolean(search || district || categoryId || period || sortBy !== 'featured');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
          Architectural &amp; Historical Registry
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-espresso-950 sm:text-5xl">
          Heritage Site Explorer
        </h1>
        <p className="mt-3 text-base text-espresso-700">
          Search and filter documented heritage monuments across Karnataka by district, historical
          period, or architectural category. Sample entries are clearly labeled for demonstration.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-8 rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="lg:col-span-2">
            <label htmlFor="heritage-search" className="block text-xs font-semibold text-espresso-700 mb-1.5">
              Search by Site Name or Keyword
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
              <input
                id="heritage-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g., Mysore Palace, Hampi, Hoysala..."
                className="w-full rounded-xl border border-ivory-300 bg-ivory-50/50 py-2.5 pl-9 pr-3 text-sm text-espresso-900 placeholder:text-espresso-400 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* District */}
          <div>
            <label htmlFor="heritage-district" className="block text-xs font-semibold text-espresso-700 mb-1.5">
              District
            </label>
            <select
              id="heritage-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50/50 px-3 py-2.5 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Districts</option>
              {filters.districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label htmlFor="heritage-category" className="block text-xs font-semibold text-espresso-700 mb-1.5">
              Category
            </label>
            <select
              id="heritage-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50/50 px-3 py-2.5 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Categories</option>
              {filters.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label htmlFor="heritage-sort" className="block text-xs font-semibold text-espresso-700 mb-1.5">
              Sort Results
            </label>
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
              <select
                id="heritage-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-ivory-50/50 py-2.5 pl-9 pr-3 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              >
                <option value="featured">Featured First</option>
                <option value="name_asc">Name (A – Z)</option>
                <option value="name_desc">Name (Z – A)</option>
                <option value="district">District</option>
                <option value="newest">Recently Added</option>
              </select>
            </div>
          </div>
        </div>

        {/* Period Filter + Clear */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ivory-200 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-700">
              <Filter className="h-3.5 w-3.5 text-terracotta-600" />
              Historical Period:
            </span>
            <select
              aria-label="Historical Period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-medium text-espresso-900 focus:border-terracotta-500 focus:outline-none"
            >
              <option value="">All Historical Periods</option>
              {filters.periods.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-espresso-600">
              Showing <strong className="text-espresso-950">{sites.length}</strong> heritage{' '}
              {sites.length === 1 ? 'site' : 'sites'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 px-3 py-1.5 text-xs font-semibold text-terracotta-700 hover:bg-terracotta-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-10">
        {loading ? (
          <LoadingSpinner label="Searching heritage sites..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={fetchSites} />
        ) : sites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ivory-400 bg-white px-6 py-16 text-center">
            <p className="font-display text-2xl font-bold text-espresso-900">
              No matching heritage sites found
            </p>
            <p className="mt-2 text-sm text-espresso-600">
              Try adjusting your search keywords or resetting the district and historical period filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-terracotta-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-700"
            >
              Show All Heritage Sites
            </button>
          </div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <HeritageCard key={site.id} site={site} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
