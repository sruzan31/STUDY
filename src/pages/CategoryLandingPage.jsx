import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, ExternalLink, Search } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import StartupCard from '../components/StartupCard.jsx';
import { Reveal, PageTransition, SectionHeader } from '../components/StudyLifeMotion.jsx';
import { categoryPageConfigs } from '../data/categoryPages.js';
import { startups } from '../data/startups.js';
import { globalCompanies13 } from '../data/globalCompanies13.js';
import { founders } from '../data/founders.js';
import { investors } from '../data/investors.js';
import { fundingPrograms } from '../data/fundingPrograms.js';
import { opportunities } from '../data/opportunities.js';
import { knowledgeItems } from '../data/knowledgeCenter.js';
import { experts } from '../data/experts.js';
import { communityPostsSeed, ecosystemEventsSeed, productLaunchesSeed } from '../data/ecosystemExtensions.js';

export default function CategoryLandingPage({ routePath }) {
  const { pathname } = useLocation();
  const key = routePath || pathname;
  const config = categoryPageConfigs[key];
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    if (!config) return [];
    const q = query.trim().toLowerCase();
    let base = [];

    switch (config.dataset) {
      case 'startups':
        base = config.filterFn ? startups.filter(config.filterFn) : startups;
        if (base.length === 0) base = startups.slice(0, 6);
        return base.filter(
          (s) =>
            !q ||
            s.name.toLowerCase().includes(q) ||
            s.sector.toLowerCase().includes(q) ||
            s.city.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q)
        );
      case 'globalCompanies':
        return globalCompanies13.filter(
          (c) => !q || c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
        );
      case 'founders':
        return founders.filter(
          (f) => !q || f.name.toLowerCase().includes(q) || f.company.toLowerCase().includes(q) || f.role.toLowerCase().includes(q)
        );
      case 'investors':
        base = config.filterFn ? investors.filter(config.filterFn) : investors;
        if (base.length === 0) base = investors;
        return base.filter(
          (i) => !q || i.name.toLowerCase().includes(q) || i.type.toLowerCase().includes(q) || i.sectorFocus.toLowerCase().includes(q)
        );
      case 'funding':
        base = config.filterFn ? fundingPrograms.filter(config.filterFn) : fundingPrograms;
        if (base.length === 0) base = fundingPrograms;
        return base.filter(
          (f) => !q || f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q) || f.provider.toLowerCase().includes(q)
        );
      case 'opportunities':
        base = config.filterFn ? opportunities.filter(config.filterFn) : opportunities;
        if (base.length === 0) base = opportunities;
        return base.filter(
          (o) => !q || o.title.toLowerCase().includes(q) || o.organization.toLowerCase().includes(q) || o.type.toLowerCase().includes(q)
        );
      case 'resources':
        return knowledgeItems.filter(
          (k) => !q || k.title.toLowerCase().includes(q) || k.category.toLowerCase().includes(q) || k.summary.toLowerCase().includes(q)
        );
      case 'experts':
        return experts.filter(
          (e) => !q || e.name.toLowerCase().includes(q) || e.expertise.toLowerCase().includes(q) || e.role.toLowerCase().includes(q)
        );
      case 'products':
        return productLaunchesSeed.filter(
          (p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q)
        );
      case 'events':
        return ecosystemEventsSeed.filter(
          (e) => !q || e.title.toLowerCase().includes(q) || e.city.toLowerCase().includes(q) || e.type.toLowerCase().includes(q)
        );
      case 'communityPosts':
        return communityPostsSeed.filter(
          (p) => !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.body.toLowerCase().includes(q)
        );
      case 'technologies':
        return startups
          .filter((s) => ['AI', 'SaaS', 'Developer', 'FinTech', 'Space', 'EV'].some((t) => s.sector.includes(t)))
          .filter((s) => !q || s.name.toLowerCase().includes(q) || s.sector.toLowerCase().includes(q));
      default:
        return [];
    }
  }, [config, query]);

  if (!config) {
    return (
      <PageShell>
        <section className="sl-section">
          <div className="sl-container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h1>Category not found</h1>
            <p style={{ marginTop: 12 }}>Explore the main Study Life ecosystem directories instead.</p>
            <div style={{ marginTop: 20 }}>
              <Link to="/discover" className="sl-btn sl-btn-primary">Open Discover</Link>
            </div>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageTransition>
        {/* Category Hero */}
        <section className="sl-hero">
          <div className="sl-container">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 18 }}>
              <Link to="/" style={{ color: 'var(--text-secondary)' }}>Home</Link>
              <span>/</span>
              <Link to={config.parentPath} style={{ color: 'var(--text-secondary)' }}>{config.section}</Link>
              <span>/</span>
              <span style={{ color: 'var(--blue)' }}>{config.eyebrow.split('·')[1]?.trim() || config.title}</span>
            </div>

            <div className="sl-hero-grid">
              <div>
                <span className="sl-eyebrow">{config.eyebrow}</span>
                <h1 className="sl-h1" style={{ marginTop: 16 }}>{config.title}</h1>
                <p style={{ fontSize: 18, marginTop: 16, lineHeight: 1.65 }}>{config.subtitle}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 20 }}>
                  {config.highlights.map((item) => (
                    <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, fontWeight: 500, color: 'var(--navy)' }}>
                      <CheckCircle2 size={16} color="#16A34A" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26 }}>
                  <Link to={config.cta.to} className="sl-btn sl-btn-primary">
                    {config.cta.label} <ArrowRight size={16} />
                  </Link>
                  <Link to={config.parentPath} className="sl-btn sl-btn-secondary">
                    Back to {config.section}
                  </Link>
                </div>
              </div>

              <div className="sl-card" style={{ padding: 14 }}>
                <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10', background: 'var(--bg-muted)' }}>
                  <img
                    src={config.image}
                    alt={config.imageAlt}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, padding: '0 4px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  <span>Curated {config.section} Track</span>
                  <span style={{ fontWeight: 700, color: 'var(--navy)' }}>{items.length} Verified Records</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Search & Directory Results */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
              <div>
                <h2 className="sl-section-title" style={{ fontSize: 30 }}>Explore {config.eyebrow.split('·')[1]?.trim() || config.section}</h2>
                <p style={{ fontSize: 15, marginTop: 6 }}>Filter verified records in this track or open individual dossiers.</p>
              </div>
              <div style={{ position: 'relative', minWidth: 280, flex: '0 1 360px' }}>
                <Search size={16} color="#64748B" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${config.section.toLowerCase()}...`}
                  aria-label={`Search ${config.title}`}
                  style={{
                    width: '100%',
                    height: 46,
                    padding: '0 14px 0 40px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: '#fff',
                    fontSize: 14.5,
                  }}
                />
              </div>
            </div>

            {items.length === 0 ? (
              <div className="sl-card" style={{ padding: 40, textAlign: 'center' }}>
                <h3>No matching records found</h3>
                <p style={{ marginTop: 8 }}>Try clearing your search query or explore the broader {config.section} directory.</p>
                <div style={{ marginTop: 16 }}>
                  <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => setQuery('')}>
                    Reset search
                  </button>
                </div>
              </div>
            ) : (
              <Reveal>
                {(config.dataset === 'startups' || config.dataset === 'technologies') && (
                  <div className="sl-grid-3">
                    {items.map((startup) => (
                      <StartupCard key={startup.slug} startup={startup} />
                    ))}
                  </div>
                )}

                {config.dataset === 'globalCompanies' && (
                  <div className="sl-grid-3">
                    {items.map((c) => (
                      <div key={c.slug} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {c.image && (
                            <img src={c.image} alt={c.name} loading="lazy" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover' }} />
                          )}
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 16.5, color: 'var(--navy)' }}>{c.name}</div>
                            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{c.industry} · Founded {c.founded}</div>
                          </div>
                        </div>
                        <p style={{ fontSize: 14, lineHeight: 1.6 }}>{c.description}</p>
                        <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                          <span style={{ color: 'var(--text-secondary)' }}>{c.hq}</span>
                          <a href={c.website} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            Website <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {config.dataset === 'founders' && (
                  <div className="sl-grid-3">
                    {items.map((f) => (
                      <Link key={f.slug} to={`/founders/${f.slug}`} className="sl-card" style={{ padding: 20, display: 'flex', gap: 14, alignItems: 'center' }}>
                        <img
                          src={f.localImage}
                          alt={f.name}
                          loading="lazy"
                          style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)' }}>{f.name}</div>
                          <div style={{ fontSize: 13.5, color: 'var(--blue)', fontWeight: 600 }}>{f.company}</div>
                          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{f.role}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {config.dataset === 'investors' && (
                  <div className="sl-grid-2">
                    {items.map((inv) => (
                      <Link key={inv.slug} to={`/investors/${inv.slug}`} className="sl-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span className="sl-badge sl-badge-indigo">{inv.type}</span>
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>{inv.stageFocus}</span>
                        </div>
                        <h3 style={{ fontSize: 20 }}>{inv.name}</h3>
                        <p style={{ fontSize: 14.5 }}>{inv.thesis}</p>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          Sectors: <strong style={{ color: 'var(--navy)' }}>{inv.sectorFocus}</strong> · HQ: {inv.hq}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {config.dataset === 'funding' && (
                  <div className="sl-grid-2">
                    {items.map((prog) => (
                      <div key={prog.id} className="sl-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="sl-badge sl-badge-blue">{prog.type}</span>
                          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)' }}>{prog.amountLabel}</span>
                        </div>
                        <h3 style={{ fontSize: 19 }}>{prog.name}</h3>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{prog.provider} · {prog.stage}</div>
                        <p style={{ fontSize: 14 }}>{prog.eligibility}</p>
                        <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{prog.equityModel}</span>
                          <a href={prog.officialUrl} target="_blank" rel="noreferrer" className="sl-btn sl-btn-secondary sl-btn-sm">
                            Official Source <ExternalLink size={13} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {config.dataset === 'opportunities' && (
                  <div className="sl-grid-2">
                    {items.map((opp) => (
                      <div key={opp.id} className="sl-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="sl-badge sl-badge-saffron">{opp.type}</span>
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{opp.location}</span>
                        </div>
                        <h3 style={{ fontSize: 19 }}>{opp.title}</h3>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>{opp.organization}</div>
                        <p style={{ fontSize: 14 }}>{opp.description}</p>
                        <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                          <Link to="/opportunities" className="sl-btn sl-btn-primary sl-btn-sm">
                            View & Apply <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {config.dataset === 'resources' && (
                  <div className="sl-grid-2">
                    {items.map((item) => (
                      <div key={item.id} className="sl-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="sl-badge sl-badge-indigo">{item.category}</span>
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{item.readTime}</span>
                        </div>
                        <h3 style={{ fontSize: 19 }}>{item.title}</h3>
                        <p style={{ fontSize: 14.5 }}>{item.summary}</p>
                        <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                          <Link to="/resources" className="sl-btn sl-btn-secondary sl-btn-sm">
                            Read Full Guide in Knowledge Center <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {config.dataset === 'experts' && (
                  <div className="sl-grid-3">
                    {items.map((ex) => (
                      <Link key={ex.slug} to={`/experts/${ex.slug}`} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <span className="sl-badge sl-badge-blue">{ex.expertise}</span>
                        <h3 style={{ fontSize: 18 }}>{ex.name}</h3>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>{ex.role}</div>
                        <p style={{ fontSize: 14 }}>{ex.bio}</p>
                      </Link>
                    ))}
                  </div>
                )}

                {config.dataset === 'products' && (
                  <div className="sl-grid-3">
                    {items.map((p) => (
                      <div key={p.id} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="sl-badge sl-badge-indigo">{p.category}</span>
                          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)' }}>▲ {p.upvotes}</span>
                        </div>
                        <h3 style={{ fontSize: 18 }}>{p.name}</h3>
                        <p style={{ fontSize: 14 }}>{p.tagline}</p>
                        <Link to="/community" style={{ marginTop: 'auto', fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>
                          Inspect in Community →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}

                {config.dataset === 'events' && (
                  <div className="sl-grid-2">
                    {items.map((ev) => (
                      <div key={ev.id} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span className="sl-badge sl-badge-saffron">{ev.type}</span>
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{ev.dateLabel}</span>
                        </div>
                        <h3 style={{ fontSize: 19 }}>{ev.title}</h3>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--navy)' }}>{ev.city} · {ev.organizer}</div>
                        <p style={{ fontSize: 14 }}>{ev.summary}</p>
                        <Link to="/community" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ alignSelf: 'flex-start', marginTop: 6 }}>
                          RSVP in Community <ArrowRight size={14} />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}

                {config.dataset === 'communityPosts' && (
                  <div className="sl-grid-2">
                    {items.map((post) => (
                      <div key={post.id} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <span className="sl-badge sl-badge-blue" style={{ alignSelf: 'flex-start' }}>{post.category}</span>
                        <h3 style={{ fontSize: 19 }}>{post.title}</h3>
                        <p style={{ fontSize: 14 }}>{post.body}</p>
                        <Link to="/community" style={{ marginTop: 'auto', fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>
                          Join Discussion →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </Reveal>
            )}
          </div>
        </section>

        {/* Related Subcategories */}
        <section className="sl-section">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Connected Tracks"
              title={`Explore more in ${config.section}`}
              subtitle="Jump directly to related directories, stages, and resources."
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {(config.related || [
                { label: `All ${config.section}`, to: config.parentPath },
                { label: 'Discover Ecosystem', to: '/discover' },
                { label: 'Funding & Grants', to: '/funding' },
                { label: 'Open Workspace', to: '/dashboard' },
              ]).map((rel) => (
                <Link key={rel.to} to={rel.to} className="sl-btn sl-btn-secondary sl-btn-sm">
                  <Compass size={14} /> {rel.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </PageTransition>
    </PageShell>
  );
}
