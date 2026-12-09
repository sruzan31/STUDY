import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft, ArrowUpRight, Bookmark, CheckCircle2, GitCompareArrows,
  Globe, MapPin, Search, Send, ShieldCheck, X,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { investors, investorsBySlug } from '../data/investors.js';
import { imageManifest } from '../data/imageManifest.js';
import { useAuth } from '../auth-context.jsx';
import {
  clearCompareList,
  getCompareList,
  getSavedItems,
  submitApplication,
  toggleCompareItem,
  toggleSavedItem,
} from '../lib/ecosystemStore.js';

const stages = ['All', 'Pre-Seed & Seed', 'Seed & Series A', 'Series B & Growth', 'Seed to Growth'];

export function InvestorsPage() {
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('All');
  const [savedIds, setSavedIds] = useState(() => getSavedItems('investor'));
  const [compareIds, setCompareIds] = useState(() => getCompareList('investor'));
  const [showCompare, setShowCompare] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return investors.filter((inv) => {
      const stageMatch = stage === 'All' || inv.stage.toLowerCase().includes(stage.toLowerCase().split(' ')[0]);
      if (!stageMatch) return false;
      if (!q) return true;
      return (
        inv.name.toLowerCase().includes(q)
        || inv.focus.toLowerCase().includes(q)
        || inv.location.toLowerCase().includes(q)
        || inv.notablePortfolio.join(' ').toLowerCase().includes(q)
      );
    });
  }, [query, stage]);

  const compareItems = useMemo(() => investors.filter((i) => compareIds.includes(i.id)), [compareIds]);

  const handleSave = async (id) => {
    await toggleSavedItem('investor', id, user?.id || null);
    setSavedIds(getSavedItems('investor'));
  };

  const handleCompare = (id) => {
    setCompareIds(toggleCompareItem('investor', id));
  };

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <span className="sl-eyebrow">Investor Directory</span>
              <h1>Discover opportunities. Back innovation.</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>
                Explore angel investors, venture capital firms, private equity, corporate venture, and impact funds by investment stage, sector focus, and notable portfolio.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
                {[
                  { label: 'Angels', to: '/investors/angels' },
                  { label: 'Venture Capital', to: '/investors/venture-capital' },
                  { label: 'Private Equity', to: '/investors/private-equity' },
                  { label: 'Corporate VC', to: '/investors/corporate' },
                  { label: 'Impact Investors', to: '/investors/impact' },
                ].map((cat) => (
                  <Link key={cat.to} to={cat.to} className="sl-btn sl-btn-secondary sl-btn-sm">
                    {cat.label}
                  </Link>
                ))}
              </div>
              <p style={{ fontSize: 12.5, marginTop: 12, color: 'var(--text-secondary)' }}>
                Note: Listing an investor reflects publicly sourced information and does not imply investment interest or commitment.
              </p>
            </motion.div>
            <div className="sl-card" style={{ padding: 12 }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <img src={imageManifest.heroes.investors.src} alt={imageManifest.heroes.investors.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                placeholder="Search investors, sectors, cities, or portfolio companies..."
                aria-label="Search investors"
              />
            </div>
            <div className="sl-filters">
              {stages.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`sl-filter-pill ${stage === s ? 'active' : ''}`}
                  onClick={() => setStage(s)}
                >
                  {s}
                </button>
              ))}
              {compareItems.length > 0 && (
                <button
                  type="button"
                  className="sl-btn sl-btn-primary sl-btn-sm"
                  onClick={() => setShowCompare((v) => !v)}
                >
                  <GitCompareArrows size={14} /> Compare ({compareItems.length}/3)
                </button>
              )}
            </div>
          </div>

          {showCompare && compareItems.length > 0 && (
            <div className="sl-card" style={{ padding: 24, marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 18 }}>Investor Comparison ({compareItems.length}/3)</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => { clearCompareList('investor'); setCompareIds([]); setShowCompare(false); }}>
                    Clear
                  </button>
                  <button type="button" className="sl-icon-btn" style={{ width: 32, height: 32 }} onClick={() => setShowCompare(false)} aria-label="Close comparison">
                    <X size={15} />
                  </button>
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>Field</th>
                      {compareItems.map((c) => (
                        <th key={c.id} style={{ padding: '10px 12px', color: 'var(--navy)' }}>{c.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>Type</td>
                      {compareItems.map((c) => <td key={c.id} style={{ padding: '10px 12px' }}>{c.type}</td>)}
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>Stage</td>
                      {compareItems.map((c) => <td key={c.id} style={{ padding: '10px 12px' }}>{c.stage}</td>)}
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>Location</td>
                      {compareItems.map((c) => <td key={c.id} style={{ padding: '10px 12px' }}>{c.location}</td>)}
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>Focus</td>
                      {compareItems.map((c) => <td key={c.id} style={{ padding: '10px 12px' }}>{c.focus}</td>)}
                    </tr>
                    <tr>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>Portfolio</td>
                      {compareItems.map((c) => <td key={c.id} style={{ padding: '10px 12px' }}>{c.notablePortfolio.slice(0, 4).join(', ')}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="sl-grid-3">
            {filtered.map((inv, idx) => {
              const saved = savedIds.includes(inv.id);
              const comparing = compareIds.includes(inv.id);
              return (
                <motion.article
                  key={inv.id}
                  className="sl-card"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.04 }}
                >
                  <div className="sl-card-media">
                    <img src={inv.image} alt={inv.imageCaption || inv.name} loading="lazy" />
                    <span className="sl-card-badge">{inv.stage}</span>
                  </div>
                  <div className="sl-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{inv.type}</span>
                      <span className="sl-tag" style={{ fontSize: 10.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <ShieldCheck size={11} /> Publicly Sourced
                      </span>
                    </div>
                    <h3 className="sl-card-title">{inv.name}</h3>
                    <p className="sl-card-desc">{inv.summary}</p>
                    <div style={{ fontSize: 12.5, color: 'var(--text-primary)', fontWeight: 600, marginTop: 4 }}>Focus: {inv.focus}</div>
                    <div className="sl-tags" style={{ marginTop: 4 }}>
                      {inv.notablePortfolio.slice(0, 4).map((p) => (
                        <span key={p} className="sl-tag">{p}</span>
                      ))}
                    </div>
                    <div className="sl-card-meta">
                      <span><MapPin size={13} /> {inv.location}</span>
                      <Link to={`/investors/${inv.id}`} style={{ marginLeft: 'auto', color: 'var(--blue)', fontWeight: 600 }}>
                        View profile →
                      </Link>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button
                        type="button"
                        className={`sl-btn sl-btn-sm ${saved ? 'sl-btn-primary' : 'sl-btn-secondary'}`}
                        style={{ flex: 1 }}
                        onClick={() => handleSave(inv.id)}
                      >
                        <Bookmark size={13} /> {saved ? 'Saved' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className={`sl-btn sl-btn-sm ${comparing ? 'sl-btn-soft' : 'sl-btn-secondary'}`}
                        onClick={() => handleCompare(inv.id)}
                      >
                        <GitCompareArrows size={13} /> {comparing ? 'Added' : 'Compare'}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export function InvestorProfilePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const inv = investorsBySlug[slug];
  const [savedInvestors, setSavedInvestors] = useState(() => getSavedItems('investor'));
  const [introOpen, setIntroOpen] = useState(false);
  const [startupName, setStartupName] = useState('');
  const [pitchNote, setPitchNote] = useState('');
  const [introSent, setIntroSent] = useState(false);

  if (!inv) {
    return (
      <PageShell>
        <section className="sl-section">
          <div className="sl-container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h1>Investor not found</h1>
            <Link className="sl-btn sl-btn-primary" style={{ marginTop: 20 }} to="/investors">Back to Investors</Link>
          </div>
        </section>
      </PageShell>
    );
  }

  const isSaved = savedInvestors.includes(inv.id);
  const toggleSave = async () => {
    await toggleSavedItem('investor', inv.id, user?.id || null);
    setSavedInvestors(getSavedItems('investor'));
  };

  const handleIntroSubmit = async (e) => {
    e.preventDefault();
    if (!startupName.trim() || !pitchNote.trim()) return;
    await submitApplication({
      type: 'intro_request',
      targetId: inv.id,
      targetName: inv.name,
      pitchNote: `${startupName.trim()}: ${pitchNote.trim()}`,
      metadata: { startupName: startupName.trim() },
      userId: user?.id || null,
    });
    setIntroSent(true);
    setTimeout(() => {
      setIntroOpen(false);
      setIntroSent(false);
      setStartupName('');
      setPitchNote('');
    }, 1400);
  };

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <Link to="/investors" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Investors
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 40, alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{inv.type} · {inv.stage}</span>
                <span className="sl-tag" style={{ fontSize: 11 }}><ShieldCheck size={12} style={{ display: 'inline', marginRight: 4 }} /> Publicly Sourced Profile</span>
              </div>
              <h1>{inv.name}</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>{inv.summary}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={15} /> {inv.location}</span>
                <span>Geography: {inv.geography}</span>
                <a href={inv.website} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--blue)', fontWeight: 600 }}>
                  <Globe size={15} /> Website <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 11' }}>
              <img src={inv.image} alt={inv.imageCaption || inv.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }} />
            </div>
          </div>
        </div>
      </section>

      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-grid-2">
            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 22 }}>Investment Thesis & Sectors</h2>
              <p style={{ marginTop: 12 }}>{inv.focus}</p>
              <div className="sl-tags" style={{ marginTop: 18 }}>
                {inv.sectors.map((s) => <span key={s} className="sl-tag sl-tag-lavender">{s}</span>)}
              </div>
              <p style={{ fontSize: 12.5, marginTop: 18, color: 'var(--text-secondary)' }}>
                Disclaimer: Listing an investor on STUDY LIFE does not imply they have agreed to invest or endorse any submission.
              </p>
            </div>
            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 22 }}>Verified Portfolio Examples</h2>
              <div className="sl-tags" style={{ marginTop: 16 }}>
                {inv.notablePortfolio.map((p) => <span key={p} className="sl-tag">{p}</span>)}
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`sl-btn sl-btn-sm ${isSaved ? 'sl-btn-primary' : 'sl-btn-secondary'}`}
                  onClick={toggleSave}
                >
                  <Bookmark size={14} /> {isSaved ? 'Saved to Workspace' : 'Save Investor'}
                </button>
                <button
                  type="button"
                  className="sl-btn sl-btn-primary sl-btn-sm"
                  onClick={() => setIntroOpen(true)}
                >
                  <Send size={14} /> Request Introduction
                </button>
                <a href={inv.website} target="_blank" rel="noreferrer" className="sl-btn sl-btn-soft sl-btn-sm">
                  Official Website <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {introOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Request introduction to ${inv.name}`}
          onClick={() => setIntroOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(15,23,42,0.5)', display: 'grid', placeItems: 'center', padding: 16 }}
        >
          <div className="sl-card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(480px, 100%)', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Request Introduction: {inv.name}</h3>
              <button type="button" className="sl-icon-btn" style={{ width: 30, height: 30 }} onClick={() => setIntroOpen(false)}><X size={15} /></button>
            </div>
            {introSent ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--success)', fontWeight: 600 }}>
                <CheckCircle2 size={28} style={{ margin: '0 auto 8px' }} />
                Introduction request logged in your workspace!
              </div>
            ) : (
              <form onSubmit={handleIntroSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="sl-field">
                  <label htmlFor="intro-startup">Your Startup Name</label>
                  <input id="intro-startup" required value={startupName} onChange={(e) => setStartupName(e.target.value)} placeholder="e.g., Acme AI" />
                </div>
                <div className="sl-field">
                  <label htmlFor="intro-note">Thesis Alignment & Brief Pitch</label>
                  <textarea id="intro-note" rows={4} required value={pitchNote} onChange={(e) => setPitchNote(e.target.value)} placeholder="Explain what you are building, stage, and why it aligns with their thesis." />
                </div>
                <button type="submit" className="sl-btn sl-btn-primary">Submit Introduction Request</button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
