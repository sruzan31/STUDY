import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  MessageSquare,
  Rocket,
  Sparkles,
  Users,
  WalletCards,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import GlobalLogoMarquee from '../components/GlobalLogoMarquee.jsx';
import IndiaHeroMap from '../components/IndiaHeroMap.jsx';
import FounderCarousel from '../components/FounderCarousel.jsx';
import GoldenStartupFund from '../components/GoldenStartupFund.jsx';
import StartupCard from '../components/StartupCard.jsx';
import {
  EcosystemDataCharts,
  EcosystemNetworkDiagram,
  InteractiveStartupJourney7Stage,
  PageTransition,
  Reveal,
  SectionHeader,
} from '../components/StudyLifeMotion.jsx';
import { imageManifest } from '../data/imageManifest.js';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { fundingPrograms } from '../data/fundingPrograms.js';
import { opportunities } from '../data/opportunities.js';
import { knowledgeItems } from '../data/knowledgeCenter.js';
import { insights } from '../data/insights.js';
import { communityPostsSeed, ecosystemEventsSeed } from '../data/ecosystemExtensions.js';

const ecosystemModules = [
  {
    title: 'Startup discovery',
    to: '/discover/startups',
    icon: Rocket,
    image: imageManifest.heroes.startups.src,
    alt: imageManifest.heroes.startups.alt,
    desc: 'Explore verified startups by industry, funding stage, product model, and city hub.',
    action: 'Explore startups',
  },
  {
    title: 'Investor discovery',
    to: '/investors',
    icon: WalletCards,
    image: imageManifest.heroes.investors.src,
    alt: imageManifest.heroes.investors.alt,
    desc: 'Browse angel networks, seed funds, and venture capital firms with real thesis metadata.',
    action: 'Discover investors',
  },
  {
    title: 'Funding and grants',
    to: '/funding',
    icon: Sparkles,
    image: imageManifest.categories.grants.src,
    alt: imageManifest.categories.grants.alt,
    desc: 'Access DPIIT grants, MeitY programs, accelerators, and pre-seed capital pathways.',
    action: 'Find funding',
  },
  {
    title: 'Jobs and internships',
    to: '/opportunities/jobs',
    icon: BriefcaseBusiness,
    image: imageManifest.categories.jobs.src,
    alt: imageManifest.categories.jobs.alt,
    desc: 'Discover engineering, design, and fellowship opportunities at fast-moving startups.',
    action: 'Browse roles',
  },
  {
    title: 'Business services',
    to: '/community',
    icon: Building2,
    image: imageManifest.categories.offices.src,
    alt: imageManifest.categories.offices.alt,
    desc: 'Compare legal, incorporation, cloud credits, finance, and compliance partners.',
    action: 'Explore services',
  },
  {
    title: 'Product discovery',
    to: '/discover/products',
    icon: Layers,
    image: imageManifest.categories.saas.src,
    alt: imageManifest.categories.saas.alt,
    desc: 'Inspect newly launched SaaS tools, AI infrastructure, and developer products.',
    action: 'Discover products',
  },
  {
    title: 'Mentorship',
    to: '/opportunities/mentorship',
    icon: GraduationCap,
    image: imageManifest.categories.mentorship.src,
    alt: imageManifest.categories.mentorship.alt,
    desc: 'Connect with experienced domain operators, technical architects, and advisors.',
    action: 'Meet mentors',
  },
  {
    title: 'Startup community',
    to: '/community',
    icon: MessageSquare,
    image: imageManifest.heroes.community.src,
    alt: imageManifest.heroes.community.alt,
    desc: 'Join founder Q&A, product launch discussions, and ecosystem meetups.',
    action: 'Join community',
  },
];

const techDiscoveries = [
  {
    title: 'Artificial Intelligence & ML',
    to: '/startups/ai',
    image: imageManifest.categories.ai.src,
    alt: imageManifest.categories.ai.alt,
    desc: 'Applied AI workflows, compute infrastructure, and enterprise automation.',
  },
  {
    title: 'FinTech & Digital Rails',
    to: '/startups/fintech',
    image: imageManifest.categories.fintech.src,
    alt: imageManifest.categories.fintech.alt,
    desc: 'UPI infrastructure, brokerage platforms, and real-time merchant settlement.',
  },
  {
    title: 'CleanTech & EV Mobility',
    to: '/startups/cleantech',
    image: imageManifest.categories.cleantech.src,
    alt: imageManifest.categories.cleantech.alt,
    desc: 'Connected electric vehicles, battery intelligence, and charging networks.',
  },
  {
    title: 'HealthTech & Bio-Innovation',
    to: '/startups/healthtech',
    image: imageManifest.categories.healthtech.src,
    alt: imageManifest.categories.healthtech.alt,
    desc: 'Clinical diagnostics, biotechnology research, and digital care platforms.',
  },
];

export default function HomePage() {
  const reduced = useReducedMotion();
  const trendingStartups = startups.slice(0, 6);
  const featuredInvestors = investors.slice(0, 4);
  const featuredFunding = fundingPrograms.slice(0, 4);
  const featuredOpportunities = opportunities.slice(0, 4);
  const representedIndustries = new Set(startups.map((s) => s.industry).filter(Boolean)).size;

  return (
    <PageShell>
      <PageTransition>
        {/* 1. HERO SECTION + FULL-WIDTH INTERACTIVE INDIA STARTUP HUBS MAP */}
        <section className="sl-hero" style={{ paddingBlock: '36px 52px' }}>
          <div className="sl-container-wide">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24, marginBottom: 28 }}>
              <div style={{ flex: '1 1 560px', minWidth: 0 }}>
                <span className="sl-eyebrow">GEOGRAPHIC ECOSYSTEM · STUDLYF</span>
                <h1 className="sl-h1" style={{ marginTop: 12, fontSize: 'clamp(30px, 3.1vw, 44px)', lineHeight: 1.12 }}>
                  Explore India&apos;s Startup Hubs
                </h1>
                <p style={{ fontSize: 16.5, marginTop: 10, maxWidth: 680, lineHeight: 1.6 }}>
                  Discover India&apos;s growing startup ecosystem, explore regional innovation hubs and find the companies building the future.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14, flexShrink: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy)' }}>10</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Startup Hubs</div>
                  </div>
                  <div style={{ width: 1, height: 28, background: 'var(--border)' }} />
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy)' }}>{startups.length}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Verified Startups</div>
                  </div>
                  <div style={{ width: 1, height: 28, background: 'var(--border)' }} />
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy)' }}>{representedIndustries}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Industries</div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <Link to="/discover" className="sl-btn sl-btn-primary sl-btn-sm">
                    Explore the ecosystem <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    className="sl-btn sl-btn-secondary sl-btn-sm"
                    onClick={() => document.getElementById('india-city-chips')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  >
                    Browse by City
                  </button>
                  <Link to="/dashboard" className="sl-btn sl-btn-secondary sl-btn-sm">
                    Build your startup
                  </Link>
                </div>
              </div>
            </div>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42 }}
            >
              <IndiaHeroMap />
            </motion.div>
          </div>
        </section>

        {/* Global Logo Benchmarks Marquee */}
        <GlobalLogoMarquee />

        {/* 2. ECOSYSTEM SECTION (8 feature cards) */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <SectionHeader
              eyebrow="The STUDLYF Platform"
              title="Eight connected modules for every stage of company building"
              subtitle="Every card opens a dedicated landing page with verified records, tailored tools, and next actions."
              action={<Link to="/discover" className="sl-btn sl-btn-secondary sl-btn-sm">Explore full directory</Link>}
            />
            <Reveal>
              <div className="sl-grid-4">
                {ecosystemModules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.title}
                      to={mod.to}
                      className="sl-card"
                      style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                    >
                      <div style={{ aspectRatio: '16 / 9', overflow: 'hidden', background: 'var(--bg-muted)' }}>
                        <img
                          src={mod.image}
                          alt={mod.alt}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 260ms ease' }}
                        />
                      </div>
                      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon size={16} />
                          </span>
                          <h3 style={{ fontSize: 17 }}>{mod.title}</h3>
                        </div>
                        <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{mod.desc}</p>
                        <div style={{ marginTop: 'auto', paddingTop: 6, fontSize: 13, fontWeight: 700, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          {mod.action} <ArrowRight size={14} />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Interactive Startup Journey (7 Stages) */}
        <InteractiveStartupJourney7Stage />

        {/* Dynamic Ecosystem Network + Data Charts */}
        <section className="sl-section">
          <div className="sl-container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <Reveal>
              <EcosystemNetworkDiagram />
            </Reveal>
            <Reveal delay={0.05}>
              <EcosystemDataCharts />
            </Reveal>
          </div>
        </section>

        {/* 3. TRENDING STARTUPS */}
        <section className="sl-section">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Trending Startups"
              title="Companies shaping India's digital and industrial economy"
              subtitle="Verified company profiles with real founders, products, headquarters, and stage data."
              action={<Link to="/startups" className="sl-btn sl-btn-secondary sl-btn-sm">View all {startups.length} startups</Link>}
            />
            <div className="sl-grid-3">
              {trendingStartups.map((s) => (
                <StartupCard key={s.slug} startup={s} />
              ))}
            </div>
          </div>
        </section>

        {/* 4. FEATURED INVESTORS */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Featured Investors"
              title="Venture capital firms and angel networks"
              subtitle="Search investors by stage focus, sector thesis, and headquarters."
              action={<Link to="/investors" className="sl-btn sl-btn-secondary sl-btn-sm">All investors</Link>}
            />
            <div className="sl-grid-2">
              {featuredInvestors.map((inv) => (
                <Link key={inv.slug} to={`/investors/${inv.slug}`} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="sl-badge sl-badge-indigo">{inv.type}</span>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{inv.stageFocus}</span>
                  </div>
                  <h3 style={{ fontSize: 19 }}>{inv.name}</h3>
                  <p style={{ fontSize: 14 }}>{inv.thesis}</p>
                  <div style={{ fontSize: 13, color: 'var(--blue)', fontWeight: 600, marginTop: 'auto' }}>
                    {inv.sectorFocus} · {inv.hq} →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 5. AVAILABLE FUNDING PROGRAMS */}
        <section className="sl-section">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Available Funding Programs"
              title="Non-dilutive grants, seed funds, and accelerators"
              subtitle="Verified national and institutional funding sources with official links."
              action={<Link to="/funding" className="sl-btn sl-btn-secondary sl-btn-sm">Open Funding Center</Link>}
            />
            <div className="sl-grid-2">
              {featuredFunding.map((prog) => (
                <div key={prog.id} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="sl-badge sl-badge-blue">{prog.type}</span>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)' }}>{prog.amountLabel}</span>
                  </div>
                  <h3 style={{ fontSize: 18.5 }}>{prog.name}</h3>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{prog.provider} · {prog.stage}</div>
                  <p style={{ fontSize: 14 }}>{prog.eligibility}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Golden Startup Fund */}
        <GoldenStartupFund />

        {/* 6. STARTUP OPPORTUNITIES */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Startup Opportunities"
              title="Jobs, internships, accelerators, and co-founder tracks"
              subtitle="Apply directly or save opportunities to your STUDLYF Workspace."
              action={<Link to="/opportunities" className="sl-btn sl-btn-secondary sl-btn-sm">Browse all opportunities</Link>}
            />
            <div className="sl-grid-2">
              {featuredOpportunities.map((opp) => (
                <div key={opp.id} className="sl-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="sl-badge sl-badge-saffron">{opp.type}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{opp.location}</span>
                  </div>
                  <h3 style={{ fontSize: 18 }}>{opp.title}</h3>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--blue)' }}>{opp.organization}</div>
                  <p style={{ fontSize: 14 }}>{opp.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FOUNDER STORIES */}
        <FounderCarousel />

        {/* 8. TECHNOLOGY DISCOVERIES */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <SectionHeader
              eyebrow="Technology Discoveries"
              title="Deep technology, AI, fintech, and clean energy"
              subtitle="Explore dedicated category tracks for the technologies shaping modern businesses."
              action={<Link to="/discover/technologies" className="sl-btn sl-btn-secondary sl-btn-sm">All technologies</Link>}
            />
            <div className="sl-grid-4">
              {techDiscoveries.map((tech) => (
                <Link key={tech.to} to={tech.to} className="sl-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                    <img src={tech.image} alt={tech.alt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--blue)' }}>
                      <Cpu size={13} /> TECHNOLOGY TRACK
                    </div>
                    <h3 style={{ fontSize: 16.5, marginTop: 6 }}>{tech.title}</h3>
                    <p style={{ fontSize: 13.5, marginTop: 6 }}>{tech.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 9. COMPANY CASE STUDIES & 10. POPULAR LEARNING RESOURCES */}
        <section className="sl-section">
          <div className="sl-container">
            <div className="sl-grid-2" style={{ gap: 28 }}>
              <div>
                <SectionHeader
                  eyebrow="Company Case Studies"
                  title="Editorial analysis & insights"
                  action={<Link to="/insights" className="sl-btn sl-btn-secondary sl-btn-sm">All insights</Link>}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {insights.slice(0, 3).map((ins) => (
                    <Link key={ins.slug} to={`/insights/${ins.slug}`} className="sl-card" style={{ padding: 18 }}>
                      <span className="sl-badge sl-badge-indigo">{ins.category}</span>
                      <h3 style={{ fontSize: 17.5, marginTop: 8 }}>{ins.title}</h3>
                      <p style={{ fontSize: 13.5, marginTop: 6 }}>{ins.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <SectionHeader
                  eyebrow="Popular Learning Resources"
                  title="Founder playbooks & guides"
                  action={<Link to="/resources" className="sl-btn sl-btn-secondary sl-btn-sm">Knowledge center</Link>}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {knowledgeItems.slice(0, 3).map((res) => (
                    <Link key={res.id} to="/resources" className="sl-card" style={{ padding: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="sl-badge sl-badge-blue">{res.category}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{res.readTime}</span>
                      </div>
                      <h3 style={{ fontSize: 17.5, marginTop: 8 }}>{res.title}</h3>
                      <p style={{ fontSize: 13.5, marginTop: 6 }}>{res.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. COMMUNITY HIGHLIGHTS & UPCOMING EVENTS */}
        <section className="sl-section sl-section-alt">
          <div className="sl-container">
            <div className="sl-grid-2" style={{ gap: 28 }}>
              <div>
                <SectionHeader
                  eyebrow="Community Highlights · Seeded Demo"
                  title="Founder & builder discussions"
                  action={<Link to="/community" className="sl-btn sl-btn-secondary sl-btn-sm">Open community</Link>}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {communityPostsSeed.slice(0, 2).map((post) => (
                    <Link key={post.id} to="/community" className="sl-card" style={{ padding: 18 }}>
                      <span className="sl-badge sl-badge-indigo">{post.category}</span>
                      <h3 style={{ fontSize: 17, marginTop: 8 }}>{post.title}</h3>
                      <p style={{ fontSize: 13.5, marginTop: 6 }}>{post.body}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <SectionHeader
                  eyebrow="Upcoming Startup Events"
                  title="Demo days & ecosystem meetups"
                  action={<Link to="/discover/events" className="sl-btn sl-btn-secondary sl-btn-sm">All events</Link>}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {ecosystemEventsSeed.slice(0, 2).map((ev) => (
                    <Link key={ev.id} to="/discover/events" className="sl-card" style={{ padding: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="sl-badge sl-badge-saffron">{ev.type}</span>
                        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} /> {ev.dateLabel}
                        </span>
                      </div>
                      <h3 style={{ fontSize: 17, marginTop: 8 }}>{ev.title}</h3>
                      <p style={{ fontSize: 13.5, marginTop: 6 }}>{ev.city} · {ev.organizer}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 12. FINAL REGISTRATION CTA */}
        <section className="sl-section">
          <div className="sl-container">
            <div
              className="sl-card"
              style={{
                padding: '44px 36px',
                background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                color: '#FFFFFF',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div style={{ maxWidth: 620 }}>
                <span className="sl-badge" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#FBBF24' }}>
                  STUDLYF Workspace
                </span>
                <h2 style={{ fontSize: 34, color: '#FFFFFF', marginTop: 14 }}>
                  Ready to launch, fund, or join your next venture?
                </h2>
                <p style={{ color: '#CBD5E1', marginTop: 10, fontSize: 16 }}>
                  Create your free STUDLYF workspace to access the Startup Creation Wizard, Business Model Canvas, investor deal pipeline, and funding tracker.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link to="/signup" className="sl-btn sl-btn-primary">
                  Get Started Free <ArrowRight size={17} />
                </Link>
                <Link to="/discover" className="sl-btn sl-btn-secondary">
                  <Compass size={16} /> Explore Ecosystem
                </Link>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    </PageShell>
  );
}
