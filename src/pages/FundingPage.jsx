import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight, Bookmark, Building2, CalendarDays, CheckCircle2,
  ClipboardCheck, MapPin, Search, ShieldCheck, X,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { imageManifest } from '../data/imageManifest.js';
import { useAuth } from '../auth-context.jsx';
import { getSavedItems, submitApplication, toggleSavedItem } from '../lib/ecosystemStore.js';

const fundingPrograms = [
  {
    id: 'sisfs',
    name: 'Startup India Seed Fund Scheme (SISFS)',
    provider: 'DPIIT, Government of India',
    type: 'Government Grant',
    stage: 'Idea & Proof of Concept',
    country: 'India',
    eligibility: 'DPIIT-recognized startups incorporated within 2 years.',
    process: 'Apply online via approved partner incubators on the official SISFS portal.',
    status: 'Ongoing via incubators',
    url: 'https://seedfund.startupindia.gov.in/',
    verifiedAt: 'Dec 2026',
  },
  {
    id: 'iitm-incubation',
    name: 'IIT Madras Incubation Cell',
    provider: 'IIT Madras Research Park',
    type: 'Incubator Funding',
    stage: 'Pre-Seed & DeepTech',
    country: 'India (Chennai)',
    eligibility: 'DeepTech, EV, robotics, and SpaceTech founders.',
    process: 'Rolling proposal submission and technical committee review.',
    status: 'Open year-round',
    url: 'https://www.incubation.iitm.ac.in/',
    verifiedAt: 'Dec 2026',
  },
  {
    id: 't-hub-lab32',
    name: 'T-Hub Lab32 & Acceleration',
    provider: 'T-Hub Hyderabad',
    type: 'Accelerator Funding',
    stage: 'MVP & Early Revenue',
    country: 'India (Hyderabad)',
    eligibility: 'Early-stage SaaS, AI, FinTech, and HealthTech startups.',
    process: 'Cohort-based application and pitch evaluation.',
    status: 'Cohort-based intake',
    url: 'https://t-hub.co/',
    verifiedAt: 'Dec 2026',
  },
  {
    id: 'nsrcel-iimb',
    name: 'NSRCEL Launchpad & Women Startup Programme',
    provider: 'IIM Bangalore',
    type: 'University Incubation',
    stage: 'Idea to Early Stage',
    country: 'India (Bengaluru)',
    eligibility: 'Aspiring founders, social ventures, and women entrepreneurs.',
    process: 'Online cohort application.',
    status: 'Rolling cohort cycles',
    url: 'https://nsrcel.org/',
    verifiedAt: 'Dec 2026',
  },
  {
    id: 'rainmatter-zerodha',
    name: 'Rainmatter by Zerodha',
    provider: 'Zerodha',
    type: 'Seed Funding',
    stage: 'Seed & Early Stage',
    country: 'India',
    eligibility: 'Startups building in FinTech, climate, health, and financial inclusion.',
    process: 'Direct thesis-aligned outreach via official Rainmatter portal.',
    status: 'Ongoing',
    url: 'https://rainmatter.com/',
    verifiedAt: 'Dec 2026',
  },
  {
    id: 'yc-global',
    name: 'Y Combinator',
    provider: 'Y Combinator',
    type: 'Accelerator Funding',
    stage: 'Pre-Seed & Seed',
    country: 'Global (Open to India)',
    eligibility: 'Early-stage technology startups worldwide.',
    process: 'Seasonal batch application and 10-minute partner interview.',
    status: 'Seasonal batches',
    url: 'https://www.ycombinator.com/apply',
    verifiedAt: 'Dec 2026',
  },
];

const fundingTypes = ['All', 'Government Grant', 'Seed Funding', 'Incubator Funding', 'Accelerator Funding', 'University Incubation'];

export default function FundingPage() {
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [savedIds, setSavedIds] = useState(() => getSavedItems('funding'));
  const [checklistProg, setChecklistProg] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [trackedMsg, setTrackedMsg] = useState('');

  const toggleSave = async (id) => {
    await toggleSavedItem('funding', id, user?.id || null);
    setSavedIds(getSavedItems('funding'));
  };

  const handleTrackApplication = async (prog) => {
    await submitApplication({
      type: 'funding',
      targetId: prog.id,
      targetName: prog.name,
      pitchNote: `Prepared checklist for ${prog.provider}`,
      metadata: { provider: prog.provider, officialUrl: prog.url },
      userId: user?.id || null,
    });
    setTrackedMsg(`"${prog.name}" added to your Funding Application Tracker in Dashboard.`);
    setTimeout(() => setTrackedMsg(''), 3200);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fundingPrograms.filter((p) => {
      if (type !== 'All' && p.type !== type) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q)
        || p.provider.toLowerCase().includes(q)
        || p.stage.toLowerCase().includes(q)
        || p.eligibility.toLowerCase().includes(q)
      );
    });
  }, [query, type]);

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <span className="sl-eyebrow">Funding & Grants Center</span>
              <h1>Find the funding that moves your ideas forward.</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>
                Explore verified government grants, angel investments, pre-seed, seed funding, Series A, accelerators, and startup competitions.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
                {[
                  { label: 'Grants', to: '/funding/grants' },
                  { label: 'Pre-Seed', to: '/funding/pre-seed' },
                  { label: 'Seed Funding', to: '/funding/seed' },
                  { label: 'Series A', to: '/funding/series-a' },
                  { label: 'Accelerators', to: '/funding/accelerators' },
                  { label: 'Govt Schemes', to: '/funding/government-schemes' },
                  { label: 'Competitions', to: '/funding/competitions' },
                ].map((cat) => (
                  <Link key={cat.to} to={cat.to} className="sl-btn sl-btn-secondary sl-btn-sm">
                    {cat.label}
                  </Link>
                ))}
              </div>
              <p style={{ fontSize: 12.5, marginTop: 12, color: 'var(--text-secondary)' }}>
                Study Life facilitates discovery and preparation and does not issue government grants or execute regulated investment transactions.
              </p>
            </motion.div>
            <div className="sl-card" style={{ padding: 12 }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <img src={imageManifest.heroes.funding.src} alt={imageManifest.heroes.funding.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                placeholder="Search funding programmes, providers, or stages..."
                aria-label="Search funding programmes"
              />
            </div>
            <div className="sl-filters">
              {fundingTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`sl-filter-pill ${type === t ? 'active' : ''}`}
                  onClick={() => setType(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="sl-grid-3">
            {filtered.map((prog) => {
              const saved = savedIds.includes(prog.id);
              return (
                <article key={prog.id} className="sl-card" style={{ padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{prog.type}</span>
                    <span className="sl-tag" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <ShieldCheck size={12} color="var(--blue)" /> {prog.verifiedAt}
                    </span>
                  </div>
                  <h3 className="sl-card-title">{prog.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--blue)', marginTop: 4 }}>
                    <Building2 size={14} /> {prog.provider}
                  </div>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>{prog.eligibility}</p>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>{prog.process}</p>
                  <div className="sl-card-meta">
                    <span><MapPin size={13} /> {prog.country}</span>
                    <span><CalendarDays size={13} /> {prog.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                    <a href={prog.url} target="_blank" rel="noreferrer" className="sl-btn sl-btn-primary sl-btn-sm" style={{ flex: 1 }}>
                      Official Portal <ArrowUpRight size={14} />
                    </a>
                    <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => setChecklistProg(prog)}>
                      <ClipboardCheck size={14} /> Checklist
                    </button>
                    <button type="button" className={`sl-btn sl-btn-sm ${saved ? 'sl-btn-soft' : 'sl-btn-secondary'}`} onClick={() => toggleSave(prog.id)}>
                      <Bookmark size={14} /> {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {trackedMsg && (
            <div className="sl-card" style={{ marginTop: 20, padding: 14, borderColor: 'var(--success)', color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} /> {trackedMsg}
            </div>
          )}
        </div>
      </section>

      {checklistProg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Checklist for ${checklistProg.name}`}
          onClick={() => setChecklistProg(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(15,23,42,0.5)', display: 'grid', placeItems: 'center', padding: 16 }}
        >
          <div className="sl-card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(520px, 100%)', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 18 }}>Application Checklist: {checklistProg.name}</h3>
              <button type="button" className="sl-icon-btn" style={{ width: 30, height: 30 }} onClick={() => setChecklistProg(null)}><X size={15} /></button>
            </div>
            <p style={{ fontSize: 13.5, marginBottom: 14 }}>{checklistProg.eligibility}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
              {[
                'Verify entity incorporation / DPIIT or program eligibility',
                'Prepare 1-page problem, solution & customer validation summary',
                'Gather pitch deck (problem, market, product, team, milestones)',
                'Confirm official deadline and submission portal requirements',
              ].map((stepLabel, idx) => {
                const key = `${checklistProg.id}-${idx}`;
                return (
                  <label key={key} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(checkedItems[key])}
                      onChange={() => setCheckedItems((p) => ({ ...p, [key]: !p[key] }))}
                      style={{ marginTop: 3 }}
                    />
                    <span>{stepLabel}</span>
                  </label>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="sl-btn sl-btn-primary sl-btn-sm"
                onClick={() => {
                  handleTrackApplication(checklistProg);
                  setChecklistProg(null);
                }}
              >
                Track Application in Workspace
              </button>
              <a href={checklistProg.url} target="_blank" rel="noreferrer" className="sl-btn sl-btn-secondary sl-btn-sm">
                Open Official Portal <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
