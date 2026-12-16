import { Link } from 'react-router-dom';
import { Landmark, Mail, MapPin, Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-espresso-800 bg-espresso-950 text-ivory-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta-600 text-ivory-50">
                <Landmark className="h-5 w-5 text-gold-200" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold tracking-wide text-ivory-50">
                  HERITAGE CONNECT
                </h3>
                <p className="text-[11px] uppercase tracking-[0.16em] text-gold-300">
                  Preserving Living Memory
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ivory-300">
              A centralized digital heritage preservation and cultural information portal documenting
              monuments, festivals, archives, and living intangible traditions for future generations.
            </p>
          </div>

          {/* Explore Links */}
          <div>
            <h4 className="font-display text-base font-semibold tracking-wide text-gold-200">
              Explore Portal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory-300">
              <li>
                <Link to="/heritage" className="hover:text-gold-300 transition-colors">
                  Heritage Site Explorer
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-gold-300 transition-colors">
                  Cultural Events &amp; Festivals
                </Link>
              </li>
              <li>
                <Link to="/archives" className="hover:text-gold-300 transition-colors">
                  Digital Heritage Archives
                </Link>
              </li>
              <li>
                <Link to="/knowledge" className="hover:text-gold-300 transition-colors">
                  Cultural Knowledge Hub
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-gold-300 transition-colors">
                  Interactive Heritage Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Governance */}
          <div>
            <h4 className="font-display text-base font-semibold tracking-wide text-gold-200">
              Participation &amp; Policies
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory-300">
              <li>
                <Link to="/contribute" className="hover:text-gold-300 transition-colors">
                  Community Contribution Portal
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-gold-300 transition-colors">
                  About Us &amp; Mission
                </Link>
              </li>
              <li>
                <Link to="/about#privacy" className="hover:text-gold-300 transition-colors">
                  Privacy Policy &amp; Attribution
                </Link>
              </li>
              <li>
                <Link to="/about#contact" className="hover:text-gold-300 transition-colors">
                  Contact Curatorial Desk
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-gold-300 transition-colors">
                  Curator &amp; Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-base font-semibold tracking-wide text-gold-200">
              Contact &amp; Ethics
            </h4>
            <div className="mt-4 space-y-3 text-sm text-ivory-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-terracotta-400 mt-0.5" />
                <span>Karnataka Cultural &amp; Digital Heritage Initiative, Bengaluru</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-terracotta-400" />
                <a href="mailto:curators@heritageconnect.org" className="hover:text-gold-300">
                  curators@heritageconnect.org
                </a>
              </p>
              <p className="flex items-start gap-2.5 text-xs text-ivory-400">
                <Shield className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" />
                <span>
                  Community submissions enter editorial verification before publication. Demonstration
                  datasets are clearly labeled.
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-espresso-800 pt-8 text-xs text-ivory-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} HERITAGE CONNECT. Open Cultural Preservation Portal.</p>
          <div className="flex gap-6">
            <Link to="/about" className="hover:text-ivory-200">
              About Us
            </Link>
            <Link to="/about#contact" className="hover:text-ivory-200">
              Contact
            </Link>
            <Link to="/about#privacy" className="hover:text-ivory-200">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
