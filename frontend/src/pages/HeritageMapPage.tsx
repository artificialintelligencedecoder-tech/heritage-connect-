import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, Compass, MapPin, Search } from 'lucide-react';
import { api } from '../services/api';
import type { HeritageFilters, HeritageSite } from '../types';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

function createCategoryMarkerIcon(categorySlug?: string, isSelected?: boolean) {
  const palette: Record<string, string> = {
    'unesco-world-heritage': '#B8892D',
    'royal-palaces': '#A84226',
    'temple-architecture': '#C45333',
    'deccan-sultanate-monuments': '#4F392A',
    'rock-cut-cave-heritage': '#7D5F46',
  };
  const color = (categorySlug && palette[categorySlug]) || '#C45333';
  const size = isSelected ? 22 : 16;

  return L.divIcon({
    className: 'custom-heritage-marker',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      background:${color};
      border:3px solid #FCF9F4;
      border-radius:9999px;
      box-shadow:0 4px 12px rgba(42,29,21,0.45);
      transform: translate(-50%, -50%);
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function MapViewportSync({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

export function HeritageMapPage() {
  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get('site');

  const [sites, setSites] = useState<HeritageSite[]>([]);
  const [filters, setFilters] = useState<HeritageFilters>({
    districts: [],
    periods: [],
    categories: [],
  });
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedSite, setSelectedSite] = useState<HeritageSite | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getHeritageSites(), api.getHeritageFilters()])
      .then(([sitesData, filtersData]) => {
        setSites(sitesData);
        setFilters(filtersData);
        if (initialSlug) {
          const found = sitesData.find((s) => s.slug === initialSlug);
          if (found) setSelectedSite(found);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load map data.'))
      .finally(() => setLoading(false));
  }, [initialSlug]);

  const filteredSites = useMemo(() => {
    return sites.filter((s) => {
      if (district && s.district !== district) return false;
      if (categoryId && s.category_id !== Number(categoryId)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matches =
          s.name.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [sites, district, categoryId, search]);

  const mapCenter: [number, number] = selectedSite
    ? [selectedSite.latitude, selectedSite.longitude]
    : [14.52, 76.15];
  const mapZoom = selectedSite ? 10 : 7;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
            Geospatial Cultural Atlas
          </p>
          <h1 className="font-display mt-1.5 text-4xl font-bold text-espresso-950 sm:text-5xl">
            Interactive Heritage Map
          </h1>
          <p className="mt-2 text-sm text-espresso-700">
            Explore Karnataka&apos;s monuments powered by OpenStreetMap &amp; Leaflet. Filter by
            category or location and click any marker to inspect its dossier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-espresso-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#B8892D]" /> UNESCO Heritage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#A84226]" /> Royal Palaces
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#C45333]" /> Temples
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#4F392A]" /> Sultanate
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-sm md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search location, district, or monument..."
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50/50 py-2.5 pl-9 pr-3 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter map by district"
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value);
            setSelectedSite(null);
          }}
          className="rounded-xl border border-ivory-300 bg-ivory-50/50 px-3 py-2.5 text-sm focus:border-terracotta-500 focus:outline-none"
        >
          <option value="">All Districts</option>
          {filters.districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter map by heritage category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setSelectedSite(null);
          }}
          className="rounded-xl border border-ivory-300 bg-ivory-50/50 px-3 py-2.5 text-sm focus:border-terracotta-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {filters.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Preparing OpenStreetMap heritage layer..." />
      ) : error ? (
        <div className="mt-6">
          <ErrorBanner message={error} />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Sidebar list */}
          <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1 lg:col-span-1">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-espresso-500 px-1">
              <span>{filteredSites.length} Locations Mapped</span>
              {selectedSite && (
                <button
                  type="button"
                  onClick={() => setSelectedSite(null)}
                  className="text-terracotta-700 hover:underline"
                >
                  Reset Zoom
                </button>
              )}
            </div>

            {filteredSites.map((site) => (
              <div
                key={site.id}
                onClick={() => setSelectedSite(site)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedSite(site)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selectedSite?.id === site.id
                    ? 'border-terracotta-500 bg-terracotta-50/70 shadow-sm'
                    : 'border-ivory-300 bg-white hover:border-terracotta-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta-700">
                      {site.category?.name}
                    </span>
                    <h2 className="font-display text-lg font-bold text-espresso-950">{site.name}</h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-espresso-600">
                      <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
                      {site.district}, {site.state}
                    </p>
                  </div>
                  <img
                    src={site.image_url}
                    alt={site.name}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-espresso-500">
                    <Compass className="h-3 w-3" />
                    {site.latitude.toFixed(2)}°N, {site.longitude.toFixed(2)}°E
                  </span>
                  <Link
                    to={`/heritage/${site.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 font-semibold text-terracotta-700 hover:underline"
                  >
                    Open Page <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Leaflet Map */}
          <div className="h-[560px] overflow-hidden rounded-3xl border border-ivory-300 bg-white shadow-heritage lg:col-span-2">
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              className="h-full w-full"
              scrollWheelZoom
            >
              <MapViewportSync center={mapCenter} zoom={mapZoom} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredSites.map((site) => (
                <Marker
                  key={site.id}
                  position={[site.latitude, site.longitude]}
                  icon={createCategoryMarkerIcon(
                    site.category?.slug,
                    selectedSite?.id === site.id
                  )}
                  eventHandlers={{
                    click: () => setSelectedSite(site),
                  }}
                >
                  <Popup>
                    <div className="w-56 space-y-2 p-0.5">
                      <img
                        src={site.image_url}
                        alt={site.name}
                        className="h-24 w-full rounded-lg object-cover"
                      />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta-700">
                          {site.category?.name}
                        </p>
                        <h3 className="font-display text-base font-bold text-espresso-950 leading-tight">
                          {site.name}
                        </h3>
                        <p className="text-xs text-espresso-600 mt-0.5">
                          {site.district} &bull; {site.historical_period}
                        </p>
                      </div>
                      <Link
                        to={`/heritage/${site.slug}`}
                        className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-terracotta-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-terracotta-700"
                      >
                        Open Detailed Page <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
}
