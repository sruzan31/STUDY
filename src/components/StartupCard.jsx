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
        <img src={startup.image} alt={startup.imageCaption || startup.name} loading="lazy" decoding="async" />
        <span className="sl-card-badge">{startup.industry}</span>
      </div>
      <div className="sl-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div className="sl-brand-chip">
            <CompanyMark startup={startup} />
            <h3 className="sl-card-title">{startup.name}</h3>
          </div>
          <span className="sl-tag sl-tag-lavender" style={{ fontSize: 11 }}>{startup.fundingStage}</span>
        </div>

        <p className="sl-card-desc">{startup.description}</p>

        <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>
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
              View Details <ArrowRight size={14} />
            </button>
          ) : (
            <Link className="sl-btn sl-btn-soft sl-btn-sm" style={{ flex: 1 }} to={`/startups/${startup.slug}`}>
              View Details <ArrowRight size={14} />
            </Link>
          )}
          <a
            href={startup.website}
            target="_blank"
            rel="noreferrer"
            className="sl-btn sl-btn-secondary sl-btn-sm"
            aria-label={`Visit ${startup.name} website`}
          >
            Visit Website <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
