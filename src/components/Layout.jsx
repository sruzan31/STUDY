import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useAuth } from '../auth-context.jsx';
import GlobalSearchModal from './GlobalSearchModal.jsx';

const navLinks = [
  {
    to: '/',
    label: 'Home',
    match: (p) => p === '/',
  },
  {
    to: '/discover',
    label: 'Discover Startups',
    match: (p) => p === '/discover' || p.startsWith('/discover/') || p === '/startups' || p.startsWith('/startups/'),
  },
  {
    to: '/investors',
    label: 'Investors',
    match: (p) => p === '/investors' || p.startsWith('/investors/') || p === '/funding' || p.startsWith('/funding/'),
  },
  {
    to: '/founders',
    label: 'Founders',
    match: (p) => p === '/founders' || p.startsWith('/founders/'),
  },
  {
    to: '/mentors',
    label: 'Mentors',
    match: (p) => p === '/mentors' || p.startsWith('/mentors/') || p === '/experts' || p.startsWith('/experts/') || p === '/community',
  },
  {
    to: '/opportunities',
    label: 'Opportunities',
    match: (p) => p === '/opportunities' || p.startsWith('/opportunities/'),
  },
  {
    to: '/about',
    label: 'About',
    match: (p) => p === '/about' || p === '/privacy' || p === '/terms' || p === '/insights' || p.startsWith('/insights/') || p === '/resources' || p.startsWith('/resources/'),
  },
];

export function BrandLogo({ variant = 'dark', height = 24 }) {
  const src = variant === 'light'
    ? '/images/brand/studlyf-logo-white.png'
    : '/images/brand/studlyf-logo.png';
  return (
    <Link className="sl-logo" to="/" aria-label="STUDLYF Home">
      <img
        src={src}
        alt="STUDLYF"
        style={{
          height,
          width: 'auto',
          display: 'block',
          objectFit: 'contain',
        }}
      />
    </Link>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onOpen = () => setSearchOpen(true);
    window.addEventListener('studlyf:open-search', onOpen);
    return () => window.removeEventListener('studlyf:open-search', onOpen);
  }, []);

  return (
    <>
      <header className="sl-header">
        <div className="sl-container sl-header-inner">
          <BrandLogo />
          <nav className="sl-nav" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={() => (item.match(location.pathname) ? 'active' : undefined)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="sl-header-actions">
            <button
              type="button"
              className="sl-icon-btn"
              style={{ width: 38, height: 38 }}
              onClick={() => setSearchOpen(true)}
              aria-label="Global search (Cmd+K)"
              title="Search ecosystem (Cmd+K)"
            >
              <Search size={16} />
            </button>
            {user ? (
              <Link className="sl-btn sl-btn-primary sl-btn-sm" to="/dashboard">
                Dashboard
              </Link>
            ) : (
              <>
                <Link className="sl-btn sl-btn-secondary sl-btn-sm" to="/login">
                  Sign In
                </Link>
                <Link className="sl-btn sl-btn-primary sl-btn-sm" to="/signup">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="sl-mobile-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="sl-mobile-drawer" role="dialog" aria-label="Mobile navigation">
            <button
              type="button"
              className="sl-btn sl-btn-secondary"
              style={{ width: '100%', justifyContent: 'flex-start', marginBottom: 10 }}
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
            >
              <Search size={15} /> Search startups, investors, funding…
            </button>
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={() => (item.match(location.pathname) ? 'active' : undefined)}
              >
                {item.label}
              </NavLink>
            ))}
            <div style={{ display: 'flex', gap: 10, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              {user ? (
                <Link className="sl-btn sl-btn-primary" style={{ flex: 1 }} to="/dashboard">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link className="sl-btn sl-btn-secondary" style={{ flex: 1 }} to="/login">
                    Sign In
                  </Link>
                  <Link className="sl-btn sl-btn-primary" style={{ flex: 1 }} to="/signup">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export function Footer() {
  return (
    <footer className="sl-footer">
      <div className="sl-container">
        <div className="sl-footer-grid">
          <div>
            <BrandLogo variant="light" height={24} />
            <p style={{ marginTop: 14, maxWidth: 320, fontSize: 14 }}>
              Everything you need to discover, build, connect and grow. A global startup, business, innovation and investment ecosystem platform.
            </p>
          </div>
          <div>
            <h4>Ecosystem</h4>
            <div className="sl-footer-links">
              <Link to="/discover">Discover</Link>
              <Link to="/startups">Startups</Link>
              <Link to="/investors">Investors</Link>
              <Link to="/funding">Funding & Grants</Link>
            </div>
          </div>
          <div>
            <h4>Platform</h4>
            <div className="sl-footer-links">
              <Link to="/opportunities">Opportunities & Jobs</Link>
              <Link to="/resources">Knowledge & Case Studies</Link>
              <Link to="/community">Community & Services</Link>
              <Link to="/about">About STUDLYF</Link>
              <Link to="/about#contact">Contact & Help Center</Link>
            </div>
          </div>
          <div>
            <h4>Account & Legal</h4>
            <div className="sl-footer-links">
              <Link to="/login">Sign in</Link>
              <Link to="/signup">Get started</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms & Conditions</Link>
              <Link to="/about#security">Security</Link>
            </div>
          </div>
        </div>
        <div className="sl-footer-bottom">
          <span>© {new Date().getFullYear()} STUDLYF. All rights reserved.</span>
          <span>Startup, Business, Innovation & Investment Ecosystem</span>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
