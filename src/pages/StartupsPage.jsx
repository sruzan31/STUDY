import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Rocket, Search, Sparkles } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import StartupCard from '../components/StartupCard.jsx';
import { PageTransition, Reveal, SectionHeader } from '../components/StudyLifeMotion.jsx';
import { imageManifest } from '../data/imageManifest.js';
import { startups } from '../data/startups.js';

const stageTracks = [
  { label: 'Early-Stage Startups', to: '/startups/early-stage', desc: 'Validating PMF, shipping MVPs, and raising pre-seed/seed.' },
  { label: 'Bootstrapped', to: '/startups/bootstrapped', desc: 'Profitable, founder-owned businesses built with zero dilution.' },
  { label: 'Funded & Growth', to: '/startups/funded', desc: 'Venture-backed scaleups and category leaders.' },
];

const industryTracks = [
  { label: 'AI & Machine Learning', to: '/startups/ai', image: imageManifest.categories.ai.src },
  { label: 'SaaS & Cloud', to: '/startups/saas', image: imageManifest.categories.saas.src },
  { label: 'FinTech', to: '/startups/fintech', image: imageManifest.categories.fintech.src },
  { label: 'HealthTech', to: '/startups/healthtech', image: imageManifest.categories.healthtech.src },
  { label: 'EdTech', to: '/startups/edtech', image: imageManifest.categories.edtech.src },
  { label: 'CleanTech & EV', to: '/startups/cleantech', image: imageManifest.categories.cleantech.src },
  { label: 'DeepTech & Space', to: '/startups/deeptech', image: imageManifest.categories.deeptech.src },
];

export default function StartupsPage() {
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');

  const startupOfWeek = startups.find((s) => s.slug === 'zerodha') || startups[0];
  const bootstrappedList = startups.filter((s) => (s.stage || '').toLowerCase().includes('bootstrapped'));
  const fundedList = startups.filter((s) => !(s.stage || '').toLowerCase().includes('bootstrapped')).slice(0, 6);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return startups.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.founders.toLowerCase().includes(q);
      const matchStage =
        stageFilter === 'All' ||
        (stageFilter === 'Bootstrapped' && (s.stage || '').toLowerCase().includes('bootstrapped')) ||
        (stageFilter === 'Funded' && !(s.stage || '').toLowerCase().includes('bootstrapped'));
      return matchQ && matchStage;
    });
  }, [query, stageFilter]);

  return (
    <PageShell>
      <PageTransition>
        {/* Hero */}
        <section className="sl-hero">
          <div className="sl-container">
            <div className="sl-hero-grid">
              <div>
                <span className="sl-eyebrow">Startups Directory · STUDY LIFE</span>
                <h1 className="sl-h1" style={{ marginTop: 16 }}>
                  Find the companies building the future.
                </h1>
                <p style={{ fontSize: 18, marginTop: 16, lineHeight: 1.65 }}>
                  Explore early-stage, bootstrapped, and funded Indian startups across AI, fintech, SaaS, health, climate, and deep technology.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26 }}>
                  <Link to="/dashboard" className="sl-btn sl-btn-primary">
                    Register your startup <Rocket size={16} />
                  </Link>
                  <Link to="/discover/startups" className="sl-btn sl-btn-secondary">
                    Browse all {startups.length} profiles
                  </Link>
                </div>
              </div>

              <div className="sl-card" style={{ padding: 14 }}>
                <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                  <img
                    src={imageManifest.heroes.startups.src}
                    alt={imageManifest.heroes.startups.alt}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 12 }}>
                  {stageTracks.map((t) => (
                    <Link key={t.to} to={t.to} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)' }}>{t.label}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--blue)', fontWeight: 600, marginTop: 3 }}>Explore →</div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Explore Startups by Industry */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Explore by Industry"
              title="Browse startups by sector & technology focus"
              subtitle="Each category opens a dedicated landing page with curated companies, capital tracks, and resources."
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {industryTracks.map((ind) => (
                <Link key={ind.to} to={ind.to} className="sl-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ aspectRatio: '16 / 9', overflow: 'hidden' }}>
                    <img src={ind.image} alt={ind.label} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--navy)' }}>{ind.label}</span>
                    <ArrowRight size={15} color="var(--blue)" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Startup of the Week */}
        <section className="sl-section">
          <div className="sl-container">
            <div className="sl-card" style={{ padding: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28, alignItems: 'center', background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)' }}>
              <div>
                <span className="sl-badge sl-badge-saffron">Startup of the Week</span>
                <h2 style={{ fontSize: 30, marginTop: 12 }}>{startupOfWeek.name}</h2>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginTop: 4 }}>
                  {startupOfWeek.sector} · {startupOfWeek.city} · Founded {startupOfWeek.founded}
                </div>
                <p style={{ fontSize: 15.5, marginTop: 12, lineHeight: 1.65 }}>{startupOfWeek.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                  <Link to={`/startups/${startupOfWeek.slug}`} className="sl-btn sl-btn-primary sl-btn-sm">
                    Inspect Full Dossier <ArrowRight size={14} />
                  </Link>
                  <Link to="/startups/bootstrapped" className="sl-btn sl-btn-secondary sl-btn-sm">
                    More Bootstrapped Startups
                  </Link>
                </div>
              </div>
              {startupOfWeek.image && (
                <div style={{ borderRadius: 14, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                  <img src={startupOfWeek.image} alt={startupOfWeek.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Bootstrapped vs Funded Quick Tracks */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <div className="sl-grid-2" style={{ gap: 28 }}>
              <div>
                <SectionHeader
                  eyebrow="Capital Efficient"
                  title="Bootstrapped Startups"
                  action={<Link to="/startups/bootstrapped" className="sl-btn sl-btn-secondary sl-btn-sm">View all</Link>}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {bootstrappedList.map((s) => (
                    <Link key={s.slug} to={`/startups/${s.slug}`} className="sl-card" style={{ padding: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong style={{ color: 'var(--navy)', fontSize: 16.5 }}>{s.name}</strong>
                        <span className="sl-badge sl-badge-indigo">{s.sector}</span>
                      </div>
                      <p style={{ fontSize: 13.5, marginTop: 6 }}>{s.description}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <SectionHeader
                  eyebrow="Venture-Backed"
                  title="Funded & Scaling Startups"
                  action={<Link to="/startups/funded" className="sl-btn sl-btn-secondary sl-btn-sm">View all</Link>}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {fundedList.slice(0, 3).map((s) => (
                    <Link key={s.slug} to={`/startups/${s.slug}`} className="sl-card" style={{ padding: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong style={{ color: 'var(--navy)', fontSize: 16.5 }}>{s.name}</strong>
                        <span className="sl-badge sl-badge-blue">{s.stage}</span>
                      </div>
                      <p style={{ fontSize: 13.5, marginTop: 6 }}>{s.description}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full Searchable Directory */}
        <section className="sl-section">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Verified Startup Directory"
              title="Search all listed startups"
              subtitle="Filter by name, sector, founder, or funding model."
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
              <div style={{ position: 'relative', flex: '1 1 280px' }}>
                <Search size={16} color="#64748B" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search startups, founders, cities, or sectors..."
                  style={{ width: '100%', height: 46, padding: '0 14px 0 40px', borderRadius: 12, border: '1px solid var(--border)', background: '#fff' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['All', 'Bootstrapped', 'Funded'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`sl-btn sl-btn-sm ${stageFilter === st ? 'sl-btn-primary' : 'sl-btn-secondary'}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <Reveal>
              <div className="sl-grid-3">
                {filtered.map((s) => (
                  <StartupCard key={s.slug} startup={s} />
                ))}
              </div>
            </Reveal>

            {/* Register Your Startup CTA */}
            <div className="sl-card" style={{ padding: 28, marginTop: 36, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: 'var(--blue)' }}>
                  <Building2 size={15} /> FOUNDER WORKSPACE
                </div>
                <h3 style={{ fontSize: 22, marginTop: 6 }}>Building a startup? Create your verified profile.</h3>
                <p style={{ fontSize: 14.5, marginTop: 4 }}>Use the Startup Creation Wizard to document your venture and queue it for directory review.</p>
              </div>
              <Link to="/dashboard" className="sl-btn sl-btn-primary">
                Open Startup Wizard <Sparkles size={16} />
              </Link>
            </div>
          </div>
        </section>
      </PageTransition>
    </PageShell>
  );
}
