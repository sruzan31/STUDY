import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  AppWindow, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, BrainCircuit,
  CalendarDays, CarFront, CheckCircle2, Compass, Cpu, ExternalLink, Globe,
  Headphones, HeartPulse, LayoutGrid, List, MapPin, Rocket, Search, ShoppingBag,
  Sparkles, Sprout, Utensils, WalletCards, X,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import StartupCard, { CompanyMark } from '../components/StartupCard.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import { startups, startupsBySlug } from '../data/startups.js';
import { founders } from '../data/founders.js';
import { ecosystemHubs, startupCategories } from '../data/categories.js';

const categoryIcons = {
  'All Startups': Sparkles,
  'Artificial Intelligence & Machine Learning': BrainCircuit,
  FinTech: WalletCards,
  EdTech: BookOpen,
  HealthTech: HeartPulse,
  'E-commerce': ShoppingBag,
  SaaS: AppWindow,
  FoodTech: Utensils,
  'Mobility & EV': CarFront,
  SpaceTech: Rocket,
  Agritech: Sprout,
  DeepTech: Cpu,
  'Consumer Technology': Headphones,
};

const editorialSpotlights = [
  { label: 'Featured', badgeClass: '', slug: 'zerodha' },
  { label: 'Trending', badgeClass: 'sl-badge-coral', slug: 'zepto' },
  { label: 'Emerging SpaceTech', badgeClass: 'sl-badge-lavender', slug: 'agnikul-cosmos' },
];

function CountUpStat({ value, label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, shouldReduceMotion]);

  return (
    <div ref={ref} className="sl-stat-box">
      <strong>{display}</strong>
      <span className="sl-mono">{label}</span>
    </div>
  );
}

const heroFounders = [
  { className: 'sl-tile-1', src: '/images/founders/nithin-kamath.jpg', name: 'Nithin Kamath', meta: 'Zerodha · FinTech' },
  { className: 'sl-tile-2', src: '/images/founders/shashank-kumar.png', name: 'Shashank Kumar', meta: 'Razorpay · Payments' },
  { className: 'sl-tile-3', src: '/images/founders/tarun-mehta.jpg', name: 'Tarun Mehta', meta: 'Ather Energy · EV' },
  { className: 'sl-tile-4', src: '/images/founders/vidit-aatrey.webp', name: 'Vidit Aatrey', meta: 'Meesho' },
  { className: 'sl-tile-5', src: '/images/founders/aadit-palicha.jpg', name: 'Aadit Palicha', meta: 'Zepto' },
  { className: 'sl-tile-6', src: '/images/founders/srinath-ravichandran.webp', name: 'Srinath Ravichandran', meta: 'Agnikul' },
];

export default function DiscoverPage() {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All Startups');
  const [cityFilter, setCityFilter] = useState('All Cities');
  const [yearFilter, setYearFilter] = useState('All Years');
  const [stageFilter, setStageFilter] = useState('All Stages');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedStartup, setSelectedStartup] = useState(null);

  const uniqueCities = useMemo(() => ['All Cities', ...Array.from(new Set(startups.map((s) => s.headquarters))).sort()], []);
  const uniqueStages = useMemo(() => ['All Stages', ...Array.from(new Set(startups.map((s) => s.fundingStage)))], []);
  const representedIndustriesCount = useMemo(() => new Set(startups.flatMap((s) => s.categories || [s.industry])).size, []);
  const representedCitiesCount = useMemo(() => new Set(startups.map((s) => s.headquarters)).size, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = startups.filter((s) => {
      const cats = s.categories || [s.industry];
      if (category !== 'All Startups' && !cats.includes(category)) return false;
      if (cityFilter !== 'All Cities' && s.headquarters !== cityFilter) return false;
      if (stageFilter !== 'All Stages' && s.fundingStage !== stageFilter) return false;
      if (yearFilter === '1996-2010' && (s.foundedYear < 1996 || s.foundedYear > 2010)) return false;
      if (yearFilter === '2011-2015' && (s.foundedYear < 2011 || s.foundedYear > 2015)) return false;
      if (yearFilter === '2016-2025' && s.foundedYear < 2016) return false;
      if (!q) return true;
      const founderText = s.founders.map((f) => f.name).join(' ').toLowerCase();
      return (
        s.name.toLowerCase().includes(q)
        || s.industry.toLowerCase().includes(q)
        || s.headquarters.toLowerCase().includes(q)
        || s.description.toLowerCase().includes(q)
        || founderText.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'alpha') return a.name.localeCompare(b.name);
      if (sortBy === 'oldest') return a.foundedYear - b.foundedYear;
      return b.foundedYear - a.foundedYear;
    });
  }, [query, category, cityFilter, yearFilter, stageFilter, sortBy]);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetAll = () => {
    setQuery('');
    setCategory('All Startups');
    setCityFilter('All Cities');
    setYearFilter('All Years');
    setStageFilter('All Stages');
    setSortBy('recent');
  };

  return (
    <PageShell>
      {/* Hero */}
      <section className="sl-discover-hero">
        <div className="sl-container">
          <div className="sl-discover-hero-grid">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="sl-eyebrow">India Startup Directory</span>
              <h1 style={{ fontSize: 'clamp(36px, 4.6vw, 56px)', lineHeight: 1.07 }}>
                Discover the Startups Shaping India’s Future.
              </h1>
              <p style={{ marginTop: 16, fontSize: 17, maxWidth: 560 }}>
                Explore India’s most innovative startups, meet the founders behind them, understand their ideas, and discover the companies building tomorrow.
              </p>

              <div className="sl-discover-search-row">
                <div className="sl-discover-search-input">
                  <Search size={18} />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search startups, founders, industries, or cities..."
                    aria-label="Search startups in hero"
                  />
                </div>
                <button type="button" className="sl-btn sl-btn-primary sl-btn-lg" onClick={() => scrollToSection('directory')}>
                  Explore Startups <ArrowDown size={16} />
                </button>
                <button type="button" className="sl-btn sl-btn-secondary sl-btn-lg" onClick={() => scrollToSection('categories')}>
                  Browse Categories
                </button>
              </div>

              <div className="sl-floating-logos">
                {startups.slice(0, 6).map((s, i) => (
                  <motion.button
                    key={s.id}
                    type="button"
                    className="sl-floating-logo-chip"
                    onClick={() => setSelectedStartup(s)}
                    animate={shouldReduceMotion ? undefined : { y: [0, i % 2 === 0 ? -3 : 3, 0] }}
                    transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ cursor: 'pointer' }}
                  >
                    <img src={s.logoUrl || s.faviconUrl} alt="" />
                    <span>{s.name}</span>
                  </motion.button>
                ))}
              </div>

              <div className="sl-stats-strip">
                <CountUpStat value={startups.length} label="Startups Discovered" />
                <CountUpStat value={representedIndustriesCount} label="Industries Represented" />
                <CountUpStat value={representedCitiesCount} label="Cities Covered" />
                <CountUpStat value={founders.length} label="Founder Profiles" />
              </div>
            </motion.div>

            <motion.div
              className="sl-hero-collage"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08 }}
            >
              {heroFounders.map((tile, idx) => (
                <motion.div
                  key={tile.name}
                  className={`sl-collage-tile ${tile.className}`}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.05 }}
                >
                  <img src={tile.src} alt={tile.name} />
                  <div className="sl-collage-caption">
                    <div>
                      <b>{tile.name}</b>
                      <span>{tile.meta}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured, Trending & Emerging Startups */}
      <section className="sl-section sl-section-alt" style={{ padding: '56px 0' }}>
        <div className="sl-container">
          <div style={{ marginBottom: 24 }}>
            <span className="sl-eyebrow">Editorial Spotlight</span>
            <h2 style={{ fontSize: 'clamp(26px, 3vw, 36px)' }}>Featured, Trending & Emerging Companies</h2>
          </div>
          <div className="sl-spotlight-grid">
            {editorialSpotlights.map((item) => {
              const s = startupsBySlug[item.slug];
              if (!s) return null;
              return (
                <article
                  key={s.id}
                  className="sl-card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedStartup(s)}
                >
                  <div className="sl-card-media">
                    <img src={s.image} alt={s.imageCaption || s.name} loading="lazy" />
                    <span className={`sl-card-badge ${item.badgeClass}`}>{item.label}</span>
                  </div>
                  <div className="sl-card-body">
                    <div className="sl-brand-chip">
                      <CompanyMark startup={s} />
                      <h3 className="sl-card-title">{s.name}</h3>
                    </div>
                    <p className="sl-card-desc">{s.description}</p>
                    <div className="sl-card-meta">
                      <span className="sl-mono">{s.industry}</span>
                      <span>·</span>
                      <span className="sl-mono">{s.headquarters}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories & Directory */}
      <section id="directory" className="sl-section">
        <div className="sl-container">
          <div id="categories" style={{ marginBottom: 24 }}>
            <span className="sl-eyebrow">Explore by Category</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {startupCategories.map((cat) => {
                const Icon = categoryIcons[cat] || Sparkles;
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`sl-category-pill ${active ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    <Icon size={15} />
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sl-filter-panel">
            <div className="sl-filter-selects">
              <div className="sl-search-box" style={{ maxWidth: 'none' }}>
                <Search size={16} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by startup, founder, or keyword..."
                  aria-label="Filter startups"
                  style={{ height: 42 }}
                />
              </div>

              <select className="sl-select" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} aria-label="Filter by city">
                {uniqueCities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <select className="sl-select" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} aria-label="Filter by founding year">
                <option value="All Years">All Years</option>
                <option value="1996-2010">1996 – 2010</option>
                <option value="2011-2015">2011 – 2015</option>
                <option value="2016-2025">2016 – Present</option>
              </select>

              <select className="sl-select" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} aria-label="Filter by funding stage">
                {uniqueStages.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>

              <select className="sl-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort startups">
                <option value="recent">Sort: Recently Founded</option>
                <option value="alpha">Sort: Alphabetical (A–Z)</option>
                <option value="oldest">Sort: Oldest Startups</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="sl-mono">Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> of {startups.length} startups</span>
                {(query || category !== 'All Startups' || cityFilter !== 'All Cities' || yearFilter !== 'All Years' || stageFilter !== 'All Stages') && (
                  <button type="button" onClick={resetAll} style={{ background: 'none', border: 0, color: 'var(--blue)', fontWeight: 600, cursor: 'pointer' }}>
                    Reset all filters
                  </button>
                )}
              </div>

              <div className="sl-view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={`sl-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid size={14} /> GRID
                </button>
                <button
                  type="button"
                  className={`sl-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  <List size={14} /> LIST
                </button>
              </div>
            </div>
          </div>

          {filtered.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="sl-grid-3">
                {filtered.map((startup, idx) => (
                  <StartupCard key={startup.id} startup={startup} index={idx} onDetails={setSelectedStartup} />
                ))}
              </div>
            ) : (
              <div className="sl-list-stack">
                {filtered.map((s) => (
                  <article key={s.id} className="sl-list-row">
                    <div className="sl-list-thumb">
                      <img src={s.image} alt={s.imageCaption || s.name} loading="lazy" />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                        <CompanyMark startup={s} />
                        <h3 style={{ fontSize: 19 }}>{s.name}</h3>
                        <span className="sl-tag sl-tag-lavender sl-mono">{s.industry}</span>
                        <span className="sl-tag sl-mono">{s.fundingStage}</span>
                      </div>
                      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>{s.description}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12.5, color: 'var(--text-secondary)' }} className="sl-mono">
                        <span>Founders: {s.founders.map((f) => f.name).join(', ')}</span>
                        <span>· {s.headquarters}</span>
                        <span>· Founded {s.foundedYear}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 150 }}>
                      <button type="button" className="sl-btn sl-btn-soft sl-btn-sm" onClick={() => setSelectedStartup(s)}>
                        View Details <ArrowRight size={14} />
                      </button>
                      <a href={s.website} target="_blank" rel="noreferrer" className="sl-btn sl-btn-secondary sl-btn-sm">
                        Visit Website <ExternalLink size={13} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div style={{ padding: '56px 24px', textAlign: 'center', border: '1px solid var(--border)', borderRadius: 18, background: 'var(--bg-secondary)' }}>
              <h3>No startups match these filters</h3>
              <p style={{ marginTop: 8 }}>Try clearing your search or selecting “All Startups”.</p>
              <button type="button" className="sl-btn sl-btn-primary sl-btn-sm" style={{ marginTop: 18 }} onClick={resetAll}>
                Show All Startups
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Founder Stories Carousel */}
      <FounderCarousel />

      {/* Indian Startup Ecosystem Hubs */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Indian Startup Ecosystem</span>
              <h2>Explore India’s Innovation Hubs</h2>
              <p>
                Discover the cities driving India’s startup creation—from Bengaluru and Delhi NCR to Mumbai, Chennai, Hyderabad, Pune, and Ahmedabad.
              </p>
            </div>
          </div>

          <div className="sl-grid-3">
            {ecosystemHubs.map((hub, idx) => {
              const hubStartups = startups.filter((s) => {
                if (hub.id === 'delhi-ncr') return ['Gurugram', 'Noida', 'New Delhi'].includes(s.headquarters);
                return s.headquarters.toLowerCase() === hub.city.toLowerCase();
              });
              return (
                <motion.article
                  key={hub.id}
                  className="sl-card"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.04 }}
                >
                  <div className="sl-card-media">
                    <img src={hub.image} alt={`${hub.city}, ${hub.state}`} loading="lazy" />
                    <span className="sl-card-badge">{hub.state}</span>
                  </div>
                  <div className="sl-card-body">
                    <h3 className="sl-card-title">{hub.city}</h3>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{hub.focus}</div>
                    <p className="sl-card-desc">{hub.summary}</p>
                    {hubStartups.length > 0 && (
                      <div className="sl-tags" style={{ marginTop: 6 }}>
                        {hubStartups.map((hs) => (
                          <button
                            key={hs.id}
                            type="button"
                            className="sl-tag"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelectedStartup(hs)}
                          >
                            {hs.name}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="sl-card-meta">
                      <span className="sl-mono"><Compass size={13} /> {hubStartups.length > 0 ? `${hubStartups.length} featured startups` : 'Emerging hub'}</span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Startup Details Modal */}
      <AnimatePresence>
        {selectedStartup && (
          <motion.div
            className="sl-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStartup(null)}
          >
            <motion.div
              className="sl-modal"
              role="dialog"
              aria-modal="true"
              aria-label={selectedStartup.name}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sl-modal-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CompanyMark startup={selectedStartup} />
                  <div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{selectedStartup.industry}</span>
                      <span className="sl-tag sl-tag-lavender sl-mono">{selectedStartup.fundingStage}</span>
                    </div>
                    <h2 style={{ fontSize: 32 }}>{selectedStartup.name}</h2>
                  </div>
                </div>
                <button type="button" className="sl-icon-btn" aria-label="Close details" onClick={() => setSelectedStartup(null)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 9', marginBottom: 20 }}>
                <img
                  src={selectedStartup.image}
                  alt={selectedStartup.imageCaption || selectedStartup.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
                />
              </div>

              <p style={{ fontSize: 15.5, color: 'var(--text-primary)', lineHeight: 1.7 }}>{selectedStartup.description}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 16, fontSize: 13.5, color: 'var(--text-secondary)' }} className="sl-mono">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={14} /> {selectedStartup.headquarters}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><CalendarDays size={14} /> Founded {selectedStartup.foundedYear}</span>
                <a href={selectedStartup.website} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--blue)', fontWeight: 600 }}>
                  <Globe size={14} /> Official Website <ExternalLink size={12} />
                </a>
              </div>

              <div style={{ marginTop: 22 }}>
                <h3 style={{ fontSize: 16, marginBottom: 8 }}>Mission & Products</h3>
                <p style={{ fontSize: 14 }}>{selectedStartup.mission}</p>
                <div className="sl-tags" style={{ marginTop: 10 }}>
                  {selectedStartup.products.map((p) => <span key={p} className="sl-tag sl-tag-lavender">{p}</span>)}
                </div>
              </div>

              <div style={{ marginTop: 22 }}>
                <h3 style={{ fontSize: 16, marginBottom: 10 }}>Key Milestones</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selectedStartup.milestones.map((m) => (
                    <li key={m} style={{ display: 'flex', gap: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
                      <CheckCircle2 size={16} color="var(--blue)" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ marginTop: 22 }}>
                <h3 style={{ fontSize: 16, marginBottom: 12 }}>Founders</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  {selectedStartup.founders.map((f) => (
                    <div key={f.id || f.name} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                      {f.image ? (
                        <img src={f.image} alt={f.name} style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover', objectPosition: 'center 20%', flexShrink: 0 }} />
                      ) : (
                        <div className="sl-initials-fallback" style={{ width: 52, height: 52, borderRadius: 12, fontSize: 18, flexShrink: 0 }}>
                          {f.name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{f.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{f.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {selectedStartup.sourceUrls.map((src) => (
                    <a key={src.href} href={src.href} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {src.label} <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
                <Link className="sl-btn sl-btn-primary sl-btn-sm" to={`/startups/${selectedStartup.slug}`}>
                  Open Full Profile Page <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
