import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Compass, MapPin } from 'lucide-react';
import indiaMapData from '../india-map-data.json';
import { ecosystemHubs } from '../data/categories.js';
import { startups } from '../data/startups.js';
import { CompanyMark } from './StartupCard.jsx';

const hubCorridors = [
  ['bengaluru', 'mumbai'],
  ['bengaluru', 'delhi-ncr'],
  ['bengaluru', 'chennai'],
  ['bengaluru', 'hyderabad'],
  ['mumbai', 'pune'],
  ['mumbai', 'ahmedabad'],
  ['delhi-ncr', 'jaipur'],
  ['hyderabad', 'chennai'],
  ['hyderabad', 'kolkata'],
];

const cityNotes = {
  kolkata: {
    city: 'Kolkata',
    state: 'West Bengal',
    focus: 'Enterprise IT, FinTech & East India SaaS',
    summary: 'East India’s commercial hub anchored by Salt Lake Sector V technology campuses and emerging B2B startups.',
  },
  jaipur: {
    city: 'Jaipur',
    state: 'Rajasthan',
    focus: 'D2C Brands, FinTech & SaaS',
    summary: 'A fast-growing Tier-2 startup centre known for consumer D2C, automotive commerce, and software teams.',
  },
  kochi: {
    city: 'Kochi',
    state: 'Kerala',
    focus: 'DeepTech, SaaS & Kerala Startup Mission',
    summary: 'Home to India’s largest state-backed startup incubation ecosystem at Kalamassery and Infopark.',
  },
};

export default function IndiaEcosystemMap() {
  const shouldReduceMotion = useReducedMotion();
  const [activeCityId, setActiveCityId] = useState('bengaluru');

  const cityById = useMemo(
    () => Object.fromEntries(indiaMapData.cities.map((c) => [c.id, c])),
    []
  );

  const visibleCities = useMemo(
    () => indiaMapData.cities.filter((c) => !['bhubaneswar', 'vijayawada'].includes(c.id)),
    []
  );

  const activeCity = cityById[activeCityId] || indiaMapData.cities[0];
  const activeHub = ecosystemHubs.find((h) => h.id === activeCityId) || cityNotes[activeCityId];

  const cityStartups = useMemo(() => {
    return startups.filter((s) => {
      if (activeCityId === 'delhi-ncr') return ['Gurugram', 'Noida', 'New Delhi'].includes(s.headquarters);
      return s.headquarters.toLowerCase() === (activeCity?.name || '').toLowerCase();
    });
  }, [activeCityId, activeCity]);

  return (
    <section id="india-map" className="sl-map-section">
      <div className="sl-container">
        <div className="sl-section-head">
          <div>
            <span className="sl-eyebrow">Interactive Ecosystem Map</span>
            <h2>India’s Startup Corridors, Mapped.</h2>
            <p>
              Click any startup hub on the map to explore active cities, sector strengths, founders, and verified companies across India.
            </p>
          </div>
          <Link className="sl-btn sl-btn-secondary" to="/discover">
            <Compass size={16} /> Full Directory
          </Link>
        </div>

        <div className="sl-map-city-pills" role="tablist" aria-label="Indian startup hubs">
          {visibleCities.map((city) => (
            <button
              key={city.id}
              type="button"
              role="tab"
              aria-selected={activeCityId === city.id}
              className={`sl-map-city-pill ${activeCityId === city.id ? 'active' : ''}`}
              onClick={() => setActiveCityId(city.id)}
            >
              {city.name}
            </button>
          ))}
        </div>

        <div className="sl-map-grid">
          {/* Interactive SVG Map */}
          <div className="sl-map-canvas">
            <svg viewBox={indiaMapData.viewBox} role="img" aria-label="Interactive map of Indian startup hubs">
              <defs>
                <radialGradient id="slMarkerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#3157F6" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#3157F6" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* States */}
              <g>
                {indiaMapData.states.map((st) => (
                  <path
                    key={st.name}
                    d={st.path}
                    fill="#F1F3F8"
                    stroke="#FFFFFF"
                    strokeWidth="1.1"
                  />
                ))}
              </g>

              {/* Outer border */}
              <path
                d={indiaMapData.outline}
                fill="none"
                stroke="#CFD6E6"
                strokeWidth="1.2"
              />

              {/* Connecting Corridors */}
              <g>
                {hubCorridors.map(([fromId, toId]) => {
                  const a = cityById[fromId];
                  const b = cityById[toId];
                  if (!a || !b) return null;
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2 - 18;
                  const isHighlighted = activeCityId === fromId || activeCityId === toId;
                  return (
                    <motion.path
                      key={`${fromId}-${toId}`}
                      d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                      fill="none"
                      stroke={isHighlighted ? '#3157F6' : '#B69AF5'}
                      strokeWidth={isHighlighted ? 2 : 1.1}
                      strokeOpacity={isHighlighted ? 0.78 : 0.38}
                      strokeDasharray={isHighlighted ? 'none' : '4 4'}
                      initial={shouldReduceMotion ? false : { pathLength: 0.4, opacity: 0.25 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9 }}
                    />
                  );
                })}
              </g>

              {/* City Markers */}
              <g>
                {visibleCities.map((city) => {
                  const isActive = city.id === activeCityId;
                  return (
                    <g
                      key={city.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveCityId(city.id)}
                    >
                      {isActive && !shouldReduceMotion && (
                        <motion.circle
                          cx={city.x}
                          cy={city.y}
                          r={18}
                          fill="url(#slMarkerGlow)"
                          animate={{ r: [12, 22, 12], opacity: [0.85, 0.25, 0.85] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      )}
                      <circle
                        cx={city.x}
                        cy={city.y}
                        r={isActive ? 7.5 : 5}
                        fill={isActive ? '#FF765F' : '#3157F6'}
                        stroke="#FFFFFF"
                        strokeWidth="2.2"
                      />
                      <text
                        x={city.x + 10}
                        y={city.y + 4}
                        fontSize={isActive ? '12.5' : '10.5'}
                        fontWeight={isActive ? '700' : '500'}
                        fontFamily="Inter, sans-serif"
                        fill={isActive ? '#171923' : '#535B6E'}
                      >
                        {city.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* City Details Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCityId}
              className="sl-map-panel"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {activeHub?.image && (
                <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 8.5', marginBottom: 20 }}>
                  <img src={activeHub.image} alt={activeCity.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span className="sl-eyebrow" style={{ marginBottom: 0 }}>
                  <MapPin size={12} /> {activeHub?.state || 'India'}
                </span>
                <span className="sl-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {cityStartups.length} {cityStartups.length === 1 ? 'startup' : 'startups'} profiled
                </span>
              </div>

              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 400, marginTop: 12 }}>
                {activeCity.name}
              </h3>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--blue)', marginTop: 4 }}>
                {activeHub?.focus}
              </div>
              <p style={{ marginTop: 10, fontSize: 14.5 }}>{activeHub?.summary}</p>

              <div style={{ marginTop: 22 }}>
                <div className="sl-mono" style={{ fontSize: 11.5, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 10 }}>
                  Startups in {activeCity.name}
                </div>

                {cityStartups.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {cityStartups.slice(0, 5).map((s) => (
                      <Link key={s.id} to={`/startups/${s.slug}`} className="sl-map-startup-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <CompanyMark startup={s} />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14.5, color: 'var(--text-primary)' }}>{s.name}</div>
                            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                              {s.industry} · {s.founders.map((f) => f.name).slice(0, 2).join(', ')}
                            </div>
                          </div>
                        </div>
                        <ArrowRight size={15} color="var(--blue)" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                    Emerging regional hub in our ecosystem directory. <Link to="/discover" style={{ color: 'var(--blue)', fontWeight: 600 }}>Browse all startups →</Link>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
