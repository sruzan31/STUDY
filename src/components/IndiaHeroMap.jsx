import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import indiaMapData from '../india-map-data.json';
import { startups } from '../data/startups.js';
import { CompanyMark } from './StartupCard.jsx';

const heroHubs = [
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', x: 184.6, y: 522.4, sectors: ['FinTech', 'SaaS', 'Mobility & EV', 'E-commerce'] },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', x: 203.8, y: 434.9, sectors: ['Enterprise SaaS', 'Biotech', 'AI'] },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', x: 99, y: 396.6, sectors: ['Quick Commerce', 'E-commerce', 'FinTech'] },
  { id: 'delhi-ncr', name: 'Delhi NCR', state: 'Delhi · Gurugram · Noida', x: 187.5, y: 210.3, sectors: ['FoodTech', 'EdTech', 'FinTech', 'Consumer Tech'] },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', x: 236.8, y: 521.3, sectors: ['Global SaaS', 'SpaceTech', 'DeepTech'] },
  { id: 'pune', name: 'Pune', state: 'Maharashtra', x: 116.9, y: 408.8, sectors: ['Automotive Tech', 'Industrial SaaS', 'EV'] },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', x: 98.3, y: 317.4, sectors: ['D2C', 'CleanTech', 'FinTech'] },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', x: 388.2, y: 330.3, sectors: ['Enterprise IT', 'FinTech', 'B2B SaaS'] },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', x: 157.1, y: 581.9, sectors: ['DeepTech', 'SaaS', 'Hardware'] },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', x: 279.0, y: 428.0, sectors: ['Maritime Tech', 'IT & SaaS', 'CleanTech'] },
];

const corridors = [
  ['bengaluru', 'mumbai'],
  ['bengaluru', 'delhi-ncr'],
  ['bengaluru', 'chennai'],
  ['bengaluru', 'hyderabad'],
  ['bengaluru', 'kochi'],
  ['mumbai', 'pune'],
  ['mumbai', 'ahmedabad'],
  ['hyderabad', 'visakhapatnam'],
  ['visakhapatnam', 'kolkata'],
  ['delhi-ncr', 'ahmedabad'],
];

export default function IndiaHeroMap() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState('bengaluru');

  const hubById = useMemo(() => Object.fromEntries(heroHubs.map((h) => [h.id, h])), []);
  const activeHub = hubById[activeId] || heroHubs[0];

  const hubStartups = useMemo(() => {
    return startups.filter((s) => {
      if (activeId === 'delhi-ncr') return ['Gurugram', 'Noida', 'New Delhi'].includes(s.headquarters);
      return s.headquarters.toLowerCase() === activeHub.name.toLowerCase();
    });
  }, [activeId, activeHub]);

  // Build seamless vertical ticker loop when startups exist for the selected city
  const tickerHalf = useMemo(() => {
    if (hubStartups.length === 0) return [];
    const repeats = hubStartups.length >= 4 ? 1 : Math.ceil(4 / hubStartups.length);
    const base = [];
    for (let i = 0; i < repeats; i++) base.push(...hubStartups);
    return base;
  }, [hubStartups]);

  const tickerItems = useMemo(() => [...tickerHalf, ...tickerHalf], [tickerHalf]);
  const tickerDuration = Math.max(12, tickerHalf.length * 3.2);

  return (
    <div className="sl-hero-map-wrap">
      {/* LEFT (58-60%): Large Detailed Animated India Vector Map */}
      <div className="sl-hero-map-canvas">
        <svg
          viewBox="12 32 536 616"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Animated geographical map of India startup hubs"
        >
          <defs>
            <filter id="slIndiaGlow" x="-8%" y="-8%" width="116%" height="116%">
              <feDropShadow dx="0" dy="4" stdDeviation="7" floodColor="#4F46E5" floodOpacity="0.14" />
            </filter>
            <radialGradient id="slPulseBlue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="slPulseCoral" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle light-blue state fills */}
          <motion.g
            filter="url(#slIndiaGlow)"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.2 }}
          >
            {indiaMapData.states.map((st) => (
              <path
                key={st.name}
                d={st.path}
                fill="#E8EEFF"
                stroke="#FFFFFF"
                strokeWidth="1.05"
              />
            ))}
          </motion.g>

          {/* Animated Geographical Outline */}
          <motion.path
            d={indiaMapData.outline}
            fill="none"
            stroke="#4F46E5"
            strokeOpacity="0.62"
            strokeWidth="1.6"
            initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.2 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Curved Connecting Corridors & Moving Pulses */}
          <g>
            {corridors.map(([fromId, toId], idx) => {
              const a = hubById[fromId];
              const b = hubById[toId];
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 - 18;
              const isHighlighted = activeId === fromId || activeId === toId;
              return (
                <g key={`${fromId}-${toId}`}>
                  <motion.path
                    d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                    fill="none"
                    stroke={isHighlighted ? '#4F46E5' : '#A5B4FC'}
                    strokeWidth={isHighlighted ? 2 : 1.1}
                    strokeOpacity={isHighlighted ? 0.78 : 0.42}
                    initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.55 + idx * 0.05 }}
                  />
                  {!shouldReduceMotion && isHighlighted && (
                    <motion.path
                      d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.2"
                      strokeDasharray="6 24"
                      animate={{ strokeDashoffset: [0, -60] }}
                      transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Sequentially Appearing + Pulsing City Markers */}
          <g>
            {heroHubs.map((hub, idx) => {
              const isActive = hub.id === activeId;
              const labelOffset = hub.id === 'mumbai' || hub.id === 'ahmedabad' || hub.id === 'kochi'
                ? { dx: -10, anchor: 'end' }
                : { dx: 10, anchor: 'start' };
              return (
                <motion.g
                  key={hub.id}
                  style={{ cursor: 'pointer' }}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.32, delay: 0.4 + idx * 0.06 }}
                  onMouseEnter={() => setActiveId(hub.id)}
                  onClick={() => setActiveId(hub.id)}
                >
                  {!shouldReduceMotion && (
                    <motion.circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isActive ? 20 : 12}
                      fill={isActive ? 'url(#slPulseCoral)' : 'url(#slPulseBlue)'}
                      animate={{ r: isActive ? [14, 24, 14] : [9, 15, 9], opacity: [0.85, 0.22, 0.85] }}
                      transition={{ duration: isActive ? 1.8 : 2.8, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.18 }}
                    />
                  )}
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={isActive ? 7.5 : 5}
                    fill={isActive ? '#F59E0B' : '#4F46E5'}
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <text
                    x={hub.x + labelOffset.dx}
                    y={hub.y + 4}
                    textAnchor={labelOffset.anchor}
                    fontSize={isActive ? '12.5' : '10.5'}
                    fontWeight={isActive ? '700' : '500'}
                    fontFamily="Inter, sans-serif"
                    fill={isActive ? '#0F172A' : '#475569'}
                  >
                    {hub.name}
                  </text>
                </motion.g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* RIGHT (40-42%): Fixed-height Startup Information Panel with Vertical Ticker */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeHub.id}
          className="sl-hero-map-card"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {/* Fixed Header */}
          <div className="sl-map-panel-head">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span className="sl-eyebrow" style={{ marginBottom: 0 }}>
                <MapPin size={12} /> {activeHub.state}
              </span>
              <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {hubStartups.length} {hubStartups.length === 1 ? 'startup' : 'startups'} verified
              </span>
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 400, marginTop: 10, lineHeight: 1.08 }}>
              {activeHub.name}
            </h3>

            <div className="sl-tags" style={{ marginTop: 10 }}>
              {activeHub.sectors.map((sec) => (
                <span key={sec} className="sl-tag sl-mono" style={{ fontSize: 11 }}>{sec}</span>
              ))}
            </div>
          </div>

          {/* Automatic Vertical Scrolling Startup Ticker */}
          <div className="sl-ticker-viewport" aria-label={`Startups in ${activeHub.name}`}>
            {tickerItems.length > 0 ? (
              <div
                className={`sl-ticker-track ${shouldReduceMotion ? 'static' : ''}`}
                style={{ '--ticker-duration': `${tickerDuration}s` }}
              >
                {tickerItems.map((s, idx) => (
                  <Link
                    key={`${s.id}-${idx}`}
                    to={`/startups/${s.slug}`}
                    className="sl-ticker-row"
                    tabIndex={idx < tickerHalf.length ? 0 : -1}
                    aria-hidden={idx >= tickerHalf.length || undefined}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <CompanyMark startup={s} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {s.name} <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>– {s.industry}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {s.founders.map((f) => f.name).slice(0, 2).join(', ')} · Founded {s.foundedYear}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={14} color="var(--blue)" style={{ flexShrink: 0 }} />
                  </Link>
                ))}
              </div>
            ) : (
              <div style={{ padding: 18, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                Active Indian startup hub tracked on STUDY LIFE.{' '}
                <Link to="/discover" style={{ color: 'var(--blue)', fontWeight: 600 }}>Explore full directory →</Link>
              </div>
            )}
          </div>

          {/* Fixed Bottom City Navigation */}
          <div id="india-city-chips" className="sl-map-panel-foot">
            {heroHubs.map((h) => (
              <button
                key={h.id}
                type="button"
                className={`sl-map-city-pill ${activeId === h.id ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 11 }}
                onClick={() => setActiveId(h.id)}
              >
                {h.name}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
