import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, Globe, MapPin } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { CompanyMark } from '../components/StartupCard.jsx';
import { startupsBySlug } from '../data/startups.js';

export default function StartupProfilePage() {
  const { slug } = useParams();
  const startup = startupsBySlug[slug];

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
      <section className="sl-page-hero">
        <div className="sl-container">
          <Link to="/discover" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: 'var(--blue)', marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to Discover Startups
          </Link>

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 40, alignItems: 'center' }}>
            <div>
              <div className="sl-brand-chip" style={{ marginBottom: 14 }}>
                <CompanyMark startup={startup} />
                <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{startup.industry}</span>
              </div>
              <h1>{startup.name}</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>{startup.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 22, fontSize: 14, color: 'var(--text-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={15} /> {startup.headquarters}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CalendarDays size={15} /> Founded {startup.foundedYear}</span>
                <a href={startup.website} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--blue)', fontWeight: 600 }}>
                  <Globe size={15} /> Official Website <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 11', boxShadow: 'var(--shadow-sm)' }}>
              <img
                src={startup.image}
                alt={startup.imageCaption || startup.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-grid-2" style={{ alignItems: 'start' }}>
            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 22 }}>Mission & Products</h2>
              <p style={{ marginTop: 12 }}>{startup.mission}</p>
              <h3 style={{ fontSize: 16, marginTop: 24, marginBottom: 12 }}>Core Products</h3>
              <div className="sl-tags">
                {startup.products.map((p) => (
                  <span key={p} className="sl-tag sl-tag-lavender">{p}</span>
                ))}
              </div>
            </div>

            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 22 }}>Verified Milestones</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {startup.milestones.map((m) => (
                  <li key={m} style={{ display: 'flex', gap: 10, fontSize: 14.5, color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={17} color="var(--blue)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                {startup.sourceUrls.map((src) => (
                  <a key={src.href} href={src.href} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {src.label} <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 48 }}>
            <h2 style={{ fontSize: 26, marginBottom: 22 }}>Founders</h2>
            <div className="sl-grid-3">
              {startup.founders.map((f) => (
                <article key={f.id || f.name} className="sl-card">
                  <div className="sl-card-media portrait">
                    <img
                      src={f.image || f.fallbackCompanyImage || startup.image}
                      alt={f.name}
                      style={{ objectPosition: 'center 18%' }}
                    />
                  </div>
                  <div className="sl-card-body">
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{f.role}</span>
                    <h3 className="sl-card-title">{f.name}</h3>
                    <p className="sl-card-desc">{f.biography}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
