import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, MapPin, Search } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { expertCategories, experts, expertsBySlug } from '../data/experts.js';

export function ExpertsPage() {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return experts.filter((e) => {
      const catMatch = category === 'All' || e.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q)
        || e.role.toLowerCase().includes(q)
        || e.organisation.toLowerCase().includes(q)
        || e.expertise.join(' ').toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="sl-eyebrow">Ecosystem Experts & Mentors</span>
            <h1>Learn From Builders, Operators & Industry Pioneers.</h1>
            <p>
              Verified profiles of Indian startup mentors, technology architects, finance leaders, and D2C operators.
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
                placeholder="Search experts, domains, or organisations..."
                aria-label="Search experts"
              />
            </div>
            <div className="sl-filters">
              {expertCategories.map((c) => (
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
            {filtered.map((expert, idx) => (
              <motion.article
                key={expert.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.04 }}
              >
                <div className="sl-card-media portrait">
                  <img src={expert.image} alt={expert.name} loading="lazy" />
                  <span className="sl-card-badge">{expert.category}</span>
                </div>
                <div className="sl-card-body">
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{expert.organisation}</span>
                  <h3 className="sl-card-title">{expert.name}</h3>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-primary)' }}>{expert.role}</div>
                  <p className="sl-card-desc">{expert.experience}</p>
                  <div className="sl-tags" style={{ marginTop: 4 }}>
                    {expert.expertise.slice(0, 3).map((tag) => (
                      <span key={tag} className="sl-tag">{tag}</span>
                    ))}
                  </div>
                  <div className="sl-card-meta">
                    <span><MapPin size={13} /> {expert.location}</span>
                    <Link to={`/experts/${expert.id}`} style={{ marginLeft: 'auto', color: 'var(--blue)', fontWeight: 600 }}>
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

export function ExpertProfilePage() {
  const { slug } = useParams();
  const expert = expertsBySlug[slug];

  if (!expert) {
    return (
      <PageShell>
        <section className="sl-section">
          <div className="sl-container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h1>Expert not found</h1>
            <Link className="sl-btn sl-btn-primary" style={{ marginTop: 20 }} to="/experts">Back to Experts</Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <Link to="/experts" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Experts
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 40, alignItems: 'center' }}>
            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '4 / 4.5' }}>
              <img src={expert.image} alt={expert.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
            </div>
            <div>
              <span className="sl-eyebrow">{expert.category}</span>
              <h1>{expert.name}</h1>
              <p style={{ marginTop: 8, fontSize: 17, color: 'var(--text-primary)', fontWeight: 500 }}>{expert.role}</p>
              <p style={{ marginTop: 12 }}>{expert.experience}</p>
              <div className="sl-tags" style={{ marginTop: 18 }}>
                {expert.expertise.map((item) => <span key={item} className="sl-tag sl-tag-lavender">{item}</span>)}
              </div>
              <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a href={expert.profileUrl} target="_blank" rel="noreferrer" className="sl-btn sl-btn-primary sl-btn-sm">
                  Verified Reference <ArrowUpRight size={14} />
                </a>
                <Link to="/signup" className="sl-btn sl-btn-secondary sl-btn-sm">Request Mentorship</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
