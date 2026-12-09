import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, MapPin, Search } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { investors, investorsBySlug } from '../data/investors.js';

const stages = ['All', 'Pre-Seed & Seed', 'Seed & Series A', 'Series B & Growth', 'Seed to Growth'];

export function InvestorsPage() {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('All');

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

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="sl-eyebrow">Investor Directory</span>
            <h1>Venture Capital, Seed Funds & Angel Syndicates Backing India.</h1>
            <p>
              Explore verified institutional funds, corporate venture arms, and ecosystem angels by investment stage, sector focus, and portfolio companies.
            </p>
          </motion.div>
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
            </div>
          </div>

          <div className="sl-grid-3">
            {filtered.map((inv, idx) => (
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
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{inv.type}</span>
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
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export function InvestorProfilePage() {
  const { slug } = useParams();
  const inv = investorsBySlug[slug];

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

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <Link to="/investors" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Investors
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 40, alignItems: 'center' }}>
            <div>
              <span className="sl-eyebrow">{inv.type} · {inv.stage}</span>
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
            </div>
            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 22 }}>Verified Portfolio Examples</h2>
              <div className="sl-tags" style={{ marginTop: 16 }}>
                {inv.notablePortfolio.map((p) => <span key={p} className="sl-tag">{p}</span>)}
              </div>
              <div style={{ marginTop: 24 }}>
                <Link className="sl-btn sl-btn-primary sl-btn-sm" to="/signup">
                  Connect via STUDLYF <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
