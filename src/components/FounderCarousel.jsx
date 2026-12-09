import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { founders, founderStoryList } from '../data/founders.js';
import { startupsBySlug } from '../data/startups.js';

const requestedOrder = [
  'nithin-kamath',
  'aman-gupta',
  'peyush-bansal',
  'ritesh-agarwal',
  'vijay-shekhar-sharma',
  'kunal-shah',
  'sachin-bansal',
  'shashank-kumar',
  'vidit-aatrey',
  'aadit-palicha',
  'alakh-pandey',
  'tarun-mehta',
  'falguni-nayar',
  'deepinder-goyal',
  'bhavish-aggarwal',
];

const carouselFounders = requestedOrder
  .map((id) => founders.find((f) => f.id === id))
  .filter(Boolean);

const fallbackList = carouselFounders.length > 0 ? carouselFounders : founderStoryList;

function CompanyLogoFallback({ founder, startup }) {
  const domainUrl = startup?.website || founder.website || 'https://study-xi-nine-24.vercel.app';
  const logoSrc = startup?.logoUrl || `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(domainUrl)}&sz=128`;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        background: 'linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%)',
        padding: 24,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: 18,
          background: '#FFFFFF',
          border: '1px solid var(--border)',
          display: 'grid',
          placeItems: 'center',
          padding: 12,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <img src={logoSrc} alt={`${founder.startup} logo`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
      <span className="sl-mono" style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>
        {founder.startup}
      </span>
    </div>
  );
}

export default function FounderCarousel() {
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const targetNudgeRef = useRef(0);
  const pausedRef = useRef(false);
  const dragRef = useRef(null);
  const [selectedFounder, setSelectedFounder] = useState(null);

  const items = [...fallbackList, ...fallbackList];

  // Continuous smooth right-to-left GPU-accelerated marquee (~40s per full loop)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransform = () => {
      const track = trackRef.current;
      if (!track) return;
      const half = track.scrollWidth / 2;
      if (half > 0) {
        offsetRef.current = ((offsetRef.current % half) + half) % half;
      }
      track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
    };

    const step = (now) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      const track = trackRef.current;

      if (track) {
        const half = track.scrollWidth / 2;
        if (Math.abs(targetNudgeRef.current) > 0.4) {
          const delta = targetNudgeRef.current * Math.min(1, dt * 0.014);
          offsetRef.current += delta;
          targetNudgeRef.current -= delta;
          applyTransform();
        } else if (!shouldReduceMotion && !document.hidden && !pausedRef.current && !dragRef.current && half > 0) {
          const speedPxPerMs = half / 40000; // ~40s per complete loop
          offsetRef.current += dt * speedPxPerMs;
          applyTransform();
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [shouldReduceMotion]);

  const nudge = (dir) => {
    targetNudgeRef.current += dir * 322;
  };

  const onPointerDown = (e) => {
    if (e.target.closest('button, a')) return;
    dragRef.current = {
      startX: e.clientX,
      startOffset: offsetRef.current,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current || !trackRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    const half = trackRef.current.scrollWidth / 2;
    const raw = dragRef.current.startOffset - dx;
    offsetRef.current = half > 0 ? ((raw % half) + half) % half : raw;
    trackRef.current.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
  };

  const onPointerUp = () => {
    setTimeout(() => {
      dragRef.current = null;
    }, 0);
  };

  return (
    <section
      className="sl-carousel-section"
      aria-label="Founder Stories"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; dragRef.current = null; }}
    >
      <div className="sl-container">
        <div className="sl-section-head">
          <div>
            <span className="sl-eyebrow">Founder Stories</span>
            <h2>Meet the Minds Behind India’s Biggest Ideas.</h2>
            <p>
              Explore verified stories of the entrepreneurs building India’s FinTech, SaaS, E-commerce, Mobility, and DeepTech companies.
            </p>
          </div>
          <div className="sl-carousel-controls">
            <button type="button" className="sl-icon-btn" aria-label="Previous founder" onClick={() => nudge(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button type="button" className="sl-icon-btn" aria-label="Next founder" onClick={() => nudge(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div
        className="sl-carousel-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={trackRef} className="sl-carousel-track">
          {items.map((founder, idx) => {
            const isDuplicate = idx >= fallbackList.length;
            const startup = startupsBySlug[founder.startupSlug];
            const logoSrc = startup?.logoUrl || (startup?.website || founder.website
              ? `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(startup?.website || founder.website)}&sz=64`
              : null);

            return (
              <motion.article
                key={`${founder.id}-${idx}`}
                className="sl-founder-card"
                aria-hidden={isDuplicate || undefined}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: Math.min(idx % 6, 5) * 0.04 }}
              >
                <div className="sl-founder-photo" style={{ aspectRatio: '4 / 4.8' }}>
                  {founder.image ? (
                    <img
                      src={founder.image}
                      alt={`${founder.name} — ${founder.startup}`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  ) : (
                    <CompanyLogoFallback founder={founder} startup={startup} />
                  )}
                </div>
                <div className="sl-founder-body">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {logoSrc && (
                      <img src={logoSrc} alt="" style={{ width: 16, height: 16, objectFit: 'contain', borderRadius: 3 }} />
                    )}
                    <span className="sl-founder-company">{founder.startup}</span>
                  </div>
                  <h3>{founder.name}</h3>
                  <span className="sl-founder-role">{founder.role}</span>
                  <p className="sl-founder-bio">{founder.biography}</p>
                  <button
                    type="button"
                    className="sl-founder-link"
                    onClick={() => {
                      if (!dragRef.current?.moved) setSelectedFounder(founder);
                    }}
                  >
                    Read Founder Story <ArrowRight size={14} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {selectedFounder && (
        <div className="sl-modal-backdrop" onClick={() => setSelectedFounder(null)}>
          <div className="sl-modal" role="dialog" aria-modal="true" aria-label={selectedFounder.name} onClick={(e) => e.stopPropagation()}>
            <div className="sl-modal-head">
              <div>
                <span className="sl-eyebrow">{selectedFounder.startup} · {selectedFounder.role}</span>
                <h2 style={{ fontSize: 30 }}>{selectedFounder.name}</h2>
              </div>
              <button type="button" className="sl-icon-btn" aria-label="Close modal" onClick={() => setSelectedFounder(null)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24, alignItems: 'start' }}>
              <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '4 / 4.6' }}>
                {selectedFounder.image ? (
                  <img
                    src={selectedFounder.image}
                    alt={selectedFounder.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
                  />
                ) : (
                  <CompanyLogoFallback founder={selectedFounder} startup={startupsBySlug[selectedFounder.startupSlug]} />
                )}
              </div>
              <div>
                <p style={{ fontSize: 16, color: 'var(--text-primary)', lineHeight: 1.7 }}>{selectedFounder.biography}</p>
                {startupsBySlug[selectedFounder.startupSlug] && (
                  <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>About {selectedFounder.startup}:</strong> {startupsBySlug[selectedFounder.startupSlug].description}
                  </p>
                )}
                {selectedFounder.imageAttribution && (
                  <p style={{ marginTop: 14, fontSize: 12, color: 'var(--text-secondary)' }} className="sl-mono">
                    Photo: {selectedFounder.imageAttribution}
                    {selectedFounder.imageSource && (
                      <> · <a href={selectedFounder.imageSource} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)' }}>Source <ArrowUpRight size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /></a></>
                    )}
                  </p>
                )}
                <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {startupsBySlug[selectedFounder.startupSlug] && (
                    <Link className="sl-btn sl-btn-primary sl-btn-sm" to={`/startups/${selectedFounder.startupSlug}`}>
                      View {selectedFounder.startup} Profile <ArrowRight size={14} />
                    </Link>
                  )}
                  <Link className="sl-btn sl-btn-secondary sl-btn-sm" to={`/founders/${selectedFounder.id}`}>
                    Full Founder Page
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
