import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Bell, Bookmark, BriefcaseBusiness, Compass, LayoutDashboard,
  Rocket, Sparkles, UserCheck, Users,
} from 'lucide-react';
import { BrandLogo } from '../components/Layout.jsx';
import { useAuth } from '../auth-context.jsx';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { opportunities } from '../data/opportunities.js';
import { experts } from '../data/experts.js';

const roleLabels = {
  founder: { title: 'Founder Workspace', subtitle: 'Manage your company visibility, investor discovery, and ecosystem opportunities.' },
  investor: { title: 'Investor Workspace', subtitle: 'Discover high-conviction Indian startups, save companies, and track sector theses.' },
  student: { title: 'Student Workspace', subtitle: 'Explore verified startup internships, hackathons, and founder learning paths.' },
  expert: { title: 'Expert Workspace', subtitle: 'Review mentorship visibility, ecosystem connections, and startup advisory requests.' },
};

export default function DashboardPage({ initialRole }) {
  const { user } = useAuth();
  const storedRole = typeof window !== 'undefined' ? localStorage.getItem('studlyf_preview_role') : null;
  const storedName = typeof window !== 'undefined' ? localStorage.getItem('studlyf_preview_name') : null;
  const [role, setRole] = useState(initialRole || storedRole || 'founder');
  const [tab, setTab] = useState('overview');
  const [savedIds, setSavedIds] = useState(['zerodha', 'razorpay', 'agnikul-cosmos']);

  const displayName = user?.user_metadata?.full_name || storedName || 'Builder';
  const roleMeta = roleLabels[role] || roleLabels.founder;

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const savedStartups = useMemo(() => startups.filter((s) => savedIds.includes(s.id)), [savedIds]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'startups', label: 'Recommended Startups', icon: Rocket },
    { id: 'saved', label: `Saved (${savedStartups.length})`, icon: Bookmark },
    { id: 'network', label: role === 'investor' ? 'Founders' : 'Investors & Experts', icon: Users },
    { id: 'opportunities', label: 'Opportunities', icon: BriefcaseBusiness },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '260px 1fr', background: 'var(--bg-secondary)' }}>
      {/* Sidebar */}
      <aside style={{ background: 'var(--bg-primary)', borderRight: '1px solid var(--border)', padding: '24px 18px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <BrandLogo />

        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginBottom: 8, paddingLeft: 10 }}>
            Role View
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            aria-label="Select dashboard role"
            style={{ width: '100%', height: 40, padding: '0 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-secondary)', fontWeight: 600, fontSize: 13.5 }}
          >
            <option value="founder">Founder</option>
            <option value="investor">Investor</option>
            <option value="student">Student</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: 0,
                  background: active ? 'var(--soft-blue)' : 'transparent',
                  color: active ? 'var(--blue)' : 'var(--text-secondary)',
                  fontWeight: active ? 600 : 500,
                  fontSize: 14,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', padding: 16, borderRadius: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>Profile Completion</div>
          <div style={{ height: 6, borderRadius: 999, background: '#e2e6f0', marginTop: 8, overflow: 'hidden' }}>
            <div style={{ width: '75%', height: '100%', background: 'var(--blue)', borderRadius: 999 }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>75% complete · Add startup links</div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <header style={{ height: 68, background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="sl-eyebrow" style={{ marginBottom: 0 }}>
              {user ? 'Signed-in Workspace' : 'Preview Workspace'} · {role.toUpperCase()}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/discover" className="sl-btn sl-btn-secondary sl-btn-sm">
              <Compass size={15} /> Discover
            </Link>
            <button type="button" className="sl-icon-btn" style={{ width: 36, height: 36 }} aria-label="Notifications">
              <Bell size={16} />
            </button>
          </div>
        </header>

        <main style={{ padding: 28, maxWidth: 1120 }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 28 }}>Welcome back, {displayName}.</h1>
            <p style={{ marginTop: 4 }}>{roleMeta.title} — {roleMeta.subtitle}</p>
          </div>

          {/* Quick Actions */}
          <div className="sl-grid-3" style={{ marginBottom: 28 }}>
            <div className="sl-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--blue)', fontWeight: 700, fontSize: 14 }}>
                <Rocket size={18} /> Verified Directory
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-display)', marginTop: 8 }}>{startups.length} Startups</div>
              <p style={{ fontSize: 13, marginTop: 4 }}>Explore Indian FinTech, SaaS, EV & SpaceTech leaders.</p>
            </div>
            <div className="sl-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--blue)', fontWeight: 700, fontSize: 14 }}>
                <Bookmark size={18} /> Saved Companies
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-display)', marginTop: 8 }}>{savedStartups.length} Saved</div>
              <p style={{ fontSize: 13, marginTop: 4 }}>Bookmark startups to track milestones and founders.</p>
            </div>
            <div className="sl-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--blue)', fontWeight: 700, fontSize: 14 }}>
                <Sparkles size={18} /> Active Opportunities
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-display)', marginTop: 8 }}>{opportunities.length} Programmes</div>
              <p style={{ fontSize: 13, marginTop: 4 }}>Internships, jobs, incubators, and grants.</p>
            </div>
          </div>

          {(tab === 'overview' || tab === 'startups') && (
            <section style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 20 }}>Recommended Startups</h2>
                <Link to="/discover" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>View all →</Link>
              </div>
              <div className="sl-grid-3">
                {startups.slice(0, 6).map((s) => {
                  const isSaved = savedIds.includes(s.id);
                  return (
                    <article key={s.id} className="sl-card">
                      <div className="sl-card-media">
                        <img src={s.image} alt={s.name} loading="lazy" />
                        <span className="sl-card-badge">{s.industry}</span>
                      </div>
                      <div className="sl-card-body">
                        <h3 className="sl-card-title">{s.name}</h3>
                        <p className="sl-card-desc">{s.description}</p>
                        <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10 }}>
                          <Link to={`/startups/${s.slug}`} className="sl-btn sl-btn-soft sl-btn-sm" style={{ flex: 1 }}>
                            Profile <ArrowRight size={13} />
                          </Link>
                          <button
                            type="button"
                            className={`sl-btn sl-btn-sm ${isSaved ? 'sl-btn-primary' : 'sl-btn-secondary'}`}
                            onClick={() => toggleSave(s.id)}
                          >
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {tab === 'saved' && (
            <section style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 20, marginBottom: 16 }}>Saved Startups</h2>
              {savedStartups.length === 0 ? (
                <div className="sl-card" style={{ padding: 32, textAlign: 'center' }}>
                  <p>No saved startups yet. Explore Recommended Startups to bookmark companies.</p>
                </div>
              ) : (
                <div className="sl-grid-3">
                  {savedStartups.map((s) => (
                    <article key={s.id} className="sl-card">
                      <div className="sl-card-media">
                        <img src={s.image} alt={s.name} />
                      </div>
                      <div className="sl-card-body">
                        <h3 className="sl-card-title">{s.name}</h3>
                        <p className="sl-card-desc">{s.headquarters} · {s.industry}</p>
                        <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => toggleSave(s.id)}>
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {(tab === 'overview' || tab === 'network') && (
            <section style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 20 }}>Investors & Ecosystem Experts</h2>
                <Link to="/investors" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>Explore directory →</Link>
              </div>
              <div className="sl-grid-2">
                {investors.slice(0, 2).map((inv) => (
                  <article key={inv.id} className="sl-card" style={{ padding: 20, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                    <img src={inv.image} alt={inv.name} style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }} />
                    <div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{inv.stage}</span>
                      <h3 style={{ fontSize: 17 }}>{inv.name}</h3>
                      <p style={{ fontSize: 13 }}>{inv.focus}</p>
                    </div>
                  </article>
                ))}
                {experts.slice(0, 2).map((exp) => (
                  <article key={exp.id} className="sl-card" style={{ padding: 20, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                    <img src={exp.image} alt={exp.name} style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover', objectPosition: 'center 20%', flexShrink: 0 }} />
                    <div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}><UserCheck size={12} style={{ display: 'inline' }} /> {exp.category}</span>
                      <h3 style={{ fontSize: 17 }}>{exp.name}</h3>
                      <p style={{ fontSize: 13 }}>{exp.role}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {tab === 'opportunities' && (
            <section>
              <h2 style={{ fontSize: 20, marginBottom: 16 }}>Relevant Opportunities</h2>
              <div className="sl-grid-3">
                {opportunities.slice(0, 6).map((opp) => (
                  <article key={opp.id} className="sl-card" style={{ padding: 20 }}>
                    <span className="sl-eyebrow" style={{ alignSelf: 'flex-start' }}>{opp.category}</span>
                    <h3 className="sl-card-title" style={{ fontSize: 17 }}>{opp.title}</h3>
                    <p className="sl-card-desc" style={{ marginTop: 6 }}>{opp.organisation} · {opp.location}</p>
                    <a href={opp.applyUrl} target="_blank" rel="noreferrer" className="sl-btn sl-btn-soft sl-btn-sm" style={{ marginTop: 14 }}>
                      Apply on Official Portal <ArrowRight size={13} />
                    </a>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
