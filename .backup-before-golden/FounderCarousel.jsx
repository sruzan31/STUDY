import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { founderStoryList } from '../data/founders.js';

function getInitials(name) {
  return name.split(/\s+/).filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function FounderCarousel() {
  const shouldReduceMotion = useReducedMotion();
  const viewportRef = useRef(null);
  const pausedRef = useRef(false);
  const dragRef = useRef(null);
  const [selectedFounder, setSelectedFounder] = useState(null);

  // Duplicate list for seamless infinite horizontal loop
  const items = [...founderStoryList, ...founderStoryList];

  // Auto-advance one card (~322px) every 4 seconds with smooth horizontal movement
  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    const interval = setInterval(() => {
      const el = viewportRef.current;
      if (!el || pausedRef.current || dragRef.current) return;
      const half = el.scrollWidth / 2;
      if (half > 0 && el.scrollLeft >= half - 10) {
        el.scrollLeft -= half;
      }
      el.scrollBy({ left: 322, behavior: 'smooth' });
    }, 4000);
    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  const nudge = (dir) => {
    const el = viewportRef.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (dir > 0 && half > 0 && el.scrollLeft >= half - 10) {
      el.scrollLeft -= half;
    } else if (dir < 0 && half > 0 && el.scrollLeft <= 10) {
      el.scrollLeft += half;
    }
    el.scrollBy({ left: dir * 322, behavior: 'smooth' });
  };

  const onPointerDown = (e) => {
    if (e.pointerType === 'touch') return;
    const el = viewportRef.current;
    if (!el) return;
    dragRef.current = {
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current || !viewportRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    viewportRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <section
      className="sl-carousel-section"
      aria-label="Meet the Minds Behind India's Biggest Ideas"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; dragRef.current = null; }}
    >
      <div className="sl-container">
        <div className="sl-section-head">
          <div>
            <span className="sl-eyebrow">Founder Stories</span>
            <h2>Meet the Minds Behind India’s Biggest Ideas.</h2>
            <p>
              Behind every breakthrough is a founder with a vision. Explore the people turning ambitious ideas into India’s next big businesses.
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
        ref={viewportRef}
        className="sl-carousel-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <div className="sl-carousel-track">
          {items.map((founder, idx) => {
            const isDuplicate = idx >= founderStoryList.length;
            return (
              <motion.article
                key={`${founder.id}-${idx}`}
                className="sl-founder-card"
                aria-hidden={isDuplicate || undefined}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.4, delay: Math.min(idx % 6, 5) * 0.05 }}
              >
                <div className="sl-founder-photo" style={{ aspectRatio: '4 / 5.2' }}>
                  {founder.image ? (
                    <img
                      src={founder.image}
                      alt={founder.name}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  ) : (
                    <div className="sl-initials-fallback" aria-label={`${founder.name} initials`}>
                      {getInitials(founder.name)}
                    </div>
                  )}
                </div>
                <div className="sl-founder-body">
                  <span className="sl-founder-company">{founder.startup}</span>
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
                <h2 style={{ fontSize: 28 }}>{selectedFounder.name}</h2>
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
                  <div className="sl-initials-fallback">{getInitials(selectedFounder.name)}</div>
                )}
              </div>
              <div>
                <p style={{ fontSize: 16, color: 'var(--text-primary)', lineHeight: 1.7 }}>{selectedFounder.biography}</p>
                {selectedFounder.imageAttribution && (
                  <p style={{ marginTop: 14, fontSize: 12, color: 'var(--text-secondary)' }}>
                    Photo credit: {selectedFounder.imageAttribution}
                    {selectedFounder.imageSource && (
                      <> · <a href={selectedFounder.imageSource} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)' }}>Source <ArrowUpRight size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /></a></>
                    )}
                  </p>
                )}
                <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
                  <Link className="sl-btn sl-btn-primary sl-btn-sm" to={`/startups/${selectedFounder.startupSlug}`}>
                    View {selectedFounder.startup} profile <ArrowRight size={14} />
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
