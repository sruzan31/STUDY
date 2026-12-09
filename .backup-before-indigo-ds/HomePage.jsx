import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AppWindow, ArrowRight, ArrowUpRight, BookOpen, Bot, Bookmark, BrainCircuit,
  BriefcaseBusiness, Building2, CarFront, CheckCircle2, Compass, Cpu, Filter,
  Headphones, HeartPulse, Leaf, MapPin, MessageCircle, Rocket, ShieldCheck,
  ShoppingBag, Sprout, UserCheck, Users, Utensils, WalletCards,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import GlobalLogoMarquee from '../components/GlobalLogoMarquee.jsx';
import IndiaHeroMap from '../components/IndiaHeroMap.jsx';
import FounderJourney from '../components/FounderJourney.jsx';
import StartupCard from '../components/StartupCard.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import GoldenStartupFund from '../components/GoldenStartupFund.jsx';
import { startups } from '../data/startups.js';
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

const investorFeatures = [
  { num: '01', title: 'Discover Indian Startups', desc: 'Explore promising ventures across India’s startup ecosystem, including emerging and established companies.', icon: Compass, to: '/discover' },
  { num: '02', title: 'Browse Funding Opportunities', desc: 'Review active startup mandates across early and growth stages with structured funding-round information.', icon: WalletCards, to: '/investors' },
  { num: '03', title: 'Filter by Industry and Funding Stage', desc: 'Filter opportunities across AI, FinTech, SaaS, HealthTech, DeepTech, CleanTech, EdTech and E-commerce.', icon: Filter, to: '/discover' },
  { num: '04', title: 'View Startup Profiles', desc: 'Evaluate business models, problem statements, technical differentiation, founding teams and regional presence.', icon: Building2, to: '/startups/zerodha' },
  { num: '05', title: 'Save Startups', desc: 'Build a personalized investment shortlist and track ventures you want to evaluate.', icon: Bookmark, to: '/dashboard' },
  { num: '06', title: 'Connect with Founders', desc: 'Initiate direct, high-signal conversations with founders aligned with your investment interests.', icon: MessageCircle, to: '/founders' },
];

const founderBenefits = [
  'Create a verified startup profile',
  'Discover aligned angel & VC investors',
  'Find mentors and industry experts',
  'Explore grants & funding opportunities',
  'Discover DPIIT & government schemes',
  'Connect with fellow Indian founders',
  'Showcase products and verified milestones',
];

const mentorBenefits = [
  'Discover promising early-stage founders',
  'Create a verified expert profile',
  'Offer structured 1:1 mentorship',
  'Connect with startups across Indian hubs',
  'Share functional & industry knowledge',
  'Support emerging technology companies',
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
      {/* Hero */}
      <section className="sl-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="sl-eyebrow">Discover Startups · Connect With People · Unlock Opportunities</span>
              <h1>Where Startups, Founders & Capital Come Together.</h1>
              <p className="sl-hero-copy">
                Discover India’s most promising startups, connect with ambitious founders, explore investment opportunities, and access the people and resources that help businesses grow.
              </p>
              <div className="sl-hero-actions">
                <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                  Explore Startups <ArrowRight size={17} />
                </Link>
                <Link className="sl-btn sl-btn-secondary sl-btn-lg" to="/opportunities">
                  Explore Opportunities
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="sl-hero-collage"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08 }}
            >
              <div className="sl-collage-tile sl-tile-1">
                <img src="/images/founders/nithin-kamath.jpg" alt="Nithin Kamath — Zerodha" />
                <div className="sl-collage-caption"><div><b>Nithin Kamath</b><span>Zerodha · Bengaluru</span></div></div>
              </div>
              <div className="sl-collage-tile sl-tile-2">
                <img src="/images/founders/shashank-kumar.png" alt="Shashank Kumar — Razorpay" />
                <div className="sl-collage-caption"><div><b>Shashank Kumar</b><span>Razorpay · FinTech</span></div></div>
              </div>
              <div className="sl-collage-tile sl-tile-3">
                <img src="/images/founders/postman-founders.jpg" alt="Postman Founders" />
                <div className="sl-collage-caption"><div><b>Postman Founders</b><span>Global SaaS · Bengaluru</span></div></div>
              </div>
              <div className="sl-collage-tile sl-tile-4">
                <img src="/images/founders/vidit-aatrey.webp" alt="Vidit Aatrey — Meesho" />
                <div className="sl-collage-caption"><div><b>Vidit Aatrey</b><span>Meesho</span></div></div>
              </div>
              <div className="sl-collage-tile sl-tile-5">
                <img src="/images/founders/tarun-mehta.jpg" alt="Tarun Mehta — Ather Energy" />
                <div className="sl-collage-caption"><div><b>Tarun Mehta</b><span>Ather Energy</span></div></div>
              </div>
              <div className="sl-collage-tile sl-tile-6">
                <img src="/images/founders/srinath-ravichandran.webp" alt="Srinath Ravichandran — Agnikul Cosmos" />
                <div className="sl-collage-caption"><div><b>Srinath Ravichandran</b><span>Agnikul Cosmos</span></div></div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Global Technology Leaders Logo Marquee */}
      <GlobalLogoMarquee />

      {/* Interactive India Startup Ecosystem Map + Vertical Ticker */}
      <section className="sl-section" style={{ paddingBlock: '72px' }}>
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Interactive Ecosystem Map</span>
              <h2>India’s Startup Hubs, Mapped.</h2>
              <p>Click any city marker to inspect verified Indian startups, sector strengths, and founders.</p>
            </div>
          </div>
          <IndiaHeroMap />
        </div>
      </section>

      {/* 3. Founder Journey — 5-Step Interactive Timeline + Blueprint Panel */}
      <FounderJourney />

      {/* 4. For Investors */}
      <section id="for-investors" className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">For Investors</span>
              <h2>Discover Your Next Investment Opportunity.</h2>
              <p>
                Explore high-conviction ventures emerging from Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai and India’s growing regional startup hubs.
              </p>
            </div>
            <Link className="sl-btn sl-btn-primary" to="/investors">
              Explore Investor Opportunities <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sl-grid-3">
            {investorFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.article
                  key={feat.num}
                  className="sl-card"
                  style={{ padding: 26 }}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center' }}>
                      <Icon size={20} />
                    </div>
                    <span className="sl-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>{feat.num}</span>
                  </div>
                  <h3 style={{ fontSize: 18 }}>{feat.title}</h3>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>{feat.desc}</p>
                  <Link to={feat.to} style={{ marginTop: 'auto', paddingTop: 14, fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Explore <ArrowRight size={13} />
                  </Link>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. For Founders & 6. For Mentors */}
      <section id="for-founders" className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-grid-2">
            {/* For Founders */}
            <div className="sl-card" style={{ padding: 34 }}>
              <span className="sl-eyebrow">For Founders</span>
              <h2 style={{ fontSize: 'clamp(28px, 3vw, 38px)', lineHeight: 1.12 }}>
                Everything You Need to Build Your Startup.
              </h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0', display: 'flex', flexDirection: 'column', gap: 11 }}>
                {founderBenefits.map((b) => (
                  <li key={b} style={{ display: 'flex', gap: 10, fontSize: 15, color: 'var(--text-primary)' }}>
                    <CheckCircle2 size={18} color="var(--blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link className="sl-btn sl-btn-primary" style={{ alignSelf: 'flex-start' }} to="/signup">
                Start Your Founder Journey <ArrowRight size={16} />
              </Link>
            </div>

            {/* For Mentors */}
            <div id="for-mentors" className="sl-card" style={{ padding: 34 }}>
              <span className="sl-eyebrow" style={{ background: 'var(--muted-lavender)', color: '#5b3cc4' }}>For Mentors</span>
              <h2 style={{ fontSize: 'clamp(28px, 3vw, 38px)', lineHeight: 1.12 }}>
                Share Your Experience. Shape the Next Generation.
              </h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0', display: 'flex', flexDirection: 'column', gap: 11 }}>
                {mentorBenefits.map((b) => (
                  <li key={b} style={{ display: 'flex', gap: 10, fontSize: 15, color: 'var(--text-primary)' }}>
                    <UserCheck size={18} color="var(--blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link className="sl-btn sl-btn-secondary" style={{ alignSelf: 'flex-start' }} to="/experts">
                Become a Mentor <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Indian Startups */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Indian Startup Ecosystem</span>
              <h2>Featured Indian Startups</h2>
              <p>Verified profiles of Indian startups across FinTech, SaaS, E-commerce, Mobility & EV, SpaceTech, and EdTech.</p>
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

      {/* Founder Stories Carousel */}
      <FounderCarousel />

      {/* Startup Categories */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Startup Categories</span>
              <h2>Explore Sectors Across India</h2>
              <p>Browse verified Indian startups across 15 technology and industry verticals.</p>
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
                  style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={20} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: 15.5 }}>{cat.name}</h3>
                    <div className="sl-mono" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                      {count > 0 ? `${count} verified ${count === 1 ? 'startup' : 'startups'}` : 'Explore sector'}
                    </div>
                  </div>
                  <ArrowRight size={15} color="var(--blue)" style={{ flexShrink: 0 }} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Golden Startup Fund */}
      <GoldenStartupFund />

      {/* 7. Opportunities Section */}
      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Opportunities</span>
              <h2>Find the Right Opportunity to Grow.</h2>
              <p>
                Verified internships, startup jobs, accelerators, incubation programmes, grants, and co-founder matching.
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div className="sl-brand-chip">
                      <Building2 size={15} color="var(--blue)" />
                      <span className="sl-mono" style={{ fontSize: 12, color: 'var(--blue)' }}>{opp.organisation}</span>
                    </div>
                    <span className="sl-tag sl-mono" style={{ fontSize: 10.5, color: 'var(--success)' }}>Open / Rolling</span>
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

      {/* Insights Preview */}
      <section className="sl-section sl-section-alt">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Insights</span>
              <h2>Understand India’s Startup Economy</h2>
              <p>Research, case studies, and playbooks on FinTech, SaaS, Quick Commerce, and DeepTech.</p>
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

      {/* Final CTA */}
      <section className="sl-cta-band">
        <div className="sl-container">
          <div className="sl-cta-card">
            <div>
              <span className="sl-eyebrow">Join STUDLYF</span>
              <h2>Your Next Opportunity Starts Here.</h2>
              <p>
                Discover Startups. Connect with People. Unlock Opportunities.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link className="sl-btn sl-btn-primary sl-btn-lg" to="/discover">
                Explore Startups <ArrowRight size={17} />
              </Link>
              <Link className="sl-btn sl-btn-secondary sl-btn-lg" to="/signup">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
