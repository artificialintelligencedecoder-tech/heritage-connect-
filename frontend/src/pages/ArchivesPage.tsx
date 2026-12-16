import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Copyright,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  MapPin,
  Music,
  Palette,
  Search,
  Upload,
  User,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import type { CulturalCategory, DigitalArchive, MediaType } from '../types';
import { DemoBadge, ErrorBanner, LoadingSpinner } from '../components/Feedback';
import { formatBytes } from '../utils/formatters';

const MEDIA_BADGES: Record<MediaType, { label: string; icon: React.ReactNode }> = {
  image: { label: 'Photograph', icon: <ImageIcon className="h-3.5 w-3.5" /> },
  document: { label: 'Document', icon: <FileText className="h-3.5 w-3.5" /> },
  audio: { label: 'Audio / Recording', icon: <Music className="h-3.5 w-3.5" /> },
  artwork: { label: 'Artwork', icon: <Palette className="h-3.5 w-3.5" /> },
};

export function ArchivesPage() {
  const { isAuthenticated } = useAuth();
  const [archives, setArchives] = useState<DigitalArchive[]>([]);
  const [categories, setCategories] = useState<CulturalCategory[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [mediaType, setMediaType] = useState('');
  const [selectedItem, setSelectedItem] = useState<DigitalArchive | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload form state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadPeriod, setUploadPeriod] = useState('');
  const [uploadContributor, setUploadContributor] = useState('');
  const [uploadAttribution, setUploadAttribution] = useState('CC BY-NC-SA 4.0');
  const [uploadLocation, setUploadLocation] = useState('');
  const [uploadSource, setUploadSource] = useState('');
  const [uploadCatId, setUploadCatId] = useState('');
  const [uploadMediaType, setUploadMediaType] = useState<MediaType>('image');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getCategories('archive')
      .then((cats) => {
        setCategories(cats);
        if (cats.length > 0) setUploadCatId(String(cats[0].id));
      })
      .catch(() => {});
  }, []);

  const loadArchives = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getArchives({
        search: search.trim() || undefined,
        category_id: categoryId ? Number(categoryId) : undefined,
        media_type: mediaType || undefined,
      });
      setArchives(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load digital archives.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, mediaType]);

  useEffect(() => {
    const timer = setTimeout(loadArchives, 180);
    return () => clearTimeout(timer);
  }, [loadArchives]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError('Please select an image, PDF, document, or audio file to upload.');
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append('title', uploadTitle);
      fd.append('description', uploadDescription);
      if (uploadPeriod.trim()) fd.append('approximate_period', uploadPeriod.trim());
      fd.append('contributor_name', uploadContributor);
      fd.append('attribution_copyright', uploadAttribution);
      fd.append('location', uploadLocation);
      fd.append('source_reference', uploadSource);
      fd.append('category_id', uploadCatId);
      fd.append('media_type', uploadMediaType);
      fd.append('file', uploadFile);

      await api.uploadArchive(fd);
      setShowUploadModal(false);
      setUploadTitle('');
      setUploadDescription('');
      setUploadPeriod('');
      setUploadContributor('');
      setUploadLocation('');
      setUploadSource('');
      setUploadFile(null);
      await loadArchives();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
            Preservation Repository
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold text-espresso-950 sm:text-5xl">
            Digital Heritage Archives
          </h1>
          <p className="mt-3 text-base text-espresso-700">
            Explore digitized manuscripts, architectural elevations, historic photographs, traditional
            artwork, oral histories, and folk music documentation with preserved attribution.
          </p>
        </div>

        <div>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-700"
            >
              <Upload className="h-4 w-4" />
              Upload to Archive
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-espresso-300 bg-white px-4 py-2.5 text-xs font-semibold text-espresso-900 hover:bg-ivory-100"
            >
              Sign in as Curator / Admin to Upload
            </Link>
          )}
        </div>
      </div>

      {/* Category Navigation Chips */}
      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryId('')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            categoryId === ''
              ? 'bg-espresso-900 text-ivory-50'
              : 'border border-ivory-300 bg-white text-espresso-800 hover:bg-ivory-100'
          }`}
        >
          All Collections
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryId(String(cat.id))}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              categoryId === String(cat.id)
                ? 'bg-espresso-900 text-ivory-50'
                : 'border border-ivory-300 bg-white text-espresso-800 hover:bg-ivory-100'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Media Type Bar */}
      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search archives by title, contributor, location, or source..."
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50/50 py-2.5 pl-9 pr-3 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by media type"
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value)}
          className="rounded-xl border border-ivory-300 bg-ivory-50/50 px-3.5 py-2.5 text-sm text-espresso-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
        >
          <option value="">All Media Formats</option>
          <option value="image">Photographs</option>
          <option value="document">Documents &amp; Blueprints</option>
          <option value="artwork">Traditional Artwork</option>
          <option value="audio">Audio &amp; Folk Recordings</option>
        </select>
      </div>

      {/* Gallery */}
      <div className="mt-10">
        {loading ? (
          <LoadingSpinner label="Retrieving archival records..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={loadArchives} />
        ) : archives.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ivory-400 bg-white py-14 text-center">
            <Archive className="mx-auto h-8 w-8 text-espresso-400" />
            <p className="font-display mt-3 text-2xl font-bold text-espresso-900">
              No archival records found
            </p>
            <p className="mt-1 text-sm text-espresso-600">
              Try selecting a different collection or clearing your search filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {archives.map((item) => {
              const badge = MEDIA_BADGES[item.media_type] || MEDIA_BADGES.image;
              const isPdf = item.media_url.toLowerCase().endsWith('.pdf');
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-heritage"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="relative h-52 w-full overflow-hidden bg-espresso-100 text-left"
                  >
                    {isPdf ? (
                      <div className="flex h-full flex-col items-center justify-center bg-espresso-900 text-ivory-100">
                        <FileText className="h-12 w-12 text-gold-300" />
                        <span className="mt-2 text-xs font-semibold uppercase tracking-wider">
                          PDF Archival Document
                        </span>
                      </div>
                    ) : (
                      <img
                        src={item.media_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-espresso-950/80 px-3 py-1 text-[11px] font-medium text-ivory-50 backdrop-blur-sm">
                      {badge.icon}
                      {badge.label}
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta-700">
                        {item.category?.name || 'Archive Record'}
                      </span>
                      <DemoBadge isDemo={item.is_demo_data} />
                    </div>

                    <h3 className="font-display mt-1.5 text-xl font-bold text-espresso-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-espresso-700">
                      {item.description}
                    </p>

                    <div className="mt-4 space-y-1.5 border-t border-ivory-200 pt-3 text-xs text-espresso-600">
                      <p className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-terracotta-600" />
                        <span>
                          <strong>Contributor:</strong> {item.contributor_name}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Copyright className="h-3.5 w-3.5 text-gold-600" />
                        <span className="truncate">{item.attribution_copyright}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="mt-4 w-full rounded-xl border border-ivory-300 bg-ivory-50 py-2 text-xs font-semibold text-espresso-900 transition hover:border-terracotta-400 hover:bg-terracotta-50 hover:text-terracotta-800"
                    >
                      Inspect Archival Record
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Record Inspection Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-950/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-ivory-300 bg-ivory-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-300 px-6 py-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-700">
                  {selectedItem.category?.name}
                </span>
                <h2 className="font-display text-2xl font-bold text-espresso-950">
                  {selectedItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-2 text-espresso-700 hover:bg-ivory-200"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {selectedItem.media_url.toLowerCase().endsWith('.pdf') ? (
                <div className="rounded-2xl border border-ivory-300 bg-white p-8 text-center">
                  <FileText className="mx-auto h-12 w-12 text-terracotta-600" />
                  <p className="mt-2 text-sm font-semibold text-espresso-900">
                    Archival Document (PDF)
                  </p>
                  <a
                    href={selectedItem.media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-espresso-900 px-4 py-2 text-xs font-semibold text-ivory-50 hover:bg-terracotta-700"
                  >
                    Open Document <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <img
                  src={selectedItem.media_url}
                  alt={selectedItem.title}
                  className="max-h-96 w-full rounded-2xl object-cover border border-ivory-300"
                />
              )}

              <p className="text-sm sm:text-base leading-relaxed text-espresso-800">
                {selectedItem.description}
              </p>

              <dl className="grid gap-4 rounded-2xl border border-ivory-300 bg-white p-5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-espresso-500">
                    Period / Date
                  </dt>
                  <dd className="mt-1 text-sm text-espresso-900">
                    {selectedItem.approximate_period || 'Period not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-espresso-500">
                    Location
                  </dt>
                  <dd className="mt-1 flex items-center gap-1 text-sm text-espresso-900">
                    <MapPin className="h-3.5 w-3.5 text-terracotta-600" />
                    {selectedItem.location}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-espresso-500">
                    Contributor
                  </dt>
                  <dd className="mt-1 text-sm text-espresso-900">{selectedItem.contributor_name}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-espresso-500">
                    Attribution &amp; Copyright
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-espresso-900">
                    {selectedItem.attribution_copyright}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-espresso-500">
                    Source / Reference
                  </dt>
                  <dd className="mt-1 text-sm text-espresso-900">{selectedItem.source_reference}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-espresso-500">
                    File Size
                  </dt>
                  <dd className="mt-1 text-sm text-espresso-900">
                    {formatBytes(selectedItem.file_size_bytes)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal for Authenticated Curators / Admins */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-950/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-ivory-300 bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-200 pb-4">
              <h2 className="font-display text-2xl font-bold text-espresso-950">
                Upload to Digital Heritage Archives
              </h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="rounded-lg p-1.5 text-espresso-600 hover:bg-ivory-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {uploadError && (
              <div className="mt-4">
                <ErrorBanner message={uploadError} />
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Archive Title *
                  </label>
                  <input
                    required
                    minLength={2}
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Archive Category *
                  </label>
                  <select
                    required
                    value={uploadCatId}
                    onChange={(e) => setUploadCatId(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Media Format *
                  </label>
                  <select
                    value={uploadMediaType}
                    onChange={(e) => setUploadMediaType(e.target.value as MediaType)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  >
                    <option value="image">Historical Photograph</option>
                    <option value="document">Document / Manuscript</option>
                    <option value="artwork">Traditional Artwork</option>
                    <option value="audio">Audio / Cultural Recording</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Contributor Name *
                  </label>
                  <input
                    required
                    minLength={2}
                    value={uploadContributor}
                    onChange={(e) => setUploadContributor(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Approximate Period / Date
                  </label>
                  <input
                    value={uploadPeriod}
                    onChange={(e) => setUploadPeriod(e.target.value)}
                    placeholder="e.g., c. 1920 or 18th Century"
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Location *
                  </label>
                  <input
                    required
                    minLength={2}
                    value={uploadLocation}
                    onChange={(e) => setUploadLocation(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Source / Reference *
                  </label>
                  <input
                    required
                    minLength={3}
                    value={uploadSource}
                    onChange={(e) => setUploadSource(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Attribution &amp; Copyright License *
                  </label>
                  <input
                    required
                    minLength={3}
                    value={uploadAttribution}
                    onChange={(e) => setUploadAttribution(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={3}
                    value={uploadDescription}
                    onChange={(e) => setUploadDescription(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Media File (JPG, PNG, WEBP, PDF, TXT, MP3, WAV up to 8 MB) *
                  </label>
                  <input
                    type="file"
                    required
                    accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.md,.mp3,.wav,.ogg"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-dashed border-ivory-400 bg-ivory-50 p-3 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-ivory-200">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold text-espresso-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 disabled:opacity-60"
                >
                  {uploading ? 'Uploading & Verifying...' : 'Publish to Archive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
