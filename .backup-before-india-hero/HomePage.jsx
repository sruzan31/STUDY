import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, MapPin } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import StartupCard from '../components/StartupCard.jsx';
import IndiaEcosystemMap from '../components/IndiaEcosystemMap.jsx';
import OrbitGallery3D from '../components/OrbitGallery3D.jsx';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { opportunities } from '../data/opportunities.js';
import { insights } from '../data/insights.js';

const heroTiles = [
  {
    className: 'sl-tile-1',
    src: '/images/founders/nithin-kamath.jpg',
    name: 'Nithin Kamath',
    meta: 'Zerodha · Bengaluru',
  },
  {
    className: 'sl-tile-2',
    src: '/images/founders/shashank-kumar.png',
    name: 'Shashank Kumar',
    meta: 'Razorpay · FinTech',
  },
  {
    className: 'sl-tile-3',
    src: '/images/founders/postman-founders.jpg',
    name: 'Abhinav Asthana & Team',
    meta: 'Postman · SaaS',
  },
  {
    className: 'sl-tile-4',
    src: '/images/founders/vidit-aatrey.webp',
    name: 'Vidit Aatrey',
    meta: 'Meesho',
  },
  {
    className: 'sl-tile-5',
    src: '/images/founders/tarun-mehta.jpg',
    name: 'Tarun Mehta',
    meta: 'Ather Energy',
  },
  {
    className: 'sl-tile-6',
    src: '/images/founders/srinath-ravichandran.webp',
    name: 'Srinath Ravichandran',
    meta: 'Agnikul Cosmos',
  },
];

const featuredStartups = startups.slice(0, 6);
const featuredInvestors = investors.slice(0, 3);
const featuredOpportunities = opportunities.slice(0, 3);
const featuredInsights = insights.slice(0, 3);

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToMap = () => {
    document.getElementById('india-map')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PageShell>
      {/* Editorial Hero (No login UI on Home) */}
      <section className="sl-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="sl-eyebrow">India’s Startup Ecosystem Platform</span>
              <h1>Where India’s Startup Ecosystem Connects.</h1>
              <p className="sl-hero-copy">
                Discover ambitious startups, meet the founders shaping tomorrow, explore active hubs across India, and connect with investors and opportunities.
              </p>
              <div className="sl-hero-actions">
                <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                  Explore Startups <ArrowRight size={17} />
                </Link>
                <button type="button" className="sl-btn sl-btn-secondary sl-btn-lg" onClick={scrollToMap}>
                  <MapPin size={16} /> Explore India Map
                </button>
                <Link className="sl-hero-link" to="/investors">
                  Explore Investors <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="sl-logo-strip">
                <span className="sl-logo-strip-label sl-mono">Featured profiles</span>
                {startups.slice(0, 5).map((s) => (
                  <Link key={s.id} to={`/startups/${s.slug}`} className="sl-logo-pill">
                    <img src={s.logoUrl || s.faviconUrl} alt="" />
                    <span>{s.name}</span>
                  </Link>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="sl-hero-collage"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              {heroTiles.map((tile, idx) => (
                <motion.div
                  key={tile.name}
                  className={`sl-collage-tile ${tile.className}`}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.12 + idx * 0.05 }}
                >
                  <img src={tile.src} alt={tile.name} />
                  <div className="sl-collage-caption">
                    <div>
                      <b>{tile.name}</b>
                      <span>{tile.meta}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3D Rotating Floating Image Gallery */}
      <OrbitGallery3D />

      {/* Featured Startups */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Featured Startups</span>
              <h2>Companies Defining Modern India</h2>
              <p>
                Verified profiles of category-defining Indian startups across FinTech, SaaS, Quick Commerce, EV Mobility, EdTech, and SpaceTech.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/discover">
              View all {startups.length} startups <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {featuredStartups.map((startup, idx) => (
              <StartupCard key={startup.id} startup={startup} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive India Ecosystem Map */}
      <IndiaEcosystemMap />

      {/* Founder Spotlight Carousel */}
      <FounderCarousel />

      {/* Investor Discovery */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Investor Discovery</span>
              <h2>Connect Capital With Conviction</h2>
              <p>
                Research active venture funds and angel syndicates by stage and sector, or discover verified high-growth teams.
              </p>
            </div>
            <Link className="sl-btn sl-btn-primary" to="/investors">
              Explore Investors <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {featuredInvestors.map((inv, idx) => (
              <motion.article
                key={inv.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div className="sl-card-media">
                  <img src={inv.image} alt={inv.imageCaption || inv.name} loading="lazy" />
                  <span className="sl-card-badge">{inv.stage}</span>
                </div>
                <div className="sl-card-body">
                  <span className="sl-mono" style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--blue)' }}>{inv.type}</span>
                  <h3 className="sl-card-title">{inv.name}</h3>
                  <p className="sl-card-desc">{inv.summary}</p>
                  <div className="sl-tags" style={{ marginTop: 4 }}>
                    {inv.notablePortfolio.slice(0, 3).map((co) => (
                      <span key={co} className="sl-tag">{co}</span>
                    ))}
                  </div>
                  <div className="sl-card-meta">
                    <span><MapPin size={13} /> {inv.location}</span>
                    <Link to={`/investors/${inv.id}`} style={{ marginLeft: 'auto', color: 'var(--blue)', fontWeight: 600 }}>
                      Profile →
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Opportunities */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Opportunities</span>
              <h2>Internships, Roles, Accelerators & Grants</h2>
              <p>
                Direct pathways into India’s leading startups, university incubators, and government seed initiatives.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/opportunities">
              All Opportunities <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {featuredOpportunities.map((opp, idx) => (
              <motion.article
                key={opp.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div className="sl-card-media">
                  <img src={opp.image} alt={opp.organisation} loading="lazy" />
                  <span className="sl-card-badge">{opp.category}</span>
                </div>
                <div className="sl-card-body">
                  <div className="sl-brand-chip">
                    <Building2 size={16} color="var(--blue)" />
                    <span className="sl-mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--blue)' }}>{opp.organisation}</span>
                  </div>
                  <h3 className="sl-card-title">{opp.title}</h3>
                  <p className="sl-card-desc">{opp.description}</p>
                  <div className="sl-card-meta">
                    <span><MapPin size={13} /> {opp.location}</span>
                    <span><BriefcaseBusiness size={13} /> {opp.deadline}</span>
                  </div>
                  <a
                    href={opp.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sl-btn sl-btn-soft sl-btn-sm"
                    style={{ marginTop: 8 }}
                  >
                    Visit Official Portal <ArrowUpRight size={14} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Insights */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Latest Insights</span>
              <h2>Editorial Analysis & Founder Playbooks</h2>
              <p>
                Deep dives into Digital Public Infrastructure, bootstrapped discipline, quick commerce, and global SaaS from India.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/insights">
              Read all insights <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {featuredInsights.map((article, idx) => (
              <motion.article
                key={article.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div className="sl-card-media">
                  <img src={article.image} alt={article.title} loading="lazy" />
                  <span className="sl-card-badge">{article.category}</span>
                </div>
                <div className="sl-card-body">
                  <h3 className="sl-card-title">{article.title}</h3>
                  <p className="sl-card-desc">{article.summary}</p>
                  <div className="sl-card-meta">
                    <span className="sl-mono">{article.readTime}</span>
                    <Link to={`/insights/${article.id}`} style={{ marginLeft: 'auto', color: 'var(--blue)', fontWeight: 600 }}>
                      Read article →
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="sl-cta-band">
        <div className="sl-container">
          <div className="sl-cta-card">
            <div>
              <span className="sl-eyebrow">Join STUDLYF</span>
              <h2>Ready to Connect With India’s Startup Ecosystem?</h2>
              <p>
                Create a founder, investor, student, or expert profile to explore verified startup intelligence, opportunities, and connections.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/signup">
                Get Started <ArrowRight size={17} />
              </Link>
              <Link className="sl-btn sl-btn-secondary sl-btn-lg" to="/discover">
                Discover Startups
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
