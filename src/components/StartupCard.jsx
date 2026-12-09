import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarDays, ExternalLink, MapPin } from 'lucide-react';

export function CompanyMark({ startup }) {
  const [useFavicon, setUseFavicon] = useState(!startup.logoUrl);
  const src = useFavicon ? startup.faviconUrl : startup.logoUrl;

  return (
    <span className="sl-brand-icon" aria-hidden="true">
      <img
        src={src}
        alt=""
        onError={() => {
          if (!useFavicon) setUseFavicon(true);
        }}
      />
    </span>
  );
}

export function BrandedMediaFallback({ startup }) {
  const src = startup.logoUrl || startup.faviconUrl;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        background: 'linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%)',
        padding: 20,
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: 16,
          background: '#FFFFFF',
          border: '1px solid var(--border)',
          display: 'grid',
          placeItems: 'center',
          padding: 10,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <img src={src} alt={`${startup.name} logo`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
      <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--blue)', fontWeight: 600 }}>
        {startup.name} · {startup.headquarters}
      </span>
    </div>
  );
}

export default function StartupCard({ startup, index = 0, onDetails }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      layout="position"
      className="sl-card"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.035 }}
    >
      <div className="sl-card-media">
        {startup.image ? (
          <img src={startup.image} alt={startup.imageCaption || startup.name} loading="lazy" decoding="async" />
        ) : (
          <BrandedMediaFallback startup={startup} />
        )}
        <span className="sl-card-badge">{startup.industry}</span>
      </div>
      <div className="sl-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div className="sl-brand-chip">
            <CompanyMark startup={startup} />
            <h3 className="sl-card-title">{startup.name}</h3>
          </div>
          <span className="sl-tag sl-tag-lavender sl-mono" style={{ fontSize: 10.5 }}>{startup.fundingStage}</span>
        </div>

        <p className="sl-card-desc">{startup.description}</p>

        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--text-primary)' }}>Product:</strong> {startup.products?.[0]} ·{' '}
          <strong style={{ color: 'var(--text-primary)' }}>Model:</strong> {startup.businessModel}
        </div>

        <div style={{ fontSize: 12.5, color: 'var(--text-primary)', fontWeight: 500 }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>Founders: </span>
          {startup.founders.map((f) => f.name).join(', ')}
        </div>

        <div className="sl-card-meta">
          <span><MapPin size={13} /> {startup.headquarters}</span>
          <span><CalendarDays size={13} /> Founded {startup.foundedYear}</span>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {onDetails ? (
            <button type="button" className="sl-btn sl-btn-soft sl-btn-sm" style={{ flex: 1 }} onClick={() => onDetails(startup)}>
              View Company Profile <ArrowRight size={14} />
            </button>
          ) : (
            <Link className="sl-btn sl-btn-soft sl-btn-sm" style={{ flex: 1 }} to={`/startups/${startup.slug}`}>
              View Company Profile <ArrowRight size={14} />
            </Link>
          )}
          <a
            href={startup.website}
            target="_blank"
            rel="noreferrer"
            className="sl-btn sl-btn-secondary sl-btn-sm"
            aria-label={`Visit ${startup.name} official website`}
          >
            Website <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
