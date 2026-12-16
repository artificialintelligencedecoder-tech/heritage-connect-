import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileUp, Info, Send, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import type { CommunitySubmissionReceipt } from '../types';
import { ErrorBanner } from '../components/Feedback';
import { formatDateTime } from '../utils/formatters';

const DEFAULT_CATEGORIES = [
  'Undocumented Heritage Site',
  'Historical Photograph',
  'Local Cultural Story',
  'Traditional Practice',
  'Upcoming Cultural Event',
];

export function ContributePage() {
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [contributorName, setContributorName] = useState('');
  const [email, setEmail] = useState('');
  const [submissionCategory, setSubmissionCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CommunitySubmissionReceipt | null>(null);

  useEffect(() => {
    api
      .getSubmissionCategories()
      .then((cats) => {
        if (cats.length > 0) {
          setCategories(cats);
          setSubmissionCategory(cats[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append('contributor_name', contributorName.trim());
      fd.append('email', email.trim());
      fd.append('submission_category', submissionCategory);
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('location', location.trim());
      if (attachment) {
        fd.append('attachment', attachment);
      }

      const res = await api.submitContribution(fd);
      setReceipt(res);
      setContributorName('');
      setEmail('');
      setTitle('');
      setDescription('');
      setLocation('');
      setAttachment(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit contribution.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-5">
        {/* Left Info Column */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-700">
              Participatory Preservation
            </p>
            <h1 className="font-display mt-2 text-4xl font-bold text-espresso-950">
              Community Contribution Portal
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-espresso-700">
              Help document local history before it fades. Students, historians, elders, and
              citizens can contribute leads on undocumented sites, historical photographs, oral
              stories, traditional practices, and upcoming cultural gatherings.
            </p>
          </div>

          <div className="rounded-2xl border border-gold-300 bg-gold-50 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-terracotta-700 mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-bold text-espresso-950">
                  Editorial Verification Policy
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-espresso-700">
                  All community submissions enter a <strong>pending-review</strong> state and are
                  never published automatically. Our curatorial team verifies historical details,
                  location accuracy, and contributor attribution prior to archiving.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ivory-300 bg-white p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-espresso-950 flex items-center gap-2">
              <Info className="h-4 w-4 text-terracotta-600" />
              What You Can Contribute
            </h3>
            <ul className="space-y-2 text-xs text-espresso-700">
              <li>&bull; Undocumented stepwells, hero stones (Veeragallu), or local shrines</li>
              <li>&bull; Historical family or civic photographs with dates &amp; context</li>
              <li>&bull; Local cultural stories, folk ballads, and oral histories</li>
              <li>&bull; Traditional artisan practices, recipes, or seasonal customs</li>
              <li>&bull; Verified notices for upcoming community cultural festivals</li>
            </ul>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-3">
          {receipt ? (
            <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-heritage">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="font-display mt-4 text-3xl font-bold text-espresso-950">
                Submission Recorded for Review
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-espresso-700">{receipt.message}</p>

              <dl className="mt-6 space-y-3 rounded-2xl border border-ivory-200 bg-ivory-50 p-5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-espresso-600">Reference ID</dt>
                  <dd className="font-mono font-bold text-espresso-950">#{receipt.id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-espresso-600">Title</dt>
                  <dd className="font-medium text-espresso-950 text-right">{receipt.title}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-espresso-600">Category</dt>
                  <dd className="font-medium text-espresso-950">{receipt.submission_category}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-espresso-600">Current Status</dt>
                  <dd className="rounded-full bg-gold-100 px-2.5 py-0.5 font-semibold uppercase text-gold-700">
                    {receipt.status}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-espresso-600">Submitted At</dt>
                  <dd className="text-espresso-800">{formatDateTime(receipt.created_at)}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="mt-6 rounded-xl bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-terracotta-700"
              >
                Submit Another Contribution
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-ivory-300 bg-white p-6 sm:p-8 shadow-heritage space-y-5"
            >
              <h2 className="font-display text-2xl font-bold text-espresso-950 border-b border-ivory-200 pb-3">
                Submit Cultural Heritage Material
              </h2>

              {error && <ErrorBanner message={error} />}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contrib-name"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Contributor Name *
                  </label>
                  <input
                    id="contrib-name"
                    required
                    minLength={2}
                    value={contributorName}
                    onChange={(e) => setContributorName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contrib-email"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contrib-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.org"
                    className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contrib-category"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Submission Category *
                  </label>
                  <select
                    id="contrib-category"
                    value={submissionCategory}
                    onChange={(e) => setSubmissionCategory(e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contrib-location"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Location / District *
                  </label>
                  <input
                    id="contrib-location"
                    required
                    minLength={2}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Town, Taluk, District"
                    className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contrib-title"
                  className="block text-xs font-semibold text-espresso-800 mb-1.5"
                >
                  Title *
                </label>
                <input
                  id="contrib-title"
                  required
                  minLength={3}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Concise title describing your submission"
                  className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contrib-description"
                  className="block text-xs font-semibold text-espresso-800 mb-1.5"
                >
                  Detailed Description &amp; Historical Context *
                </label>
                <textarea
                  id="contrib-description"
                  required
                  minLength={15}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share historical background, approximate era, cultural significance, or source attribution (minimum 15 characters)..."
                  className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contrib-attachment"
                  className="block text-xs font-semibold text-espresso-800 mb-1.5"
                >
                  Upload Attachment (Optional: JPG, PNG, WEBP, PDF, TXT up to 8 MB)
                </label>
                <label
                  htmlFor="contrib-attachment"
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ivory-400 bg-ivory-50/60 px-4 py-3 text-xs text-espresso-700 hover:border-terracotta-400 hover:bg-terracotta-50/30"
                >
                  <FileUp className="h-5 w-5 shrink-0 text-terracotta-600" />
                  <span className="truncate">
                    {attachment ? `Selected: ${attachment.name}` : 'Choose a photograph or document'}
                  </span>
                  <input
                    id="contrib-attachment"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.md"
                    onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-terracotta-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting for Review...' : 'Submit for Editorial Verification'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
