import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Clock3, Search } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { insightCategories, insights, insightsBySlug } from '../data/insights.js';
import { startups } from '../data/startups.js';

export function InsightsPage() {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return insights.filter((a) => {
      const catMatch = category === 'All' || a.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
    });
  }, [query, category]);

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="sl-eyebrow">STUDY LIFE Insights</span>
            <h1>Editorial Reporting on India’s Startup Economy.</h1>
            <p>
              Case studies, infrastructure briefs, and deep dives into the founders and technologies shaping India’s innovation landscape.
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
                placeholder="Search insights and case studies..."
                aria-label="Search insights"
              />
            </div>
            <div className="sl-filters">
              {insightCategories.map((c) => (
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
            {filtered.map((article, idx) => (
              <motion.article
                key={article.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.04 }}
              >
                <div className="sl-card-media">
                  <img src={article.image} alt={article.title} loading="lazy" />
                  <span className="sl-card-badge">{article.category}</span>
                </div>
                <div className="sl-card-body">
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{article.publishedAt}</span>
                  <h3 className="sl-card-title">{article.title}</h3>
                  <p className="sl-card-desc">{article.summary}</p>
                  <div className="sl-card-meta">
                    <span><Clock3 size={13} /> {article.readTime}</span>
                    <Link to={`/insights/${article.id}`} style={{ marginLeft: 'auto', color: 'var(--blue)', fontWeight: 600 }}>
                      Read story →
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Verified Ecosystem Data Visualisations */}
          <div style={{ marginTop: 64 }}>
            <span className="sl-eyebrow">Verified Dataset Breakdown</span>
            <h2 style={{ fontSize: 'clamp(26px, 3vw, 36px)', marginBottom: 8 }}>Indian Startup Distribution</h2>
            <p style={{ fontSize: 13.5, marginBottom: 24 }} className="sl-mono">
              Source: STUDY LIFE Verified Directory · {startups.length} profiled startups · Last checked Dec 2026
            </p>
            <div className="sl-grid-2">
              <div className="sl-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 18, marginBottom: 16 }}>By Headquarters City</h3>
                {Object.entries(
                  startups.reduce((acc, s) => ({ ...acc, [s.headquarters]: (acc[s.headquarters] || 0) + 1 }), {})
                ).sort((a, b) => b[1] - a[1]).map(([city, count]) => (
                  <div key={city} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 4 }}>
                      <span>{city}</span>
                      <span className="sl-mono" style={{ color: 'var(--blue)', fontWeight: 600 }}>{count}</span>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: 'var(--bg-alt)', overflow: 'hidden' }}>
                      <div style={{ width: `${(count / startups.length) * 100}%`, height: '100%', background: 'var(--blue)', borderRadius: 999 }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="sl-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 18, marginBottom: 16 }}>By Primary Sector</h3>
                {Object.entries(
                  startups.reduce((acc, s) => ({ ...acc, [s.industry]: (acc[s.industry] || 0) + 1 }), {})
                ).sort((a, b) => b[1] - a[1]).map(([sector, count]) => (
                  <div key={sector} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 4 }}>
                      <span>{sector}</span>
                      <span className="sl-mono" style={{ color: 'var(--coral)', fontWeight: 600 }}>{count}</span>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: 'var(--bg-alt)', overflow: 'hidden' }}>
                      <div style={{ width: `${(count / startups.length) * 100}%`, height: '100%', background: 'var(--coral)', borderRadius: 999 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export function InsightDetailPage() {
  const { slug } = useParams();
  const article = insightsBySlug[slug];

  if (!article) {
    return (
      <PageShell>
        <section className="sl-section">
          <div className="sl-container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h1>Article not found</h1>
            <Link className="sl-btn sl-btn-primary" style={{ marginTop: 20 }} to="/insights">Back to Insights</Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="sl-section">
        <div className="sl-container" style={{ maxWidth: 820 }}>
          <Link to="/insights" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Insights
          </Link>
          <span className="sl-eyebrow">{article.category} · {article.readTime}</span>
          <h1 style={{ fontSize: 'clamp(30px, 4vw, 44px)', lineHeight: 1.15 }}>{article.title}</h1>
          <p style={{ marginTop: 14, fontSize: 18 }}>{article.summary}</p>

          <div style={{ marginTop: 28, borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 9' }}>
            <img src={article.image} alt={article.title} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }} />
          </div>
          {article.imageCaption && (
            <p style={{ marginTop: 8, fontSize: 13, color: 'var(--text-secondary)' }}>{article.imageCaption}</p>
          )}

          <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {article.body.map((para, i) => (
              <p key={i} style={{ fontSize: 17, lineHeight: 1.75, color: 'var(--text-primary)' }}>{para}</p>
            ))}
          </div>

          <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            {article.sourceUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                Primary reference <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
