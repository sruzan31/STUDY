import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Building2, CalendarDays, MapPin, Search } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { opportunities, opportunityCategories } from '../data/opportunities.js';

export default function OpportunitiesPage() {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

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
          <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="sl-eyebrow">Opportunities</span>
            <h1>Internships, Jobs, Incubators, Accelerators & Grants.</h1>
            <p>
              Verified career, co-founder, and funding programmes across India’s startup ecosystem—with direct links to official application portals.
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
                  <a
                    href={opp.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sl-btn sl-btn-primary sl-btn-sm"
                    style={{ marginTop: 8 }}
                  >
                    Apply on Official Site <ArrowUpRight size={14} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
