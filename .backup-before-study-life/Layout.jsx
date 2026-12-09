import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../auth-context.jsx';

const navLinks = [
  { to: '/', label: 'Home', match: (p) => p === '/' },
  { to: '/discover', label: 'Discover Startups', match: (p) => p === '/discover' || p.startsWith('/startups/') },
  { to: '/investors', label: 'For Investors', match: (p) => p === '/investors' || p.startsWith('/investors/') },
  { to: '/founders', label: 'For Founders', match: (p) => p === '/founders' || p.startsWith('/founders/') },
  { to: '/mentors', label: 'For Mentors', match: (p) => p === '/mentors' || p.startsWith('/mentors/') },
  { to: '/opportunities', label: 'Opportunities', match: (p) => p === '/opportunities' || p.startsWith('/opportunities/') },
  { to: '/experts', label: 'Experts', match: (p) => p === '/experts' || p.startsWith('/experts/') },
  { to: '/insights', label: 'Insights', match: (p) => p === '/insights' || p.startsWith('/insights/') },
  { to: '/about', label: 'About Us', match: (p) => p === '/about' },
];

export function BrandLogo() {
  return (
    <Link className="sl-logo" to="/">
      <span className="sl-logo-mark" aria-hidden="true">S</span>
      <span>STUDLYF</span>
    </Link>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sl-header">
      <div className="sl-container sl-header-inner">
        <BrandLogo />
        <nav className="sl-nav" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={() => (item.match(location.pathname) ? 'active' : undefined)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sl-header-actions">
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
  );
}

export function Footer() {
  return (
    <footer className="sl-footer">
      <div className="sl-container">
        <div className="sl-footer-grid">
          <div>
            <BrandLogo />
            <p style={{ marginTop: 14, maxWidth: 320, fontSize: 14 }}>
              Where India’s Startup Ecosystem Connects. Built for student founders, startups, mentors, investors, and professionals.
            </p>
          </div>
          <div>
            <h4>Ecosystem</h4>
            <div className="sl-footer-links">
              <Link to="/discover">Discover Startups</Link>
              <Link to="/investors">Investors</Link>
              <Link to="/founders">Founders</Link>
              <Link to="/mentors">Mentors</Link>
            </div>
          </div>
          <div>
            <h4>Resources</h4>
            <div className="sl-footer-links">
              <Link to="/opportunities">Opportunities</Link>
              <Link to="/experts">Experts</Link>
              <Link to="/insights">Insights</Link>
              <Link to="/about">About Us</Link>
            </div>
          </div>
          <div>
            <h4>Account & Legal</h4>
            <div className="sl-footer-links">
              <Link to="/login">Sign In</Link>
              <Link to="/signup">Get Started</Link>
              <Link to="/about">Privacy Policy</Link>
              <Link to="/about">Terms and Conditions</Link>
            </div>
          </div>
        </div>
        <div className="sl-footer-bottom">
          <span>© {new Date().getFullYear()} STUDLYF. Where India’s Startup Ecosystem Connects.</span>
          <span>Indigo · Navy · White Design System</span>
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
