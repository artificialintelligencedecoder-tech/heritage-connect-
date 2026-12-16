import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Landmark, LogIn, LogOut, Menu, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/heritage', label: 'Explore Heritage' },
  { to: '/events', label: 'Cultural Events' },
  { to: '/archives', label: 'Digital Archives' },
  { to: '/knowledge', label: 'Knowledge Hub' },
  { to: '/map', label: 'Heritage Map' },
  { to: '/contribute', label: 'Community Contributions' },
  { to: '/about', label: 'About Us' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-300/80 bg-ivory-50/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group shrink-0" onClick={() => setMobileOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-terracotta-600 to-espresso-900 text-ivory-50 shadow-sm transition-transform group-hover:scale-105">
            <Landmark className="h-5 w-5 text-gold-200" />
          </div>
          <div>
            <span className="font-display block text-lg font-bold tracking-wide text-espresso-950 leading-none">
              HERITAGE CONNECT
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-terracotta-700 mt-1">
              Digital Cultural Archive
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-terracotta-50 text-terracotta-700 font-semibold'
                    : 'text-espresso-700 hover:bg-ivory-200/70 hover:text-espresso-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth / Admin Actions */}
        <div className="hidden xl:flex items-center gap-2.5 shrink-0">
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'border-espresso-900 bg-espresso-900 text-ivory-50'
                    : 'border-gold-400 bg-gold-50 text-espresso-900 hover:bg-gold-100'
                }`
              }
            >
              <ShieldCheck className="h-3.5 w-3.5 text-terracotta-600" />
              Admin Dashboard
            </NavLink>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <div className="hidden 2xl:flex items-center gap-1.5 rounded-full bg-ivory-200/70 px-3 py-1 text-xs text-espresso-800">
                <UserIcon className="h-3.5 w-3.5 text-terracotta-600" />
                <span className="max-w-[120px] truncate font-medium">{user.full_name}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-espresso-800 transition hover:border-terracotta-300 hover:text-terracotta-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-espresso-900 px-4 py-2 text-xs font-semibold text-ivory-50 shadow-sm transition hover:bg-terracotta-700"
            >
              <LogIn className="h-3.5 w-3.5" />
              Login
            </Link>
          )}
        </div>

        {/* Mobile/Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="xl:hidden inline-flex items-center justify-center rounded-lg border border-ivory-300 p-2 text-espresso-800 hover:bg-ivory-200"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-ivory-300 bg-ivory-50 px-4 py-4 shadow-lg">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-terracotta-100/70 text-terracotta-800 font-semibold'
                      : 'text-espresso-800 hover:bg-ivory-200/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="my-2 border-t border-ivory-300 pt-3 flex flex-col gap-2">
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold-100 border border-gold-400 px-4 py-2.5 text-sm font-semibold text-espresso-900"
                >
                  <ShieldCheck className="h-4 w-4 text-terracotta-700" />
                  Admin Dashboard
                </Link>
              )}

              {isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-espresso-300 bg-white px-4 py-2.5 text-sm font-semibold text-espresso-900"
                >
                  <LogOut className="h-4 w-4" />
                  Logout ({user.full_name.split(' ')[0]})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-espresso-900 px-4 py-2.5 text-sm font-semibold text-ivory-50"
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
