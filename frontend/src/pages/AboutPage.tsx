import { Link } from 'react-router-dom';
import { BookOpen, Globe, Landmark, Mail, Shield, Users } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-espresso-900 to-terracotta-900 p-8 sm:p-12 text-ivory-50 shadow-heritage-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
          About HERITAGE CONNECT
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">
          Preserving Our Past, Connecting Our Future.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-ivory-200">
          HERITAGE CONNECT is an open digital cultural preservation portal built to unify tangible
          architectural monuments, living festivals, archival manuscripts, and intangible regional
          traditions in a modern, accessible platform.
        </p>
      </section>

      {/* Mission Pillars */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
          <Landmark className="h-7 w-7 text-terracotta-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-espresso-950">
            Document &amp; Digitize
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-espresso-700">
            Maintain structured historical dossiers, verified coordinates, architectural notes, and
            attributed archival media for regional monuments.
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
          <Users className="h-7 w-7 text-terracotta-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-espresso-950">
            Community Stewardship
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-espresso-700">
            Empower citizens, local historians, and students to contribute stories and photographs
            through an accountable editorial review workflow.
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
          <BookOpen className="h-7 w-7 text-terracotta-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-espresso-950">
            Living Knowledge
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-espresso-700">
            Safeguard intangible cultural heritage including folk theatre, textiles, cuisines,
            handicrafts, and regional literary traditions.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="rounded-2xl border border-ivory-300 bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-espresso-950">
          Contact Curatorial Desk
        </h2>
        <p className="mt-2 text-sm text-espresso-700">
          For archival collaborations, institutional corrections, or copyright attribution requests,
          reach out to our editorial team:
        </p>
        <div className="mt-4 flex flex-wrap gap-6 text-sm font-medium text-espresso-900">
          <span className="inline-flex items-center gap-2">
            <Mail className="h-4 w-4 text-terracotta-600" />
            curators@heritageconnect.org
          </span>
          <span className="inline-flex items-center gap-2">
            <Globe className="h-4 w-4 text-terracotta-600" />
            Karnataka Digital Heritage Demonstration Portal
          </span>
        </div>
      </section>

      {/* Privacy & Attribution Policy */}
      <section id="privacy" className="rounded-2xl border border-ivory-300 bg-ivory-100/70 p-6 sm:p-8">
        <div className="flex items-center gap-2 text-espresso-950">
          <Shield className="h-5 w-5 text-terracotta-700" />
          <h2 className="font-display text-2xl font-bold">
            Privacy Policy &amp; Archival Attribution
          </h2>
        </div>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-espresso-700">
          <p>
            <strong>Contributor Privacy:</strong> Email addresses collected in the Community
            Contribution Portal are used strictly for editorial follow-up and verification, and are
            never displayed publicly on heritage or archive pages.
          </p>
          <p>
            <strong>Editorial Moderation:</strong> Every community submission enters a pending-review
            queue and requires administrator verification before any record is created or published.
          </p>
          <p>
            <strong>Demonstration Data Transparency:</strong> Pre-populated monuments, events, and
            archival entries are labeled with a <em>Demo Entry</em> badge and compiled from
            established historical references (such as UNESCO, ASI, and Karnataka Tourism records).
          </p>
        </div>
        <div className="mt-5">
          <Link
            to="/contribute"
            className="inline-flex items-center rounded-xl bg-espresso-900 px-5 py-2.5 text-xs font-semibold text-ivory-50 hover:bg-terracotta-700"
          >
            Contribute a Record
          </Link>
        </div>
      </section>
    </div>
  );
}
