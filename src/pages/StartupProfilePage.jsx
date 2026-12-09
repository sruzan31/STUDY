import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bell, Bookmark, CalendarDays, CheckCircle2, GitCompareArrows, Globe, MapPin, ShieldCheck } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import StartupCard, { BrandedMediaFallback, CompanyMark } from '../components/StartupCard.jsx';
import { startups, startupsBySlug } from '../data/startups.js';
import { foundersBySlug } from '../data/founders.js';
import { useAuth } from '../auth-context.jsx';
import {
  getCompareList,
  getFollowedEntities,
  getSavedItems,
  toggleCompareItem,
  toggleFollowEntity,
  toggleSavedItem,
} from '../lib/ecosystemStore.js';

function getInitials(name) {
  return name.split(/\s+/).filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function StartupProfilePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const startup = startupsBySlug[slug];
  const [savedIds, setSavedIds] = useState(() => getSavedItems('startup'));
  const [followed, setFollowed] = useState(() => getFollowedEntities());
  const [compareIds, setCompareIds] = useState(() => getCompareList('startup'));

  const isSaved = startup ? savedIds.includes(startup.id) : false;
  const isFollowing = startup ? followed.includes(`startup:${startup.id}`) : false;
  const isComparing = startup ? compareIds.includes(startup.id) : false;

  const toggleSave = async () => {
    if (!startup) return;
    await toggleSavedItem('startup', startup.id, user?.id || null);
    setSavedIds(getSavedItems('startup'));
  };

  const handleFollow = () => {
    if (!startup) return;
    toggleFollowEntity(`startup:${startup.id}`);
    setFollowed(getFollowedEntities());
  };

  const handleCompare = () => {
    if (!startup) return;
    setCompareIds(toggleCompareItem('startup', startup.id));
  };

  const related = useMemo(() => {
    if (!startup) return [];
    return startups
      .filter((s) => s.id !== startup.id && (s.industry === startup.industry || s.headquarters === startup.headquarters))
      .slice(0, 3);
  }, [startup]);

  if (!startup) {
    return (
      <PageShell>
        <section className="sl-section">
          <div className="sl-container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h1>Startup not found</h1>
            <p style={{ marginTop: 10 }}>The requested startup profile does not exist in our verified directory.</p>
            <Link className="sl-btn sl-btn-primary" style={{ marginTop: 20 }} to="/discover">
              Back to Discover Startups
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      {/* 1. Company Overview */}
      <section className="sl-page-hero">
        <div className="sl-container">
          <Link to="/discover" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Discover Startups
          </Link>

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 40, alignItems: 'center' }}>
            <div>
              <div className="sl-brand-chip" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
                <CompanyMark startup={startup} />
                <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{startup.industry}</span>
                <span className="sl-tag sl-tag-lavender sl-mono">{startup.fundingStage}</span>
                <span className="sl-tag sl-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--blue)' }}>
                  <ShieldCheck size={12} /> Verified
                </span>
              </div>
              <h1>{startup.name}</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>{startup.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 22, fontSize: 14, color: 'var(--text-secondary)' }} className="sl-mono">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={15} /> {startup.headquarters}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CalendarDays size={15} /> Founded {startup.foundedYear}</span>
                <a href={startup.website} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--blue)', fontWeight: 600 }}>
                  <Globe size={15} /> Official Website <ArrowUpRight size={14} />
                </a>
              </div>
              <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className={`sl-btn sl-btn-sm ${isSaved ? 'sl-btn-primary' : 'sl-btn-secondary'}`}
                  onClick={toggleSave}
                >
                  <Bookmark size={14} /> {isSaved ? 'Saved to Workspace' : 'Save Startup'}
                </button>
                <button
                  type="button"
                  className={`sl-btn sl-btn-sm ${isFollowing ? 'sl-btn-soft' : 'sl-btn-secondary'}`}
                  onClick={handleFollow}
                >
                  <Bell size={14} /> {isFollowing ? 'Following' : 'Follow'}
                </button>
                <button
                  type="button"
                  className={`sl-btn sl-btn-sm ${isComparing ? 'sl-btn-soft' : 'sl-btn-secondary'}`}
                  onClick={handleCompare}
                >
                  <GitCompareArrows size={14} /> {isComparing ? `Comparing (${compareIds.length}/3)` : 'Compare'}
                </button>
              </div>
            </div>

            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 11', boxShadow: 'var(--shadow-sm)' }}>
              {startup.image ? (
                <img
                  src={startup.image}
                  alt={startup.imageCaption || startup.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
                />
              ) : (
                <BrandedMediaFallback startup={startup} />
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="sl-section">
        <div className="sl-container">
          {/* 2. What They Build & 4. Business Information */}
          <div className="sl-grid-2" style={{ alignItems: 'start' }}>
            <div className="sl-card" style={{ padding: 28 }}>
              <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--blue)', textTransform: 'uppercase' }}>What They Build</span>
              <h2 style={{ fontSize: 26, marginTop: 6 }}>Products, Problem & Model</h2>
              <p style={{ marginTop: 12 }}>{startup.mission}</p>
              <p style={{ marginTop: 10, fontSize: 14 }}>
                <strong style={{ color: 'var(--text-primary)' }}>Problem Solved:</strong> {startup.problem}
              </p>
              <p style={{ marginTop: 8, fontSize: 14 }}>
                <strong style={{ color: 'var(--text-primary)' }}>Business Model:</strong> {startup.businessModel}
              </p>
              <h3 style={{ fontSize: 15, marginTop: 20, marginBottom: 10 }}>Core Products & Services</h3>
              <div className="sl-tags">
                {startup.products.map((p) => (
                  <span key={p} className="sl-tag sl-tag-lavender">{p}</span>
                ))}
              </div>
            </div>

            {/* 4. Business Information & 5. Company Journey */}
            <div className="sl-card" style={{ padding: 28 }}>
              <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--blue)', textTransform: 'uppercase' }}>Business Information & Journey</span>
              <h2 style={{ fontSize: 26, marginTop: 6 }}>Stage & Verified Milestones</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14, padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                <div>
                  <div className="sl-mono" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>STAGE / STATUS</div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', marginTop: 2 }}>{startup.fundingStage}</div>
                </div>
                <div>
                  <div className="sl-mono" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>REVENUE / HEADCOUNT</div>
                  <div style={{ fontWeight: 500, fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 2 }}>Not publicly disclosed</div>
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '18px 0 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {startup.milestones.map((m) => (
                  <li key={m} style={{ display: 'flex', gap: 10, fontSize: 14.5, color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={17} color="var(--blue)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>

              {/* 6. Useful Links */}
              <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                {startup.sourceUrls.map((src) => (
                  <a key={src.href} href={src.href} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {src.label} <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Founders and Leadership */}
          <div style={{ marginTop: 48 }}>
            <h2 style={{ fontSize: 28, marginBottom: 22 }}>Founders and Leadership</h2>
            <div className="sl-grid-3">
              {startup.founders.map((f) => {
                const hasDedicatedProfile = Boolean(foundersBySlug[f.id]);
                return (
                  <article key={f.id || f.name} className="sl-card">
                    <div className="sl-card-media portrait">
                      {f.image ? (
                        <img
                          src={f.image}
                          alt={f.name}
                          style={{ objectPosition: 'center 18%' }}
                        />
                      ) : (
                        <div className="sl-initials-fallback" aria-label={`${f.name} initials`}>
                          {getInitials(f.name)}
                        </div>
                      )}
                    </div>
                    <div className="sl-card-body">
                      <span className="sl-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{f.role}</span>
                      <h3 className="sl-card-title">{f.name}</h3>
                      <p className="sl-card-desc">{f.biography}</p>
                      {hasDedicatedProfile && (
                        <Link to={`/founders/${f.id}`} style={{ marginTop: 'auto', paddingTop: 8, fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Founder profile <ArrowRight size={13} />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <h2 style={{ fontSize: 28, marginBottom: 22 }}>Related Startups</h2>
              <div className="sl-grid-3">
                {related.map((s, idx) => <StartupCard key={s.id} startup={s} index={idx} />)}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
