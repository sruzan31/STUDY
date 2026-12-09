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

  return (
    <div className="sl-hero-map-wrap">
      {/* Interactive SVG Map */}
      <div className="sl-hero-map-canvas">
        <svg viewBox={indiaMapData.viewBox} role="img" aria-label="Animated geographical map of India startup hubs">
          <defs>
            <filter id="slIndiaGlow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#3157F6" floodOpacity="0.16" />
            </filter>
            <radialGradient id="slPulseBlue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3157F6" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#3157F6" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="slPulseCoral" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF765F" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FF765F" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* States fill */}
          <motion.g
            filter="url(#slIndiaGlow)"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.25 }}
          >
            {indiaMapData.states.map((st) => (
              <path
                key={st.name}
                d={st.path}
                fill="#F7F8FA"
                stroke="#FFFFFF"
                strokeWidth="1.05"
              />
            ))}
          </motion.g>

          {/* Animated Outline Draw */}
          <motion.path
            d={indiaMapData.outline}
            fill="none"
            stroke="#3157F6"
            strokeOpacity="0.48"
            strokeWidth="1.5"
            initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.2 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Connecting Corridors */}
          <g>
            {corridors.map(([fromId, toId], idx) => {
              const a = hubById[fromId];
              const b = hubById[toId];
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 - 16;
              const isHighlighted = activeId === fromId || activeId === toId;
              return (
                <g key={`${fromId}-${toId}`}>
                  <motion.path
                    d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                    fill="none"
                    stroke={isHighlighted ? '#3157F6' : '#B69AF5'}
                    strokeWidth={isHighlighted ? 1.85 : 1.05}
                    strokeOpacity={isHighlighted ? 0.72 : 0.32}
                    initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.65 + idx * 0.05 }}
                  />
                  {!shouldReduceMotion && isHighlighted && (
                    <motion.path
                      d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                      fill="none"
                      stroke="#FF765F"
                      strokeWidth="2"
                      strokeDasharray="6 22"
                      animate={{ strokeDashoffset: [0, -56] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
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
              return (
                <motion.g
                  key={hub.id}
                  style={{ cursor: 'pointer' }}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: 0.45 + idx * 0.07 }}
                  onMouseEnter={() => setActiveId(hub.id)}
                  onClick={() => setActiveId(hub.id)}
                >
                  {!shouldReduceMotion && (
                    <motion.circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isActive ? 20 : 12}
                      fill={isActive ? 'url(#slPulseCoral)' : 'url(#slPulseBlue)'}
                      animate={{ r: isActive ? [14, 24, 14] : [9, 15, 9], opacity: [0.85, 0.2, 0.85] }}
                      transition={{ duration: isActive ? 1.8 : 2.8, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.2 }}
                    />
                  )}
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={isActive ? 7 : 4.8}
                    fill={isActive ? '#FF765F' : '#3157F6'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={hub.x + 9}
                    y={hub.y + 3.5}
                    fontSize={isActive ? '12' : '10'}
                    fontWeight={isActive ? '700' : '500'}
                    fontFamily="Geist Mono, monospace"
                    fill={isActive ? '#171717' : '#5F6470'}
                  >
                    {hub.name}
                  </text>
                </motion.g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Floating / Adjacent City Information Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeHub.id}
          className="sl-hero-map-card"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span className="sl-eyebrow" style={{ marginBottom: 0 }}>
              <MapPin size={12} /> {activeHub.state}
            </span>
            <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
              {hubStartups.length} {hubStartups.length === 1 ? 'startup' : 'startups'} verified
            </span>
          </div>

          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, marginTop: 10 }}>
            {activeHub.name}
          </h3>

          <div className="sl-tags" style={{ marginTop: 10 }}>
            {activeHub.sectors.map((sec) => (
              <span key={sec} className="sl-tag sl-mono" style={{ fontSize: 11 }}>{sec}</span>
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            {hubStartups.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {hubStartups.slice(0, 4).map((s) => (
                  <Link key={s.id} to={`/startups/${s.slug}`} className="sl-map-startup-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <CompanyMark startup={s} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text-primary)' }}>{s.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.industry}</div>
                      </div>
                    </div>
                    <ArrowRight size={14} color="var(--blue)" />
                  </Link>
                ))}
              </div>
            ) : (
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)', fontSize: 13, color: 'var(--text-secondary)' }}>
                Active Indian startup hub tracked on STUDLYF.{' '}
                <Link to="/discover" style={{ color: 'var(--blue)', fontWeight: 600 }}>Explore directory →</Link>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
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
