import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { globalCompanies13 } from '../data/globalCompanies13.js';

const storyIds = ['airbnb', 'stripe', 'openai', 'dropbox', 'reddit', 'replit', 'doordash'];
const storyCompanies = storyIds
  .map((id) => globalCompanies13.find((c) => c.id === id))
  .filter(Boolean);

export default function StorytellingTimeline() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState(storyCompanies[0]?.id || 'airbnb');

  const active = storyCompanies.find((c) => c.id === activeId) || storyCompanies[0];

  return (
    <section className="sl-section sl-section-alt">
      <div className="sl-container">
        <div className="sl-section-head">
          <div>
            <span className="sl-eyebrow">Visual Storytelling</span>
            <h2>From a Small Idea to a Global Company.</h2>
            <p>
              Explore how iconic technology companies started with a simple prototype and evolved into category-defining platforms.
            </p>
          </div>
        </div>

        {/* Interactive Company Selector */}
        <div className="sl-filters" style={{ marginBottom: 28 }} role="tablist" aria-label="Company growth stories">
          {storyCompanies.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={activeId === c.id}
              className={`sl-filter-pill ${activeId === c.id ? 'active' : ''}`}
              onClick={() => setActiveId(c.id)}
            >
              {c.name} ({c.foundedYear})
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            className="sl-card"
            style={{ padding: 32 }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            <div className="sl-grid-2" style={{ alignItems: 'center', gap: 36 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{active.industry} · Founded {active.foundedYear}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 400, lineHeight: 1.1 }}>
                  {active.name}
                </h3>
                <p style={{ marginTop: 12, fontSize: 16, color: 'var(--text-primary)', lineHeight: 1.7 }}>
                  {active.story}
                </p>
                <div style={{ marginTop: 14, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Founders:</strong> {active.founders} ·{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>Product:</strong> {active.product}
                </div>

                <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {active.milestones.map((m) => (
                    <li key={m} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
                      <CheckCircle2 size={17} color="var(--blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>

                <div style={{ marginTop: 22 }}>
                  <a href={active.website} target="_blank" rel="noreferrer" className="sl-btn sl-btn-soft sl-btn-sm">
                    Visit {active.name} <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 10.5', background: 'var(--bg-secondary)' }}>
                {active.image ? (
                  <img
                    src={active.image}
                    alt={`${active.name} — ${active.founders}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, background: 'linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%)', padding: 28 }}>
                    <img
                      src={active.logoSlug ? `https://cdn.simpleicons.org/${active.logoSlug}/3157F6` : `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(active.website)}&sz=128`}
                      alt={`${active.name} logo`}
                      style={{ width: 64, height: 64, objectFit: 'contain' }}
                    />
                    <span className="sl-mono" style={{ fontSize: 13, color: 'var(--blue)', fontWeight: 600 }}>{active.name} · {active.headquarters}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
