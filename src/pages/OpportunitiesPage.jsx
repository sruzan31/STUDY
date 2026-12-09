import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight, Bookmark, Building2, CalendarDays, CheckCircle2,
  MapPin, Search, Send, X,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { imageManifest } from '../data/imageManifest.js';
import { opportunities, opportunityCategories } from '../data/opportunities.js';
import { useAuth } from '../auth-context.jsx';
import { getSavedItems, submitApplication, toggleSavedItem } from '../lib/ecosystemStore.js';

export default function OpportunitiesPage() {
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [savedOpps, setSavedOpps] = useState(() => getSavedItems('opportunity'));
  const [applyingOpp, setApplyingOpp] = useState(null);
  const [applicantName, setApplicantName] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [appliedDone, setAppliedDone] = useState(false);

  const toggleSaveOpp = async (id) => {
    await toggleSavedItem('opportunity', id, user?.id || null);
    setSavedOpps(getSavedItems('opportunity'));
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyingOpp || !applicantName.trim()) return;
    await submitApplication({
      type: applyingOpp.category === 'Internships' ? 'internship' : applyingOpp.category === 'Incubators' || applyingOpp.category === 'Accelerators' ? 'incubator' : 'job',
      targetId: applyingOpp.id,
      targetName: `${applyingOpp.title} (${applyingOpp.organisation})`,
      pitchNote: coverNote.trim(),
      metadata: { applicantName: applicantName.trim(), portfolioUrl: portfolioUrl.trim(), category: applyingOpp.category },
      userId: user?.id || null,
    });
    setAppliedDone(true);
    setTimeout(() => {
      setApplyingOpp(null);
      setAppliedDone(false);
      setApplicantName('');
      setPortfolioUrl('');
      setCoverNote('');
    }, 1300);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities.filter((o) => {
      const catMatch = category === 'All' || o.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q)
        || o.organisation.toLowerCase().includes(q)
        || o.description.toLowerCase().includes(q)
        || o.location.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <span className="sl-eyebrow">Opportunities & Talent</span>
              <h1>Your next opportunity starts here.</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>
                Discover startup jobs, internships, co-founder opportunities, mentorship, incubators, accelerators, and strategic partnerships.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
                {[
                  { label: 'Jobs', to: '/opportunities/jobs' },
                  { label: 'Internships', to: '/opportunities/internships' },
                  { label: 'Co-Founders', to: '/opportunities/co-founders' },
                  { label: 'Mentorship', to: '/opportunities/mentorship' },
                  { label: 'Incubators', to: '/opportunities/incubators' },
                  { label: 'Partnerships', to: '/opportunities/partnerships' },
                ].map((cat) => (
                  <Link key={cat.to} to={cat.to} className="sl-btn sl-btn-secondary sl-btn-sm">
                    {cat.label}
                  </Link>
                ))}
              </div>
            </motion.div>
            <div className="sl-card" style={{ padding: 12 }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <img src={imageManifest.heroes.opportunities.src} alt={imageManifest.heroes.opportunities.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-toolbar">
            <div className="sl-search-box">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search roles, incubators, cities, or organisations..."
                aria-label="Search opportunities"
              />
            </div>
            <div className="sl-filters">
              {opportunityCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`sl-filter-pill ${category === c ? 'active' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="sl-grid-3">
            {filtered.map((opp, idx) => (
              <motion.article
                key={opp.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.04 }}
              >
                <div className="sl-card-media">
                  <img src={opp.image} alt={opp.organisation} loading="lazy" />
                  <span className="sl-card-badge">{opp.category}</span>
                </div>
                <div className="sl-card-body">
                  <div className="sl-brand-chip">
                    <Building2 size={16} color="var(--blue)" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{opp.organisation}</span>
                  </div>
                  <h3 className="sl-card-title">{opp.title}</h3>
                  <p className="sl-card-desc">{opp.description}</p>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Eligibility:</strong> {opp.eligibility}
                  </div>
                  <div className="sl-card-meta">
                    <span><MapPin size={13} /> {opp.location}</span>
                    <span><CalendarDays size={13} /> {opp.deadline}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="sl-btn sl-btn-primary sl-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => setApplyingOpp(opp)}
                    >
                      <Send size={13} /> Apply / Track
                    </button>
                    <a
                      href={opp.applyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="sl-btn sl-btn-soft sl-btn-sm"
                    >
                      Official Site <ArrowUpRight size={14} />
                    </a>
                    <button
                      type="button"
                      className={`sl-btn sl-btn-sm ${savedOpps.includes(opp.id) ? 'sl-btn-soft' : 'sl-btn-secondary'}`}
                      onClick={() => toggleSaveOpp(opp.id)}
                      aria-label={`Save ${opp.title}`}
                    >
                      <Bookmark size={14} /> {savedOpps.includes(opp.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {applyingOpp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Apply for ${applyingOpp.title}`}
          onClick={() => setApplyingOpp(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(15,23,42,0.5)', display: 'grid', placeItems: 'center', padding: 16 }}
        >
          <div className="sl-card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(480px, 100%)', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Apply & Track: {applyingOpp.title}</h3>
              <button type="button" className="sl-icon-btn" style={{ width: 30, height: 30 }} onClick={() => setApplyingOpp(null)}><X size={15} /></button>
            </div>
            {appliedDone ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--success)', fontWeight: 600 }}>
                <CheckCircle2 size={28} style={{ margin: '0 auto 8px' }} />
                Application saved and tracked in your Dashboard!
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="sl-field">
                  <label htmlFor="opp-name">Your Full Name</label>
                  <input id="opp-name" required value={applicantName} onChange={(e) => setApplicantName(e.target.value)} placeholder="e.g., Aarav Sharma" />
                </div>
                <div className="sl-field">
                  <label htmlFor="opp-url">Resume / Portfolio / LinkedIn URL</label>
                  <input id="opp-url" type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." />
                </div>
                <div className="sl-field">
                  <label htmlFor="opp-note">Application Note</label>
                  <textarea id="opp-note" rows={3} value={coverNote} onChange={(e) => setCoverNote(e.target.value)} placeholder="Relevant experience, motivation, or cohort fit." />
                </div>
                <button type="submit" className="sl-btn sl-btn-primary">Save & Track Application</button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
