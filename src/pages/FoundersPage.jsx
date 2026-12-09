import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, MapPin, Search } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { founders, foundersBySlug } from '../data/founders.js';
import { startupsBySlug } from '../data/startups.js';

const founderTabs = ['All Founders', 'Featured', 'FinTech', 'SaaS', 'E-commerce', 'Mobility & EV', 'SpaceTech', 'EdTech'];

function getInitials(name) {
  return name.split(/\s+/).filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export function FoundersPage() {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('All Founders');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return founders.filter((f) => {
      const startup = startupsBySlug[f.startupSlug];
      if (tab === 'Featured' && !f.featured) return false;
      if (tab !== 'All Founders' && tab !== 'Featured') {
        const cats = startup?.categories || [startup?.industry];
        if (!cats.includes(tab)) return false;
      }
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q)
        || f.startup.toLowerCase().includes(q)
        || f.role.toLowerCase().includes(q)
        || (startup?.headquarters || '').toLowerCase().includes(q)
        || f.biography.toLowerCase().includes(q)
      );
    });
  }, [query, tab]);

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="sl-eyebrow">Founder Directory</span>
            <h1>Meet the People Building India’s Future.</h1>
            <p>
              Explore verified profiles of {founders.length} Indian startup founders and co-founders, linked directly to the companies they built.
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
                placeholder="Search founders by name, startup, city, or sector..."
                aria-label="Search founders"
              />
            </div>
            <div className="sl-filters">
              {founderTabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`sl-filter-pill ${tab === t ? 'active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="sl-grid-4">
            {filtered.map((f, idx) => {
              const startup = startupsBySlug[f.startupSlug];
              return (
                <motion.article
                  key={f.id}
                  className="sl-card"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.04 }}
                >
                  <div className="sl-card-media portrait">
                    {f.image ? (
                      <img src={f.image} alt={f.name} loading="lazy" />
                    ) : (
                      <div className="sl-initials-fallback">{getInitials(f.name)}</div>
                    )}
                    <span className="sl-card-badge">{startup?.industry || f.startup}</span>
                  </div>
                  <div className="sl-card-body">
                    <Link to={`/startups/${f.startupSlug}`} style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }} className="sl-mono">
                      {f.startup} · {f.role}
                    </Link>
                    <h3 className="sl-card-title">{f.name}</h3>
                    <p className="sl-card-desc">{f.biography}</p>
                    <div className="sl-card-meta">
                      <span><MapPin size={13} /> {startup?.headquarters || 'India'}</span>
                      <Link to={`/founders/${f.id}`} style={{ marginLeft: 'auto', color: 'var(--blue)', fontWeight: 600 }}>
                        Profile <ArrowRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
                      </Link>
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

export function FounderProfilePage() {
  const { slug } = useParams();
  const founder = foundersBySlug[slug];
  const startup = founder ? startupsBySlug[founder.startupSlug] : null;

  if (!founder) {
    return (
      <PageShell>
        <section className="sl-section">
          <div className="sl-container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h1>Founder not found</h1>
            <Link className="sl-btn sl-btn-primary" style={{ marginTop: 20 }} to="/founders">Back to Founders</Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <Link to="/founders" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Founders
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 40, alignItems: 'center' }}>
            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '4 / 4.6', background: 'var(--bg-primary)' }}>
              {founder.image ? (
                <img src={founder.image} alt={founder.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
              ) : (
                <div className="sl-initials-fallback">{getInitials(founder.name)}</div>
              )}
            </div>
            <div>
              <span className="sl-eyebrow">{founder.startup} · {founder.role}</span>
              <h1>{founder.name}</h1>
              <p style={{ marginTop: 14, fontSize: 17, color: 'var(--text-primary)' }}>{founder.biography}</p>
              {founder.imageAttribution && (
                <p style={{ marginTop: 12, fontSize: 12.5, color: 'var(--text-secondary)' }} className="sl-mono">
                  Photo: {founder.imageAttribution}
                  {founder.imageSource && (
                    <> · <a href={founder.imageSource} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)' }}>Source <ArrowUpRight size={12} style={{ display: 'inline' }} /></a></>
                  )}
                </p>
              )}
              {startup && (
                <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Link to={`/startups/${startup.slug}`} className="sl-btn sl-btn-primary sl-btn-sm">
                    <Building2 size={15} /> View {startup.name} Company Profile <ArrowRight size={14} />
                  </Link>
                  <a href={startup.website} target="_blank" rel="noreferrer" className="sl-btn sl-btn-secondary sl-btn-sm">
                    Company Website <ArrowUpRight size={14} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {startup && (
        <section className="sl-section">
          <div className="sl-container">
            <h2 style={{ fontSize: 28, marginBottom: 18 }}>Associated Venture: {startup.name}</h2>
            <div className="sl-card" style={{ padding: 28 }}>
              <p style={{ fontSize: 16, color: 'var(--text-primary)' }}>{startup.description}</p>
              <div className="sl-tags" style={{ marginTop: 16 }}>
                {startup.products.map((p) => <span key={p} className="sl-tag sl-tag-lavender">{p}</span>)}
              </div>
            </div>
          </div>
        </section>
      )}
    </PageShell>
  );
}
