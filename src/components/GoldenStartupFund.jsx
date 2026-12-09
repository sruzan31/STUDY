import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, CheckCircle2, Compass, Layers, Rocket, ShieldCheck, Users, WalletCards, X,
} from 'lucide-react';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { CompanyMark } from './StartupCard.jsx';

const fundPillars = [
  {
    id: 'funding',
    label: 'A · Startup Funding',
    icon: WalletCards,
    title: 'Pre-Seed, Seed & Early-Stage Funding Pathways',
    summary: 'Structured startup discovery, investment readiness checklists, and direct access to publicly documented Indian grant and seed programmes.',
    points: [
      'Early-stage startup discovery and sector benchmarking',
      'Pre-seed and seed funding readiness frameworks',
      'DPIIT Startup India Seed Fund (SISFS) & institutional grant links',
      'Founder fundraising preparation and data-room checklists',
    ],
  },
  {
    id: 'accelerator',
    label: 'B · Startup Accelerator',
    icon: Rocket,
    title: 'Cohort Mentorship, PMF & Pitch Preparation',
    summary: 'A proposed STUDY LIFE founder-first acceleration track focused on validating customer demand, refining business models, and preparing for institutional capital.',
    points: [
      'Structured application review for idea and MVP-stage teams',
      '1:1 operator mentorship and product-market fit clinics',
      'Business model canvas and unit-economics workshops',
      'Pitch deck reviews and investor-readiness demo prep',
    ],
  },
  {
    id: 'investors',
    label: 'C · Investor Network',
    icon: Users,
    title: 'Verified Venture Funds, Angels & Mentors',
    summary: 'Research active Indian venture capital firms, seed funds, and angel networks by thesis, stage, and verified portfolio.',
    points: [
      'Curated profiles of Peak XV, Blume, Kalaari, 3one4, and IAN',
      'Sector and stage alignment without cold-spam promises',
      'Direct links to official investor portals and thesis pages',
      'Workspace tools to save and organise target investors',
    ],
  },
  {
    id: 'profiles',
    label: 'D · Startup Profiles',
    icon: Layers,
    title: 'Verified Indian Startup Benchmark Profiles',
    summary: 'Study how category-defining Indian companies built their early products, navigated distribution, and scaled.',
    points: [
      'Official company logos, verified founders, and product lines',
      'Headquarters, founding year, and publicly verified stage',
      'Direct links to official websites and primary sources',
      '20+ profiled startups across FinTech, SaaS, EV, and SpaceTech',
    ],
  },
];

export default function GoldenStartupFund() {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('funding');
  const [applyOpen, setApplyOpen] = useState(false);
  const [startupName, setStartupName] = useState('');
  const [founderEmail, setFounderEmail] = useState('');
  const [stage, setStage] = useState('Idea / Pre-Seed');
  const [applied, setApplied] = useState(false);

  const current = fundPillars.find((p) => p.id === activeTab) || fundPillars[0];
  const CurrentIcon = current.icon;

  const handleApply = (e) => {
    e.preventDefault();
    if (!startupName.trim() || !founderEmail.trim()) return;
    try {
      const prev = JSON.parse(localStorage.getItem('studlyf_gsf_applications') || '[]');
      prev.push({ startupName, founderEmail, stage, submittedAt: new Date().toISOString() });
      localStorage.setItem('studlyf_gsf_applications', JSON.stringify(prev));
    } catch { /* ignore */ }
    setApplied(true);
  };

  return (
    <section id="golden-startup-fund" className="sl-section" style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="sl-container">
        <div className="sl-section-head" style={{ marginBottom: 32 }}>
          <div>
            <span className="sl-eyebrow" style={{ background: 'var(--soft-coral)', color: 'var(--navy)' }}>
              Golden Startup Fund · Proposed Programme & Resource Hub
            </span>
            <h2>Built to Help Early Indian Founders Go From Idea to Conviction.</h2>
            <p>
              Combining structured funding readiness, accelerator playbooks, verified investor research, and Indian startup benchmarks in one workspace.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="sl-btn sl-btn-primary" onClick={() => { setApplyOpen(true); setApplied(false); }}>
              Apply to Golden Startup Fund <ArrowRight size={16} />
            </button>
            <Link className="sl-btn sl-btn-secondary" to="/dashboard">
              Learn About the Programme
            </Link>
          </div>
        </div>

        {/* Pillar Tabs */}
        <div className="sl-filters" style={{ marginBottom: 24 }} role="tablist" aria-label="Golden Startup Fund pillars">
          {fundPillars.map((pillar) => {
            const Icon = pillar.icon;
            const active = activeTab === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`sl-category-pill ${active ? 'active' : ''}`}
                onClick={() => setActiveTab(pillar.id)}
              >
                <Icon size={15} />
                <span>{pillar.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="sl-grid-2" style={{ alignItems: 'stretch' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              className="sl-card"
              style={{ padding: 30, justifyContent: 'space-between' }}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center', marginBottom: 16 }}>
                  <CurrentIcon size={22} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 400, lineHeight: 1.15 }}>
                  {current.title}
                </h3>
                <p style={{ marginTop: 10, fontSize: 15 }}>{current.summary}</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {current.points.map((pt) => (
                    <li key={pt} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                      <CheckCircle2 size={17} color="var(--blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <Link className="sl-btn sl-btn-soft sl-btn-sm" to="/discover">
                  <Compass size={14} /> Explore Startups
                </Link>
                <Link className="sl-btn sl-btn-secondary sl-btn-sm" to="/investors">
                  Meet Investors <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right Column: Verified Startups & Investor Network Preview */}
          <div className="sl-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span className="sl-mono" style={{ fontSize: 11.5, textTransform: 'uppercase', color: 'var(--blue)', fontWeight: 600 }}>
                Ecosystem Benchmarks & Investors
              </span>
              <span className="sl-tag sl-mono" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={12} color="var(--blue)" /> Verified Records
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {startups.slice(0, 3).map((s) => (
                <Link key={s.id} to={`/startups/${s.slug}`} className="sl-map-startup-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <CompanyMark startup={s} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
                        {s.name} <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>· {s.industry}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {s.founders.map((f) => f.name).slice(0, 2).join(', ')} · {s.fundingStage}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight size={15} color="var(--blue)" />
                </Link>
              ))}
            </div>

            <div style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <div className="sl-mono" style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 10 }}>
                Featured Indian Investors
              </div>
              <div className="sl-tags">
                {investors.slice(0, 5).map((inv) => (
                  <Link key={inv.id} to={`/investors/${inv.id}`} className="sl-tag sl-tag-lavender">
                    {inv.name}
                  </Link>
                ))}
              </div>
            </div>

            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 'auto' }}>
              Note: Golden Startup Fund is a proposed STUDY LIFE accelerator & resource framework. External investor profiles are informational and do not imply partnership or guaranteed funding.
            </p>
          </div>
        </div>
      </div>

      {/* Application Interest Modal */}
      {applyOpen && (
        <div className="sl-modal-backdrop" onClick={() => setApplyOpen(false)}>
          <div className="sl-modal" role="dialog" aria-modal="true" aria-label="Apply to Golden Startup Fund" onClick={(e) => e.stopPropagation()}>
            <div className="sl-modal-head">
              <div>
                <span className="sl-eyebrow">Golden Startup Fund</span>
                <h2 style={{ fontSize: 28 }}>Register Interest for Cohort Review</h2>
              </div>
              <button type="button" className="sl-icon-btn" aria-label="Close modal" onClick={() => setApplyOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {applied ? (
              <div style={{ padding: '16px 0', textAlign: 'center' }}>
                <CheckCircle2 size={36} color="var(--blue)" style={{ marginInline: 'auto', marginBottom: 10 }} />
                <h3>Application Interest Recorded</h3>
                <p style={{ marginTop: 8, fontSize: 14 }}>
                  Your interest for <strong>{startupName}</strong> has been saved locally. Complete your startup profile in the Founder Workspace to prepare your materials.
                </p>
                <div style={{ marginTop: 18, display: 'flex', gap: 10, justifyContent: 'center' }}>
                  <Link to="/dashboard" className="sl-btn sl-btn-primary btn-sm sl-btn-sm">Open Founder Workspace</Link>
                  <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => setApplyOpen(false)}>Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApply}>
                <div className="sl-field">
                  <label htmlFor="gsf-startup">Startup or Idea Name</label>
                  <input id="gsf-startup" value={startupName} onChange={(e) => setStartupName(e.target.value)} required placeholder="e.g. BharatGrid AI" />
                </div>
                <div className="sl-field">
                  <label htmlFor="gsf-email">Founder Email</label>
                  <input id="gsf-email" type="email" value={founderEmail} onChange={(e) => setFounderEmail(e.target.value)} required placeholder="founder@startup.in" />
                </div>
                <div className="sl-field">
                  <label htmlFor="gsf-stage">Current Stage</label>
                  <select id="gsf-stage" value={stage} onChange={(e) => setStage(e.target.value)}>
                    <option>Idea / Pre-Seed</option>
                    <option>MVP / Early Users</option>
                    <option>Seed / Revenue</option>
                  </select>
                </div>
                <button type="submit" className="sl-btn sl-btn-primary" style={{ width: '100%' }}>
                  Submit Cohort Interest
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
