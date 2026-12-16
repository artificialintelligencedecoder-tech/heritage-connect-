import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { api } from '../services/api';
import type {
  CategoryType,
  CulturalCategory,
  CulturalEvent,
  DigitalArchive,
  HeritageSite,
  MediaType,
} from '../types';
import { ErrorBanner } from './Feedback';

function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-950/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-ivory-300 bg-white p-6 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ivory-200 pb-3.5">
          <h2 className="font-display text-2xl font-bold text-espresso-950">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-espresso-600 hover:bg-ivory-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function HeritageFormModal({
  initial,
  categories,
  onClose,
  onSaved,
}: {
  initial?: HeritageSite | null;
  categories: CulturalCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const heritageCats = categories.filter((c) => c.category_type === 'heritage');
  const [name, setName] = useState(initial?.name || '');
  const [shortSummary, setShortSummary] = useState(initial?.short_summary || '');
  const [historicalDesc, setHistoricalDesc] = useState(initial?.historical_description || '');
  const [location, setLocation] = useState(initial?.location || '');
  const [district, setDistrict] = useState(initial?.district || '');
  const [stateName, setStateName] = useState(initial?.state || 'Karnataka');
  const [period, setPeriod] = useState(initial?.historical_period || '');
  const [archSig, setArchSig] = useState(initial?.architectural_significance || '');
  const [cultImp, setCultImp] = useState(initial?.cultural_importance || '');
  const [openingHours, setOpeningHours] = useState(initial?.opening_hours || '');
  const [lat, setLat] = useState(String(initial?.latitude ?? 12.9716));
  const [lng, setLng] = useState(String(initial?.longitude ?? 77.5946));
  const [refs, setRefs] = useState(initial?.references_sources || '');
  const [imageUrl, setImageUrl] = useState(initial?.image_url || '/images/hero-hampi.jpg');
  const [categoryId, setCategoryId] = useState(
    String(initial?.category_id || heritageCats[0]?.id || '')
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(initial?.is_featured));
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (file?: File) => {
    if (!file) return;
    setUploadingImg(true);
    setError(null);
    try {
      const res = await api.uploadAdminImage('heritage', file);
      setImageUrl(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name,
        short_summary: shortSummary,
        historical_description: historicalDesc,
        location,
        district,
        state: stateName,
        historical_period: period,
        architectural_significance: archSig,
        cultural_importance: cultImp,
        opening_hours: openingHours || null,
        latitude: Number(lat),
        longitude: Number(lng),
        references_sources: refs,
        image_url: imageUrl,
        is_featured: isFeatured,
        is_demo_data: initial ? initial.is_demo_data : false,
        category_id: Number(categoryId),
      };
      if (initial) {
        await api.updateHeritageSite(initial.id, payload);
      } else {
        await api.createHeritageSite(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save heritage site.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame
      title={initial ? `Edit: ${initial.name}` : 'Add Heritage Site'}
      onClose={onClose}
    >
      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="font-semibold text-espresso-800 block mb-1">Site Name *</label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Category *</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            >
              {heritageCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Historical Period *</label>
            <input
              required
              minLength={2}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g., 14th Century CE"
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Location *</label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">District *</label>
            <input
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">State *</label>
            <input
              required
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Opening Hours</label>
            <input
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Latitude *</label>
            <input
              required
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Longitude *</label>
            <input
              required
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold text-espresso-800 block mb-1">Short Summary *</label>
          <input
            required
            minLength={10}
            value={shortSummary}
            onChange={(e) => setShortSummary(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="font-semibold text-espresso-800 block mb-1">
            Historical Description *
          </label>
          <textarea
            required
            minLength={20}
            rows={3}
            value={historicalDesc}
            onChange={(e) => setHistoricalDesc(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">
              Architectural Significance *
            </label>
            <textarea
              required
              minLength={10}
              rows={2}
              value={archSig}
              onChange={(e) => setArchSig(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">
              Cultural Importance *
            </label>
            <textarea
              required
              minLength={10}
              rows={2}
              value={cultImp}
              onChange={(e) => setCultImp(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold text-espresso-800 block mb-1">
            References &amp; Historical Sources *
          </label>
          <input
            required
            minLength={5}
            value={refs}
            onChange={(e) => setRefs(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 items-end">
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Image Path / URL *</label>
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ivory-400 bg-ivory-50 px-3 py-2 text-xs font-semibold text-espresso-800 hover:bg-ivory-100">
            <Upload className="h-4 w-4 text-terracotta-600" />
            {uploadingImg ? 'Uploading...' : 'Upload Photograph'}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => handleImageUpload(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-espresso-800 pt-1">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="rounded border-ivory-400 text-terracotta-600"
          />
          Feature this site on Home Page
        </label>

        <div className="flex justify-end gap-3 border-t border-ivory-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Heritage Site'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function EventFormModal({
  initial,
  categories,
  onClose,
  onSaved,
}: {
  initial?: CulturalEvent | null;
  categories: CulturalCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const eventCats = categories.filter((c) => c.category_type === 'event');
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [eventDate, setEventDate] = useState(initial?.event_date || '');
  const [endDate, setEndDate] = useState(initial?.end_date || '');
  const [location, setLocation] = useState(initial?.location || '');
  const [district, setDistrict] = useState(initial?.district || 'Bengaluru Urban');
  const [significance, setSignificance] = useState(initial?.cultural_significance || '');
  const [organizer, setOrganizer] = useState(initial?.organizer_info || '');
  const [imageUrl, setImageUrl] = useState(initial?.image_url || '/images/event-dasara.jpg');
  const [categoryId, setCategoryId] = useState(
    String(initial?.category_id || eventCats[0]?.id || '')
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePosterUpload = async (file?: File) => {
    if (!file) return;
    try {
      const res = await api.uploadAdminImage('events', file);
      setImageUrl(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Poster upload failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name,
        description,
        event_date: eventDate,
        end_date: endDate || null,
        location,
        district,
        cultural_significance: significance,
        organizer_info: organizer || null,
        image_url: imageUrl,
        category_id: Number(categoryId),
        is_demo_data: initial ? initial.is_demo_data : false,
      };
      if (initial) {
        await api.updateEvent(initial.id, payload);
      } else {
        await api.createEvent(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save cultural event.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame
      title={initial ? `Edit Event: ${initial.name}` : 'Add Cultural Event'}
      onClose={onClose}
    >
      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="font-semibold text-espresso-800 block mb-1">Event Name *</label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Category *</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            >
              {eventCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">District *</label>
            <input
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Start Date *</label>
            <input
              required
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Location / Venue *</label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Organizer Info</label>
            <input
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold text-espresso-800 block mb-1">Description *</label>
          <textarea
            required
            minLength={15}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="font-semibold text-espresso-800 block mb-1">
            Cultural Significance *
          </label>
          <textarea
            required
            minLength={10}
            rows={2}
            value={significance}
            onChange={(e) => setSignificance(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 items-end">
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Poster Image URL *</label>
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ivory-400 bg-ivory-50 px-3 py-2 text-xs font-semibold">
            <Upload className="h-4 w-4 text-terracotta-600" />
            Upload Event Poster
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => handlePosterUpload(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-ivory-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Event'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function ArchiveEditModal({
  initial,
  categories,
  onClose,
  onSaved,
}: {
  initial: DigitalArchive;
  categories: CulturalCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const archiveCats = categories.filter((c) => c.category_type === 'archive');
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [period, setPeriod] = useState(initial.approximate_period || '');
  const [contributor, setContributor] = useState(initial.contributor_name);
  const [attribution, setAttribution] = useState(initial.attribution_copyright);
  const [location, setLocation] = useState(initial.location);
  const [sourceRef, setSourceRef] = useState(initial.source_reference);
  const [categoryId, setCategoryId] = useState(String(initial.category_id));
  const [mediaType, setMediaType] = useState<MediaType>(initial.media_type);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.updateArchive(initial.id, {
        title,
        description,
        approximate_period: period || null,
        contributor_name: contributor,
        attribution_copyright: attribution,
        location,
        source_reference: sourceRef,
        category_id: Number(categoryId),
        media_type: mediaType,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame title="Edit Digital Archive Record" onClose={onClose}>
      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
        <div>
          <label className="font-semibold text-espresso-800 block mb-1">Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            >
              {archiveCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Media Type *</label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as MediaType)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            >
              <option value="image">Image</option>
              <option value="document">Document</option>
              <option value="artwork">Artwork</option>
              <option value="audio">Audio</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Contributor *</label>
            <input
              required
              value={contributor}
              onChange={(e) => setContributor(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Approx. Period</label>
            <input
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Location *</label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Source Reference *</label>
            <input
              required
              value={sourceRef}
              onChange={(e) => setSourceRef(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="font-semibold text-espresso-800 block mb-1">
            Attribution &amp; Copyright *
          </label>
          <input
            required
            value={attribution}
            onChange={(e) => setAttribution(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-espresso-800 block mb-1">Description *</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex justify-end gap-3 border-t border-ivory-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-semibold text-white"
          >
            {saving ? 'Updating...' : 'Update Archive'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function CategoryFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: CulturalCategory | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [catType, setCatType] = useState<CategoryType>(initial?.category_type || 'heritage');
  const [description, setDescription] = useState(initial?.description || '');
  const [significance, setSignificance] = useState(initial?.cultural_significance || '');
  const [regionFocus, setRegionFocus] = useState(initial?.region_focus || '');
  const [imageUrl, setImageUrl] = useState(initial?.image_url || '/images/hero-hampi.jpg');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name,
        category_type: catType,
        description,
        cultural_significance: significance || null,
        region_focus: regionFocus || null,
        image_url: imageUrl,
      };
      if (initial) {
        await api.updateCategory(initial.id, payload);
      } else {
        await api.createCategory(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame
      title={initial ? `Edit Category: ${initial.name}` : 'Add Cultural Category'}
      onClose={onClose}
    >
      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Category Name *</label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Section Type *</label>
            <select
              value={catType}
              onChange={(e) => setCatType(e.target.value as CategoryType)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            >
              <option value="heritage">Heritage Sites</option>
              <option value="event">Cultural Events</option>
              <option value="archive">Digital Archives</option>
              <option value="knowledge">Knowledge Hub</option>
            </select>
          </div>
        </div>
        <div>
          <label className="font-semibold text-espresso-800 block mb-1">Description *</label>
          <textarea
            required
            minLength={10}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Region Focus</label>
            <input
              value={regionFocus}
              onChange={(e) => setRegionFocus(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-espresso-800 block mb-1">Cover Image URL</label>
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="font-semibold text-espresso-800 block mb-1">
            Cultural Significance
          </label>
          <textarea
            rows={2}
            value={significance}
            onChange={(e) => setSignificance(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex justify-end gap-3 border-t border-ivory-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-terracotta-600 px-5 py-2 text-xs font-semibold text-white"
          >
            {saving ? 'Saving...' : 'Save Category'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
