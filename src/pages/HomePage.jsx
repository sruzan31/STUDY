import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AppWindow, ArrowRight, BookOpen, BrainCircuit, CarFront, Compass, Cpu,
  Headphones, HeartPulse, Rocket, ShoppingBag, Sparkles, Sprout, Utensils, WalletCards,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import IndiaHeroMap from '../components/IndiaHeroMap.jsx';
import OrbitGallery3D from '../components/OrbitGallery3D.jsx';
import StartupCard from '../components/StartupCard.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import { startups } from '../data/startups.js';
import { founders } from '../data/founders.js';
import { ecosystemHubs, startupCategories } from '../data/categories.js';
import { insights } from '../data/insights.js';

const categoryIcons = {
  'Artificial Intelligence & Machine Learning': BrainCircuit,
  FinTech: WalletCards,
  EdTech: BookOpen,
  HealthTech: HeartPulse,
  'E-commerce': ShoppingBag,
  SaaS: AppWindow,
  FoodTech: Utensils,
  'Mobility & EV': CarFront,
  SpaceTech: Rocket,
  Agritech: Sprout,
  DeepTech: Cpu,
  'Consumer Technology': Headphones,
};

const featuredStartups = startups.slice(0, 6);
const displayCategories = startupCategories.filter((c) => c !== 'All Startups');

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToLandscape = () => {
    document.getElementById('landscape')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PageShell>
      {/* FIRST SCREEN: Animated India Map Hero */}
      <section className="sl-india-hero">
        <div className="sl-container">
          <motion.div
            className="sl-india-hero-head"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="sl-eyebrow">India’s Startup Ecosystem</span>
            <h1>India’s Next Big Ideas Start Here.</h1>
            <p>
              Explore the founders, startups, innovations, and opportunities shaping India’s entrepreneurial future.
            </p>
            <div className="sl-india-hero-actions">
              <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                Explore Startups <ArrowRight size={17} />
              </Link>
              <button type="button" className="sl-btn sl-btn-secondary sl-btn-lg" onClick={scrollToLandscape}>
                <Compass size={16} /> Explore the Ecosystem
              </button>
            </div>
          </motion.div>

          <IndiaHeroMap />
        </div>
      </section>

      {/* 1. India's Startup Landscape */}
      <section id="landscape" className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">1 · India’s Startup Landscape</span>
              <h2>A Connected Innovation Economy</h2>
              <p>
                From bootstrapped Bengaluru brokerages and Chennai global SaaS leaders to IIT-incubated SpaceTech and electric mobility—explore verified profiles across India.
              </p>
            </div>
          </div>

          <div className="sl-stats-strip" style={{ marginTop: 0, marginBottom: 36 }}>
            <div className="sl-stat-box">
              <strong>{startups.length}</strong>
              <span className="sl-mono">Verified Startups</span>
            </div>
            <div className="sl-stat-box">
              <strong>{founders.length}</strong>
              <span className="sl-mono">Founder Profiles</span>
            </div>
            <div className="sl-stat-box">
              <strong>10</strong>
              <span className="sl-mono">Mapped Startup Hubs</span>
            </div>
            <div className="sl-stat-box">
              <strong>{displayCategories.length}</strong>
              <span className="sl-mono">Industry Sectors</span>
            </div>
          </div>
        </div>

        <OrbitGallery3D />
      </section>

      {/* 2. Explore Startup Hubs */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">2 · Explore Startup Hubs</span>
              <h2>Cities Driving India’s Growth</h2>
              <p>
                Discover regional talent pools, sector strengths, and flagship companies across India’s major startup clusters.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/discover">
              Browse by city <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {ecosystemHubs.slice(0, 6).map((hub, idx) => (
              <motion.article
                key={hub.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
              >
                <div className="sl-card-media">
                  <img src={hub.image} alt={`${hub.city}, ${hub.state}`} loading="lazy" />
                  <span className="sl-card-badge">{hub.state}</span>
                </div>
                <div className="sl-card-body">
                  <h3 className="sl-card-title">{hub.city}</h3>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{hub.focus}</div>
                  <p className="sl-card-desc">{hub.summary}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Indian Startups */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">3 · Featured Indian Startups</span>
              <h2>Companies Defining Modern India</h2>
              <p>
                Verified profiles of Indian startups with authentic company imagery, logos, founders, and products.
              </p>
            </div>
            <Link className="sl-btn sl-btn-primary" to="/discover">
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

      {/* 4. Meet the Founders */}
      <FounderCarousel />

      {/* 5. Startup Categories */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">5 · Startup Categories</span>
              <h2>Explore Across Sectors</h2>
              <p>
                Browse Indian startups building in AI, FinTech, SaaS, HealthTech, EdTech, DeepTech, Mobility & EV, and SpaceTech.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/discover">
              Open Directory <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-4">
            {displayCategories.map((cat) => {
              const Icon = categoryIcons[cat] || Sparkles;
              const count = startups.filter((s) => (s.categories || [s.industry]).includes(cat)).length;
              return (
                <Link
                  key={cat}
                  to="/discover"
                  className="sl-card"
                  style={{ padding: 20, gap: 10 }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center' }}>
                    <Icon size={18} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{cat}</div>
                  <div className="sl-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {count > 0 ? `${count} verified ${count === 1 ? 'startup' : 'startups'}` : 'Explore sector'}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Ecosystem Insights */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">6 · Ecosystem Insights</span>
              <h2>Research & Founder Playbooks</h2>
              <p>
                Verified case studies on Digital Public Infrastructure, bootstrapped profitability, quick commerce, and global SaaS.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/insights">
              All Insights <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {insights.slice(0, 3).map((article, idx) => (
              <motion.article
                key={article.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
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

      {/* 7. Final CTA */}
      <section className="sl-cta-band">
        <div className="sl-container">
          <div className="sl-cta-card">
            <div>
              <span className="sl-eyebrow">7 · Discover Startups</span>
              <h2>Ready to Explore India’s Startup Ecosystem?</h2>
              <p>
                Dive into the full directory of verified Indian startups, founders, investors, and opportunities.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                Discover Startups <ArrowRight size={17} />
              </Link>
              <Link className="sl-btn sl-btn-secondary sl-btn-lg" to="/investors">
                Explore Investors
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
