import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, BookOpen, Bookmark, CheckCircle2, Search, X } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { imageManifest } from '../data/imageManifest.js';
import { knowledgeCategories, knowledgeItems } from '../data/knowledgeCenter.js';
import { useAuth } from '../auth-context.jsx';
import {
  getReadingProgress,
  getSavedItems,
  toggleReadingCompleted,
  toggleSavedItem,
} from '../lib/ecosystemStore.js';

const levels = ['All Levels', 'Beginner', 'Foundational', 'Intermediate', 'Advanced', 'Technical'];

export default function ResourcesPage() {
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(searchParams.get('cat') || 'All');
  const [level, setLevel] = useState('All Levels');
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(() => getSavedItems('resource'));
  const [completed, setCompleted] = useState(() => getReadingProgress());

  useEffect(() => {
    const cat = searchParams.get('cat');
    if (cat && knowledgeCategories.includes(cat)) {
      setCategory(cat);
    }
  }, [searchParams]);

  const toggleSave = async (id) => {
    await toggleSavedItem('resource', id, user?.id || null);
    setSaved(getSavedItems('resource'));
  };

  const handleToggleCompleted = (id) => {
    setCompleted(toggleReadingCompleted(id));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return knowledgeItems.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (level !== 'All Levels' && item.level !== level) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q)
        || item.originalProblem.toLowerCase().includes(q)
        || item.origin.toLowerCase().includes(q)
        || (item.foundersOrContributors || '').toLowerCase().includes(q)
      );
    });
  }, [query, category, level]);

  const progressPct = Math.round((completed.length / knowledgeItems.length) * 100);

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <span className="sl-eyebrow">Startup Learning & Knowledge Center</span>
              <h1>Learn how great ideas become great companies.</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>
                Explore entrepreneurship guides, finance & investment, AI & technology, company case studies, startup histories, and open-source ecosystems.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
                {[
                  { label: 'Entrepreneurship', to: '/resources/entrepreneurship' },
                  { label: 'Finance', to: '/resources/finance' },
                  { label: 'Technology', to: '/resources/technology' },
                  { label: 'Case Studies', to: '/resources/case-studies' },
                  { label: 'Company Histories', to: '/resources/company-histories' },
                  { label: 'Open Source', to: '/resources/open-source' },
                  { label: 'Business Guides', to: '/resources/business-guides' },
                ].map((cat) => (
                  <Link key={cat.to} to={cat.to} className="sl-btn sl-btn-secondary sl-btn-sm">
                    {cat.label}
                  </Link>
                ))}
              </div>
              <div style={{ marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 12, padding: '8px 14px', borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border)', fontSize: 13 }}>
                <CheckCircle2 size={15} color="var(--success)" />
                <span><strong>Reading Progress:</strong> {completed.length} / {knowledgeItems.length} completed ({progressPct}%)</span>
              </div>
            </motion.div>
            <div className="sl-card" style={{ padding: 12 }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <img src={imageManifest.heroes.resources.src} alt={imageManifest.heroes.resources.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                placeholder="Search companies, open-source histories, founders, or playbooks..."
                aria-label="Search knowledge center"
              />
            </div>
            <div className="sl-filters">
              {knowledgeCategories.map((c) => (
                <button key={c} type="button" className={`sl-filter-pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div className="sl-filters" style={{ marginTop: 8 }}>
              {levels.map((lv) => (
                <button key={lv} type="button" className={`sl-filter-pill ${level === lv ? 'active' : ''}`} style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setLevel(lv)}>
                  {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="sl-grid-3">
            {filtered.map((item) => {
              const isSaved = saved.includes(item.id);
              const isDone = completed.includes(item.id);
              return (
                <article key={item.id} className="sl-card" style={{ padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{item.category}</span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {isDone && <CheckCircle2 size={15} color="var(--success)" title="Completed" />}
                      <span className="sl-tag">{item.level}</span>
                    </div>
                  </div>
                  <h3 className="sl-card-title">{item.title}</h3>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>{item.originalProblem}</p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 16 }}>
                    <button type="button" className="sl-btn sl-btn-soft sl-btn-sm" style={{ flex: 1 }} onClick={() => setSelected(item)}>
                      <BookOpen size={14} /> Read Study <ArrowRight size={14} />
                    </button>
                    <button type="button" className={`sl-btn sl-btn-sm ${isSaved ? 'sl-btn-primary' : 'sl-btn-secondary'}`} onClick={() => toggleSave(item.id)} aria-label={`Bookmark ${item.title}`}>
                      <Bookmark size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {selected && (
        <div className="sl-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="sl-modal" role="dialog" aria-modal="true" aria-label={selected.title} onClick={(e) => e.stopPropagation()} style={{ maxWidth: 740, maxHeight: '88vh', overflowY: 'auto' }}>
            <div className="sl-modal-head">
              <div>
                <span className="sl-eyebrow">{selected.category} · {selected.level}</span>
                <h2 style={{ fontSize: 26 }}>{selected.title}</h2>
              </div>
              <button type="button" className="sl-icon-btn" aria-label="Close modal" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14.5 }}>
              <div><strong>Origin Story:</strong> {selected.origin}</div>
              {selected.foundersOrContributors && <div><strong>Founders / Major Contributors:</strong> {selected.foundersOrContributors}</div>}
              <div><strong>Original Problem:</strong> {selected.originalProblem}</div>
              {selected.initialProduct && <div><strong>Initial Product:</strong> {selected.initialProduct}</div>}
              {selected.earlyBusinessModel && <div><strong>Early Business Model:</strong> {selected.earlyBusinessModel}</div>}
              {selected.firstCustomers && <div><strong>First Customers:</strong> {selected.firstCustomers}</div>}
              {selected.majorInnovations && <div><strong>Major Innovations:</strong> {selected.majorInnovations}</div>}
              {selected.growthStrategy && <div><strong>Growth Strategy:</strong> {selected.growthStrategy}</div>}
              {selected.challenges && <div><strong>Major Challenges:</strong> {selected.challenges}</div>}
              {selected.keyDecisions && <div><strong>Important Product Decisions:</strong> {selected.keyDecisions}</div>}
            </div>

            <h3 style={{ fontSize: 17, marginTop: 20, marginBottom: 10 }}>Lessons for New Founders</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {selected.lessons.map((l) => (
                <li key={l} style={{ display: 'flex', gap: 10, fontSize: 14.5 }}>
                  <CheckCircle2 size={17} color="var(--blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{l}</span>
                </li>
              ))}
            </ul>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <button
                type="button"
                className={`sl-btn sl-btn-sm ${completed.includes(selected.id) ? 'sl-btn-primary' : 'sl-btn-secondary'}`}
                onClick={() => handleToggleCompleted(selected.id)}
              >
                <CheckCircle2 size={14} /> {completed.includes(selected.id) ? 'Completed' : 'Mark as Completed'}
              </button>
              <a href={selected.source} target="_blank" rel="noreferrer" className="sl-btn sl-btn-soft sl-btn-sm">
                Source: {selected.sourceLabel || 'Reference'} <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
