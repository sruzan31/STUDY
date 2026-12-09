import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  AppWindow, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Bot, BrainCircuit,
  CalendarDays, CarFront, CheckCircle2, Compass, Cpu, ExternalLink, Filter, Globe,
  Headphones, HeartPulse, LayoutGrid, Leaf, List, MapPin, Rocket, Search, ShieldCheck,
  ShoppingBag, Sparkles, Sprout, Utensils, WalletCards, X,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import StartupCard, { BrandedMediaFallback, CompanyMark } from '../components/StartupCard.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import StorytellingTimeline from '../components/StorytellingTimeline.jsx';
import { startups } from '../data/startups.js';
import { globalCompanies13 } from '../data/globalCompanies13.js';
import { founders } from '../data/founders.js';
import { investors } from '../data/investors.js';
import { opportunities } from '../data/opportunities.js';
import { insights } from '../data/insights.js';
import { ecosystemHubs, startupCategories } from '../data/categories.js';
import { imageManifest } from '../data/imageManifest.js';

const discoverSubcategories = [
  { label: 'Startups', to: '/discover/startups', desc: 'Indian & global ventures' },
  { label: 'Companies', to: '/discover/companies', desc: 'Global tech benchmarks' },
  { label: 'People', to: '/discover/people', desc: 'Founders & operators' },
  { label: 'Products', to: '/discover/products', desc: 'Launches & tools' },
  { label: 'Technologies', to: '/discover/technologies', desc: 'AI, cloud & deep tech' },
  { label: 'Events', to: '/discover/events', desc: 'Demo days & summits' },
];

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
  Cybersecurity: ShieldCheck,
  CleanTech: Leaf,
  Robotics: Bot,
};

const businessModels = ['All Models', 'B2B', 'B2C', 'SaaS', 'Marketplace', 'D2C'];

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

function GlobalLogo({ company }) {
  const [useFavicon, setUseFavicon] = useState(!company.logoSlug);
  const src = useFavicon
    ? `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(company.website)}&sz=128`
    : `https://cdn.simpleicons.org/${company.logoSlug}/3157F6`;

  return (
    <span className="sl-brand-icon" aria-hidden="true">
      <img src={src} alt="" onError={() => { if (!useFavicon) setUseFavicon(true); }} />
    </span>
  );
}

export default function DiscoverPage() {
  const shouldReduceMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const urlCategory = searchParams.get('category');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(
    urlCategory && startupCategories.includes(urlCategory) ? urlCategory : 'All Startups'
  );
  const [cityFilter, setCityFilter] = useState('All Cities');
  const [yearFilter, setYearFilter] = useState('All Years');
  const [stageFilter, setStageFilter] = useState('All Stages');
  const [modelFilter, setModelFilter] = useState('All Models');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedStartup, setSelectedStartup] = useState(null);

  useEffect(() => {
    if (urlCategory && startupCategories.includes(urlCategory)) {
      setCategory(urlCategory);
    }
  }, [urlCategory]);

  const uniqueCities = useMemo(() => ['All Cities', ...Array.from(new Set(startups.map((s) => s.headquarters))).sort()], []);
  const uniqueStages = useMemo(() => ['All Stages', ...Array.from(new Set(startups.map((s) => s.fundingStage)))], []);
  const representedIndustriesCount = useMemo(() => new Set(startups.flatMap((s) => s.categories || [s.industry])).size, []);

  const crossEntityMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      founders: founders.filter((f) => f.name.toLowerCase().includes(q) || f.startup.toLowerCase().includes(q)).slice(0, 4),
      investors: investors.filter((i) => i.name.toLowerCase().includes(q) || i.focus.toLowerCase().includes(q)).slice(0, 4),
      opportunities: opportunities.filter((o) => o.title.toLowerCase().includes(q) || o.organisation.toLowerCase().includes(q)).slice(0, 4),
      insights: insights.filter((a) => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = startups.filter((s) => {
      const cats = s.categories || [s.industry];
      if (category !== 'All Startups' && !cats.includes(category)) return false;
      if (cityFilter !== 'All Cities' && s.headquarters !== cityFilter) return false;
      if (stageFilter !== 'All Stages' && s.fundingStage !== stageFilter) return false;
      if (modelFilter !== 'All Models' && !s.businessModel.toLowerCase().includes(modelFilter.toLowerCase())) return false;
      if (yearFilter === '1996-2010' && (s.foundedYear < 1996 || s.foundedYear > 2010)) return false;
      if (yearFilter === '2011-2015' && (s.foundedYear < 2011 || s.foundedYear > 2015)) return false;
      if (yearFilter === '2016-2025' && s.foundedYear < 2016) return false;
      if (!q) return true;
      const founderText = s.founders.map((f) => f.name).join(' ').toLowerCase();
      const productText = (s.products || []).join(' ').toLowerCase();
      return (
        s.name.toLowerCase().includes(q)
        || s.industry.toLowerCase().includes(q)
        || s.headquarters.toLowerCase().includes(q)
        || s.description.toLowerCase().includes(q)
        || s.problem.toLowerCase().includes(q)
        || productText.includes(q)
        || founderText.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'alpha') return a.name.localeCompare(b.name);
      if (sortBy === 'oldest') return a.foundedYear - b.foundedYear;
      return b.foundedYear - a.foundedYear;
    });
  }, [query, category, cityFilter, yearFilter, stageFilter, modelFilter, sortBy]);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetAll = () => {
    setQuery('');
    setCategory('All Startups');
    setCityFilter('All Cities');
    setYearFilter('All Years');
    setStageFilter('All Stages');
    setModelFilter('All Models');
    setSortBy('recent');
  };

  return (
    <PageShell>
      {/* 1. Bold Editorial Hero */}
      <section className="sl-discover-hero">
        <div className="sl-container">
          <div className="sl-discover-hero-grid">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <span className="sl-eyebrow">Discover · Explore · Connect</span>
              <h1 style={{ fontSize: 'clamp(38px, 4.8vw, 58px)', lineHeight: 1.06 }}>
                Discover the people and companies shaping tomorrow.
              </h1>
              <p style={{ marginTop: 14, fontSize: 15, fontWeight: 700, color: 'var(--blue)' }} className="sl-mono">
                DISCOVER. EXPLORE. CONNECT.
              </p>
              <p style={{ marginTop: 12, fontSize: 17, maxWidth: 560 }}>
                Explore startups, investors, innovative products, technology companies, professionals, and startup events in one connected directory.
              </p>

              <div className="sl-discover-search-row">
                <div className="sl-discover-search-input">
                  <Search size={18} />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search startup, founder, industry, product, or city..."
                    aria-label="Search startups in hero"
                  />
                </div>
                <button type="button" className="sl-btn sl-btn-primary sl-btn-lg" onClick={() => scrollToSection('india-directory')}>
                  Explore Startups <ArrowDown size={16} />
                </button>
                <button type="button" className="sl-btn sl-btn-secondary sl-btn-lg" onClick={() => scrollToSection('categories')}>
                  Browse Industries
                </button>
              </div>

              <div className="sl-logo-strip" style={{ marginTop: 26, paddingTop: 18 }}>
                <span className="sl-logo-strip-label sl-mono">Global & Indian Marks</span>
                {globalCompanies13.slice(0, 5).map((g) => (
                  <a key={g.id} href={g.website} target="_blank" rel="noreferrer" className="sl-logo-pill">
                    <GlobalLogo company={g} />
                    <span>{g.name}</span>
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Right Column: Study Life Discover Hero + Subcategory Quick Tracks */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="sl-card"
              style={{ padding: 14 }}
            >
              <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <img
                  src={imageManifest.heroes.discover.src}
                  alt={imageManifest.heroes.discover.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12 }}>
                {discoverSubcategories.map((sub) => (
                  <Link
                    key={sub.to}
                    to={sub.to}
                    style={{ padding: 10, borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)' }}>{sub.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{sub.desc}</div>
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="sl-stats-strip">
            <CountUpStat value={globalCompanies13.length} label="Global Benchmarks" />
            <CountUpStat value={startups.length} label="Indian Startups" />
            <CountUpStat value={representedIndustriesCount} label="Industries Covered" />
            <CountUpStat value={founders.length} label="Founder Profiles" />
          </div>

          {crossEntityMatches && (
            <div className="sl-card" style={{ padding: 20, marginTop: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--blue)', marginBottom: 12 }}>
                Ecosystem Matches for “{query}”
              </div>
              <div className="sl-tags">
                {crossEntityMatches.founders.map((f) => (
                  <Link key={f.id} to={`/founders/${f.id}`} className="sl-tag">Founder: {f.name} ({f.startup})</Link>
                ))}
                {crossEntityMatches.investors.map((i) => (
                  <Link key={i.id} to={`/investors/${i.id}`} className="sl-tag">Investor: {i.name}</Link>
                ))}
                {crossEntityMatches.opportunities.map((o) => (
                  <Link key={o.id} to="/opportunities" className="sl-tag">Opportunity: {o.title}</Link>
                ))}
                {crossEntityMatches.insights.map((a) => (
                  <Link key={a.id} to={`/insights/${a.id}`} className="sl-tag">Insight: {a.title}</Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Global Companies Showcase (13 Companies) */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Global Technology Leaders (Distinct from Indian Startups)</span>
              <h2>GLOBAL COMPANIES. EXTRAORDINARY IDEAS.</h2>
              <p>
                Explore the companies that changed how the world communicates, builds, works, travels and does business.
              </p>
            </div>
          </div>

          {/* Top 3 Featured Editorial Panels */}
          <div className="sl-grid-3" style={{ marginBottom: 24 }}>
            {globalCompanies13.slice(0, 3).map((c) => (
              <article key={c.id} className="sl-card">
                <div className="sl-card-media">
                  {c.image ? (
                    <img src={c.image} alt={`${c.name} — ${c.founders}`} loading="lazy" />
                  ) : (
                    <BrandedMediaFallback startup={{ name: c.name, headquarters: c.headquarters, logoUrl: c.logoSlug ? `https://cdn.simpleicons.org/${c.logoSlug}/3157F6` : null, faviconUrl: `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(c.website)}&sz=128` }} />
                  )}
                  <span className="sl-card-badge">{c.industry}</span>
                </div>
                <div className="sl-card-body">
                  <div className="sl-brand-chip">
                    <GlobalLogo company={c} />
                    <h3 className="sl-card-title">{c.name}</h3>
                  </div>
                  <p className="sl-card-desc">{c.description}</p>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Product:</strong> {c.product}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Founders:</strong> {c.founders}
                  </div>
                  <a href={c.website} target="_blank" rel="noreferrer" className="sl-btn sl-btn-soft sl-btn-sm" style={{ marginTop: 'auto' }}>
                    Explore Company <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Remaining 10 Global Companies in Clean Editorial Grid */}
          <div className="sl-grid-2">
            {globalCompanies13.slice(3).map((c) => (
              <article key={c.id} className="sl-card" style={{ padding: 20, flexDirection: 'row', gap: 18, alignItems: 'center' }}>
                <div style={{ width: 92, height: 92, borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0, background: 'var(--soft-blue)', display: 'grid', placeItems: 'center' }}>
                  {c.image ? (
                    <img src={c.image} alt={`${c.name} — ${c.founders}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} loading="lazy" />
                  ) : (
                    <img
                      src={c.logoSlug ? `https://cdn.simpleicons.org/${c.logoSlug}/3157F6` : `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(c.website)}&sz=128`}
                      alt={`${c.name} logo`}
                      style={{ width: 40, height: 40, objectFit: 'contain' }}
                    />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div className="sl-brand-chip">
                      <GlobalLogo company={c} />
                      <h3 style={{ fontSize: 18 }}>{c.name}</h3>
                    </div>
                    <span className="sl-tag sl-mono" style={{ fontSize: 10.5 }}>{c.industry}</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>{c.description}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 10, flexWrap: 'wrap' }}>
                    <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{c.founders}</span>
                    <a href={c.website} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Explore Company <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3 & 4. India's Next Generation of Innovation (Directory) */}
      <section id="india-directory" className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Indian Startup Directory</span>
              <h2>INDIA’S NEXT GENERATION OF INNOVATION</h2>
              <p>
                Meet the ambitious Indian startups building new products, solving real problems and creating the next generation of global businesses.
              </p>
            </div>
          </div>

          <div id="categories" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div className="sl-search-box" style={{ maxWidth: 420 }}>
                <Search size={16} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by startup, founder, product, or technology..."
                  aria-label="Filter startups"
                  style={{ height: 42 }}
                />
              </div>
              <button
                type="button"
                className="sl-btn sl-btn-secondary sl-btn-sm"
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                <Filter size={14} /> {mobileFiltersOpen ? 'Hide Filters' : 'Filters & Sort'}
              </button>
            </div>

            <div className="sl-filter-selects" style={{ display: mobileFiltersOpen ? 'grid' : undefined }}>
              <select className="sl-select" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} aria-label="Filter by city">
                {uniqueCities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <select className="sl-select" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} aria-label="Filter by founding year">
                <option value="All Years">All Years</option>
                <option value="1996-2010">1996 – 2010</option>
                <option value="2011-2015">2011 – 2015</option>
                <option value="2016-2025">2016 – Present</option>
              </select>

              <select className="sl-select" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} aria-label="Filter by startup stage">
                {uniqueStages.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>

              <select className="sl-select" value={modelFilter} onChange={(e) => setModelFilter(e.target.value)} aria-label="Filter by business model">
                {businessModels.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>

              <select className="sl-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort startups">
                <option value="recent">Sort: Recently Founded</option>
                <option value="alpha">Sort: Alphabetical (A–Z)</option>
                <option value="oldest">Sort: Oldest Startups</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="sl-mono">Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> of {startups.length} Indian startups</span>
                {(query || category !== 'All Startups' || cityFilter !== 'All Cities' || yearFilter !== 'All Years' || stageFilter !== 'All Stages' || modelFilter !== 'All Models') && (
                  <button type="button" onClick={resetAll} style={{ background: 'none', border: 0, color: 'var(--blue)', fontWeight: 600, cursor: 'pointer' }}>
                    Reset all filters
                  </button>
                )}
              </div>

              <div className="sl-view-toggle" role="group" aria-label="View mode">
                <button type="button" className={`sl-view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
                  <LayoutGrid size={14} /> GRID
                </button>
                <button type="button" className={`sl-view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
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
                      {s.image ? <img src={s.image} alt={s.imageCaption || s.name} loading="lazy" /> : <BrandedMediaFallback startup={s} />}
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
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 168 }}>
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

      {/* 6. THE PEOPLE BEHIND THE IDEAS (Continuous Founder Carousel) */}
      <FounderCarousel />

      {/* 7. FROM A SMALL IDEA TO A GLOBAL COMPANY (Interactive Storytelling Timeline) */}
      <StorytellingTimeline />

      {/* Startups by City */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Startups by City</span>
              <h2>Explore India’s Innovation Hubs</h2>
              <p>Discover startups headquartered in Bengaluru, Delhi NCR, Mumbai, Chennai, Hyderabad, Pune, and Ahmedabad.</p>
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
                          <button key={hs.id} type="button" className="sl-tag" style={{ cursor: 'pointer' }} onClick={() => setSelectedStartup(hs)}>
                            {hs.name}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="sl-card-meta">
                      <span className="sl-mono"><Compass size={13} /> {hubStartups.length > 0 ? `${hubStartups.length} profiled startups` : 'Emerging hub'}</span>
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
          <motion.div className="sl-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedStartup(null)}>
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
                      <span className="sl-tag sl-mono">{selectedStartup.businessModel}</span>
                    </div>
                    <h2 style={{ fontSize: 32 }}>{selectedStartup.name}</h2>
                  </div>
                </div>
                <button type="button" className="sl-icon-btn" aria-label="Close details" onClick={() => setSelectedStartup(null)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 9', marginBottom: 20 }}>
                {selectedStartup.image ? (
                  <img src={selectedStartup.image} alt={selectedStartup.imageCaption || selectedStartup.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }} />
                ) : (
                  <BrandedMediaFallback startup={selectedStartup} />
                )}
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
                <h3 style={{ fontSize: 16, marginBottom: 8 }}>What They Build</h3>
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

              <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {selectedStartup.sourceUrls.map((src) => (
                    <a key={src.href} href={src.href} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {src.label} <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
                <Link className="sl-btn sl-btn-primary sl-btn-sm" to={`/startups/${selectedStartup.slug}`}>
                  Open Full Company Profile <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
