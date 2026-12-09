import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AppWindow, ArrowRight, ArrowUpRight, BookOpen, Bot, BrainCircuit, BriefcaseBusiness,
  Building2, CarFront, Cpu, Headphones, HeartPulse, Leaf, MapPin, Rocket,
  ShieldCheck, ShoppingBag, Sprout, Utensils, WalletCards,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import IndiaHeroMap from '../components/IndiaHeroMap.jsx';
import PhotoMarquee from '../components/PhotoMarquee.jsx';
import StartupCard from '../components/StartupCard.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import GoldenStartupFund from '../components/GoldenStartupFund.jsx';
import { startups } from '../data/startups.js';
import { startupCategories } from '../data/categories.js';
import { investors } from '../data/investors.js';
import { opportunities } from '../data/opportunities.js';
import { insights } from '../data/insights.js';

const homeFilters = ['Featured', 'FinTech', 'SaaS', 'E-commerce', 'Mobility & EV', 'SpaceTech', 'EdTech'];

const homeCategoryMeta = [
  { name: 'Artificial Intelligence & Machine Learning', icon: BrainCircuit },
  { name: 'FinTech', icon: WalletCards },
  { name: 'EdTech', icon: BookOpen },
  { name: 'HealthTech', icon: HeartPulse },
  { name: 'E-commerce', icon: ShoppingBag },
  { name: 'SaaS', icon: AppWindow },
  { name: 'FoodTech', icon: Utensils },
  { name: 'Mobility & EV', icon: CarFront },
  { name: 'SpaceTech', icon: Rocket },
  { name: 'Agritech', icon: Sprout },
  { name: 'DeepTech', icon: Cpu },
  { name: 'Consumer Technology', icon: Headphones },
  { name: 'Cybersecurity', icon: ShieldCheck },
  { name: 'CleanTech', icon: Leaf },
  { name: 'Robotics', icon: Bot },
];

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const [startupTab, setStartupTab] = useState('Featured');

  const visibleStartups = useMemo(() => {
    if (startupTab === 'Featured') return startups.slice(0, 6);
    return startups.filter((s) => (s.categories || [s.industry]).includes(startupTab)).slice(0, 6);
  }, [startupTab]);

  return (
    <PageShell>
      {/* Section A & C: Hero + Animated India Startup Ecosystem Map */}
      <section className="sl-india-hero">
        <div className="sl-container">
          <motion.div
            className="sl-india-hero-head"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="sl-eyebrow">India’s Startup Ecosystem Platform</span>
            <h1>India’s Next Big Ideas Start Here.</h1>
            <p>
              Discover the founders, startups, investors and opportunities shaping India’s entrepreneurial future.
            </p>
            <div className="sl-india-hero-actions">
              <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                Explore Startups <ArrowRight size={17} />
              </Link>
              <Link className="sl-btn sl-btn-secondary sl-btn-lg" to="/founders">
                Meet the Founders
              </Link>
            </div>
          </motion.div>

          <IndiaHeroMap />
        </div>
      </section>

      {/* Section B: Dual-Track Horizontal Founder & Startup Photo Marquee */}
      <PhotoMarquee />

      {/* Section D: Featured Startups with Category Filters */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Featured Startups</span>
              <h2>Companies Defining Modern India</h2>
              <p>
                Verified profiles of Indian startups across FinTech, SaaS, E-commerce, Mobility & EV, SpaceTech, and EdTech.
              </p>
            </div>
            <Link className="sl-btn sl-btn-primary" to="/discover">
              View all {startups.length} startups <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-filters" style={{ marginBottom: 28 }}>
            {homeFilters.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`sl-filter-pill ${startupTab === tab ? 'active' : ''}`}
                onClick={() => setStartupTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="sl-grid-3">
            {visibleStartups.map((startup, idx) => (
              <StartupCard key={startup.id} startup={startup} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Section E: Meet the Founders */}
      <FounderCarousel />

      {/* Section 4: Startup Categories */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Startup Categories</span>
              <h2>Explore Sectors Across India’s Innovation Economy</h2>
              <p>
                Browse verified Indian startups across 15 technology and industry verticals.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/discover">
              Browse All Categories <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {homeCategoryMeta.map((cat) => {
              const Icon = cat.icon;
              const count = startups.filter((s) => (s.categories || [s.industry]).includes(cat.name)).length;
              return (
                <Link
                  key={cat.name}
                  to={`/discover?category=${encodeURIComponent(cat.name)}`}
                  className="sl-card"
                  style={{ padding: 22, flexDirection: 'row', alignItems: 'center', gap: 16 }}
                >
                  <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={21} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: 16, lineHeight: 1.3 }}>{cat.name}</h3>
                    <div className="sl-mono" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                      {count > 0 ? `${count} verified ${count === 1 ? 'startup' : 'startups'}` : 'Explore sector'}
                    </div>
                  </div>
                  <ArrowRight size={16} color="var(--blue)" style={{ flexShrink: 0 }} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: GOLDEN STARTUP FUND */}
      <GoldenStartupFund />

      {/* Section F: Investor Spotlight */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Investor Spotlight</span>
              <h2>Venture Capital & Angel Networks</h2>
              <p>
                Explore active Indian venture firms, seed funds, and angel networks by investment focus, stage, and portfolio.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/investors">
              Explore Investors <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {investors.slice(0, 3).map((inv, idx) => (
              <motion.article
                key={inv.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div className="sl-card-media">
                  <img src={inv.image} alt={inv.imageCaption || inv.name} loading="lazy" />
                  <span className="sl-card-badge">{inv.stage}</span>
                </div>
                <div className="sl-card-body">
                  <span className="sl-mono" style={{ fontSize: 11.5, color: 'var(--blue)' }}>{inv.type}</span>
                  <h3 className="sl-card-title">{inv.name}</h3>
                  <p className="sl-card-desc">{inv.summary}</p>
                  <div className="sl-tags" style={{ marginTop: 4 }}>
                    {inv.notablePortfolio.slice(0, 3).map((co) => <span key={co} className="sl-tag">{co}</span>)}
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

      {/* Section G: Opportunities Preview */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Opportunities</span>
              <h2>Grants, Incubators, Accelerators & Careers</h2>
              <p>
                Verified programmes, fellowships, internships, and roles across India’s startup ecosystem.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/opportunities">
              All Opportunities <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {opportunities.slice(0, 3).map((opp, idx) => (
              <motion.article
                key={opp.id}
                className="sl-card"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div className="sl-card-media">
                  <img src={opp.image} alt={opp.organisation} loading="lazy" />
                  <span className="sl-card-badge">{opp.category}</span>
                </div>
                <div className="sl-card-body">
                  <div className="sl-brand-chip">
                    <Building2 size={16} color="var(--blue)" />
                    <span className="sl-mono" style={{ fontSize: 12, color: 'var(--blue)' }}>{opp.organisation}</span>
                  </div>
                  <h3 className="sl-card-title">{opp.title}</h3>
                  <p className="sl-card-desc">{opp.description}</p>
                  <div className="sl-card-meta">
                    <span><MapPin size={13} /> {opp.location}</span>
                    <span><BriefcaseBusiness size={13} /> {opp.deadline}</span>
                  </div>
                  <a href={opp.applyUrl} target="_blank" rel="noreferrer" className="sl-btn sl-btn-soft sl-btn-sm" style={{ marginTop: 8 }}>
                    Official Portal <ArrowUpRight size={14} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Section H: Insights Preview */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Ecosystem Insights</span>
              <h2>Understand India’s Startup Economy</h2>
              <p>
                Editorial analysis on Digital Public Infrastructure, bootstrapped discipline, quick commerce, and global SaaS.
              </p>
            </div>
            <Link className="sl-btn sl-btn-secondary" to="/insights">
              Read all insights <ArrowRight size={16} />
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

      {/* Section I: Final CTA */}
      <section className="sl-cta-band">
        <div className="sl-container">
          <div className="sl-cta-card">
            <div>
              <span className="sl-eyebrow">Join STUDLYF</span>
              <h2>Your Next Opportunity Starts Here.</h2>
              <p>
                Explore verified Indian startups, connect with founders and investors, and discover opportunities across the ecosystem.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                Explore the Ecosystem <ArrowRight size={17} />
              </Link>
              <Link className="sl-btn sl-btn-secondary sl-btn-lg" to="/signup">
                Join the Community
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
