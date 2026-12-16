import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderTree,
  Landmark,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import type {
  AdminDashboardStats,
  CommunitySubmission,
  CulturalCategory,
  CulturalEvent,
  DigitalArchive,
  HeritageSite,
  SubmissionStatus,
} from '../types';
import { AdminCharts } from '../components/AdminCharts';
import {
  ArchiveEditModal,
  CategoryFormModal,
  EventFormModal,
  HeritageFormModal,
} from '../components/AdminModals';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';
import { formatDate, formatDateTime } from '../utils/formatters';

type AdminTab = 'overview' | 'heritage' | 'events' | 'archives' | 'submissions' | 'categories';

export function AdminDashboardPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [sites, setSites] = useState<HeritageSite[]>([]);
  const [events, setEvents] = useState<CulturalEvent[]>([]);
  const [archives, setArchives] = useState<DigitalArchive[]>([]);
  const [submissions, setSubmissions] = useState<CommunitySubmission[]>([]);
  const [categories, setCategories] = useState<CulturalCategory[]>([]);
  const [subFilter, setSubFilter] = useState<'all' | SubmissionStatus>('all');
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Modals
  const [heritageModal, setHeritageModal] = useState<{ open: boolean; item?: HeritageSite | null }>({
    open: false,
  });
  const [eventModal, setEventModal] = useState<{ open: boolean; item?: CulturalEvent | null }>({
    open: false,
  });
  const [archiveEditItem, setArchiveEditItem] = useState<DigitalArchive | null>(null);
  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    item?: CulturalCategory | null;
  }>({ open: false });

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [statsRes, sitesRes, eventsRes, archivesRes, subsRes, catsRes] = await Promise.all([
        api.getAdminStats(),
        api.getHeritageSites(),
        api.getEvents({ timeline: 'all' }),
        api.getArchives(),
        api.getSubmissions(),
        api.getCategories(),
      ]);
      setStats(statsRes);
      setSites(sitesRes);
      setEvents(eventsRes);
      setArchives(archivesRes);
      setSubmissions(subsRes);
      setCategories(catsRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load administrator dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadAllAdminData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadAllAdminData]);

  const notify = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 4000);
  };

  const handleDeleteSite = async (site: HeritageSite) => {
    if (!window.confirm(`Delete heritage site "${site.name}"?`)) return;
    try {
      await api.deleteHeritageSite(site.id);
      notify(`Deleted "${site.name}".`);
      await loadAllAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDeleteEvent = async (ev: CulturalEvent) => {
    if (!window.confirm(`Delete cultural event "${ev.name}"?`)) return;
    try {
      await api.deleteEvent(ev.id);
      notify(`Deleted event "${ev.name}".`);
      await loadAllAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDeleteArchive = async (arc: DigitalArchive) => {
    if (!window.confirm(`Delete archive item "${arc.title}"?`)) return;
    try {
      await api.deleteArchive(arc.id);
      notify(`Deleted archive record "${arc.title}".`);
      await loadAllAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDeleteCategory = async (cat: CulturalCategory) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.deleteCategory(cat.id);
      notify(`Deleted category "${cat.name}".`);
      await loadAllAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  const handleReviewSubmission = async (sub: CommunitySubmission, status: SubmissionStatus) => {
    try {
      await api.reviewSubmission(sub.id, status, reviewNotes[sub.id] ?? sub.admin_notes ?? '');
      notify(`Submission "${sub.title}" marked as ${status}.`);
      await loadAllAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review update failed.');
    }
  };

  if (authLoading) return <LoadingSpinner label="Verifying administrator session..." />;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-terracotta-200 bg-white p-10 shadow-heritage">
          <ShieldCheck className="mx-auto h-12 w-12 text-terracotta-600" />
          <h1 className="font-display mt-4 text-3xl font-bold text-espresso-950">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-espresso-700">
            {user
              ? `Signed in as ${user.email} (${user.role}). Only administrator accounts may access the management dashboard.`
              : 'Please sign in with an authorized administrator account to manage heritage records and review community submissions.'}
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center rounded-xl bg-espresso-900 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-terracotta-700"
          >
            Go to Portal Login
          </Link>
        </div>
      </div>
    );
  }

  const filteredSubmissions =
    subFilter === 'all' ? submissions : submissions.filter((s) => s.status === subFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-ivory-300 pb-6 md:flex-row md:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
            <ShieldCheck className="h-4 w-4" />
            Curatorial Administration
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-espresso-950 sm:text-4xl">
            HERITAGE CONNECT Admin Dashboard
          </h1>
        </div>
        <div className="text-xs text-espresso-600">
          Signed in as <strong className="text-espresso-950">{user?.full_name}</strong>
        </div>
      </div>

      {actionMsg && (
        <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          {actionMsg}
        </div>
      )}

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} onRetry={loadAllAdminData} />
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Overview & Analytics' },
          { id: 'heritage', label: `Heritage Sites (${sites.length})` },
          { id: 'events', label: `Cultural Events (${events.length})` },
          { id: 'archives', label: `Digital Archives (${archives.length})` },
          {
            id: 'submissions',
            label: `Submissions (${stats?.pending_community_submissions ?? 0} Pending)`,
          },
          { id: 'categories', label: `Categories (${categories.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-espresso-900 text-ivory-50 shadow-sm'
                : 'border border-ivory-300 bg-white text-espresso-800 hover:bg-ivory-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Computing portal metrics and loading database records..." />
      ) : (
        <div className="mt-8">
          {/* TAB 1: OVERVIEW & CHARTS */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-8">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                      Registered Heritage Sites
                    </span>
                    <Landmark className="h-5 w-5 text-terracotta-600" />
                  </div>
                  <p className="font-display mt-3 text-4xl font-bold text-espresso-950">
                    {stats.total_heritage_sites}
                  </p>
                </div>

                <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                      Total Cultural Events
                    </span>
                    <Calendar className="h-5 w-5 text-gold-600" />
                  </div>
                  <p className="font-display mt-3 text-4xl font-bold text-espresso-950">
                    {stats.total_cultural_events}
                  </p>
                </div>

                <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
                      Total Digital Archives
                    </span>
                    <Archive className="h-5 w-5 text-espresso-700" />
                  </div>
                  <p className="font-display mt-3 text-4xl font-bold text-espresso-950">
                    {stats.total_digital_archives}
                  </p>
                </div>

                <div className="rounded-2xl border border-gold-300 bg-gold-50 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                      Pending Submissions
                    </span>
                    <Clock className="h-5 w-5 text-terracotta-600" />
                  </div>
                  <p className="font-display mt-3 text-4xl font-bold text-espresso-950">
                    {stats.pending_community_submissions}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('submissions')}
                    className="mt-2 text-xs font-semibold text-terracotta-700 hover:underline"
                  >
                    Open Review Queue &rarr;
                  </button>
                </div>
              </div>

              <AdminCharts stats={stats} />
            </div>
          )}

          {/* TAB 2: HERITAGE SITES CRUD */}
          {activeTab === 'heritage' && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ivory-200">
                <h2 className="font-display text-2xl font-bold text-espresso-950">
                  Manage Heritage Sites
                </h2>
                <button
                  type="button"
                  onClick={() => setHeritageModal({ open: true, item: null })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700"
                >
                  <Plus className="h-4 w-4" /> Add Heritage Site
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-ivory-200 text-espresso-500 uppercase">
                      <th className="py-3 pr-4">Site</th>
                      <th className="py-3 pr-4">District</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Period</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-100">
                    {sites.map((s) => (
                      <tr key={s.id} className="hover:bg-ivory-50/70">
                        <td className="py-3 pr-4 font-semibold text-espresso-950">
                          <Link to={`/heritage/${s.slug}`} className="hover:text-terracotta-700">
                            {s.name}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-espresso-700">{s.district}</td>
                        <td className="py-3 pr-4 text-espresso-700">{s.category?.name}</td>
                        <td className="py-3 pr-4 text-espresso-600">{s.historical_period}</td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setHeritageModal({ open: true, item: s })}
                            className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-2.5 py-1 text-espresso-800 hover:bg-ivory-100"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSite(s)}
                            className="inline-flex items-center gap-1 rounded-lg border border-terracotta-200 px-2.5 py-1 text-terracotta-700 hover:bg-terracotta-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CULTURAL EVENTS CRUD */}
          {activeTab === 'events' && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ivory-200">
                <h2 className="font-display text-2xl font-bold text-espresso-950">
                  Manage Cultural Events
                </h2>
                <button
                  type="button"
                  onClick={() => setEventModal({ open: true, item: null })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700"
                >
                  <Plus className="h-4 w-4" /> Add Cultural Event
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-ivory-200 text-espresso-500 uppercase">
                      <th className="py-3 pr-4">Event</th>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">District</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-100">
                    {events.map((ev) => (
                      <tr key={ev.id} className="hover:bg-ivory-50/70">
                        <td className="py-3 pr-4 font-semibold text-espresso-950">{ev.name}</td>
                        <td className="py-3 pr-4 text-espresso-700">{formatDate(ev.event_date)}</td>
                        <td className="py-3 pr-4 text-espresso-700">{ev.district}</td>
                        <td className="py-3 pr-4 text-espresso-700">{ev.category?.name}</td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setEventModal({ open: true, item: ev })}
                            className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-2.5 py-1 text-espresso-800 hover:bg-ivory-100"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev)}
                            className="inline-flex items-center gap-1 rounded-lg border border-terracotta-200 px-2.5 py-1 text-terracotta-700 hover:bg-terracotta-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DIGITAL ARCHIVES MANAGEMENT */}
          {activeTab === 'archives' && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ivory-200">
                <h2 className="font-display text-2xl font-bold text-espresso-950">
                  Manage Digital Archives
                </h2>
                <Link
                  to="/archives"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-espresso-900 px-4 py-2 text-xs font-semibold text-ivory-50 hover:bg-terracotta-700"
                >
                  <Plus className="h-4 w-4" /> Upload New Material
                </Link>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-ivory-200 text-espresso-500 uppercase">
                      <th className="py-3 pr-4">Title</th>
                      <th className="py-3 pr-4">Collection</th>
                      <th className="py-3 pr-4">Format</th>
                      <th className="py-3 pr-4">Contributor</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-100">
                    {archives.map((arc) => (
                      <tr key={arc.id} className="hover:bg-ivory-50/70">
                        <td className="py-3 pr-4 font-semibold text-espresso-950">{arc.title}</td>
                        <td className="py-3 pr-4 text-espresso-700">{arc.category?.name}</td>
                        <td className="py-3 pr-4 uppercase text-espresso-600">{arc.media_type}</td>
                        <td className="py-3 pr-4 text-espresso-700">{arc.contributor_name}</td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setArchiveEditItem(arc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-2.5 py-1 text-espresso-800 hover:bg-ivory-100"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteArchive(arc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-terracotta-200 px-2.5 py-1 text-terracotta-700 hover:bg-terracotta-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: COMMUNITY SUBMISSIONS REVIEW */}
          {activeTab === 'submissions' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory-300 bg-white p-4">
                <h2 className="font-display text-2xl font-bold text-espresso-950">
                  Community Submission Review Queue
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setSubFilter(status)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                        subFilter === status
                          ? 'bg-terracotta-600 text-white'
                          : 'bg-ivory-100 text-espresso-800 hover:bg-ivory-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase ${
                            sub.status === 'pending'
                              ? 'bg-gold-100 text-gold-700'
                              : sub.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-terracotta-100 text-terracotta-800'
                          }`}
                        >
                          {sub.status}
                        </span>
                        <span className="text-xs font-semibold text-terracotta-700">
                          {sub.submission_category}
                        </span>
                        <span className="text-xs text-espresso-500">
                          &bull; {formatDateTime(sub.created_at)}
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-2xl font-bold text-espresso-950">
                        {sub.title}
                      </h3>
                      <p className="text-xs text-espresso-600 mt-0.5">
                        Submitted by <strong>{sub.contributor_name}</strong> ({sub.email}) &bull;
                        Location: <strong>{sub.location}</strong>
                      </p>
                    </div>

                    {sub.attachment_url && (
                      <a
                        href={sub.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs font-semibold text-espresso-900 hover:bg-ivory-100"
                      >
                        View Attachment ({sub.attachment_name || 'file'})
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-espresso-800">{sub.description}</p>

                  <div className="flex flex-col gap-3 border-t border-ivory-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <input
                      type="text"
                      placeholder="Optional editorial review notes..."
                      value={reviewNotes[sub.id] ?? sub.admin_notes ?? ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      className="flex-1 rounded-xl border border-ivory-300 bg-ivory-50/50 px-3 py-2 text-xs"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewSubmission(sub, 'approved')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewSubmission(sub, 'rejected')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-700 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-800"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: CATEGORIES MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ivory-200">
                <div className="flex items-center gap-2">
                  <FolderTree className="h-5 w-5 text-terracotta-600" />
                  <h2 className="font-display text-2xl font-bold text-espresso-950">
                    Manage Cultural Categories
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCategoryModal({ open: true, item: null })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700"
                >
                  <Plus className="h-4 w-4" /> Add Category
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-ivory-200 text-espresso-500 uppercase">
                      <th className="py-3 pr-4">Category Name</th>
                      <th className="py-3 pr-4">Section Type</th>
                      <th className="py-3 pr-4">Slug</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-100">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-ivory-50/70">
                        <td className="py-3 pr-4 font-semibold text-espresso-950">{cat.name}</td>
                        <td className="py-3 pr-4 uppercase text-terracotta-700 font-medium">
                          {cat.category_type}
                        </td>
                        <td className="py-3 pr-4 font-mono text-espresso-600">{cat.slug}</td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setCategoryModal({ open: true, item: cat })}
                            className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-2.5 py-1 text-espresso-800 hover:bg-ivory-100"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="inline-flex items-center gap-1 rounded-lg border border-terracotta-200 px-2.5 py-1 text-terracotta-700 hover:bg-terracotta-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {heritageModal.open && (
        <HeritageFormModal
          initial={heritageModal.item}
          categories={categories}
          onClose={() => setHeritageModal({ open: false })}
          onSaved={() => {
            setHeritageModal({ open: false });
            notify('Heritage site record saved.');
            loadAllAdminData();
          }}
        />
      )}

      {eventModal.open && (
        <EventFormModal
          initial={eventModal.item}
          categories={categories}
          onClose={() => setEventModal({ open: false })}
          onSaved={() => {
            setEventModal({ open: false });
            notify('Cultural event saved.');
            loadAllAdminData();
          }}
        />
      )}

      {archiveEditItem && (
        <ArchiveEditModal
          initial={archiveEditItem}
          categories={categories}
          onClose={() => setArchiveEditItem(null)}
          onSaved={() => {
            setArchiveEditItem(null);
            notify('Digital archive metadata updated.');
            loadAllAdminData();
          }}
        />
      )}

      {categoryModal.open && (
        <CategoryFormModal
          initial={categoryModal.item}
          onClose={() => setCategoryModal({ open: false })}
          onSaved={() => {
            setCategoryModal({ open: false });
            notify('Cultural category saved.');
            loadAllAdminData();
          }}
        />
      )}
    </div>
  );
}
