import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, animate, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  Lightbulb,
  Rocket,
  TrendingUp,
  Users,
  WalletCards,
} from 'lucide-react';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { fundingPrograms } from '../data/fundingPrograms.js';
import { opportunities } from '../data/opportunities.js';
import { founders } from '../data/founders.js';

export function SectionHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="sl-section-head">
      <div>
        {eyebrow && <span className="sl-eyebrow">{eyebrow}</span>}
        <h2 style={{ marginTop: eyebrow ? 10 : 0 }}>{title}</h2>
        {subtitle && <p style={{ marginTop: 8 }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function Reveal({ children, delay = 0, y = 16, className = '', style }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({ children }) {
  const reduced = useReducedMotion();
  if (reduced) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

const SEVEN_STAGES = [
  {
    id: 'idea',
    step: '01',
    title: 'Idea',
    summary: 'Frame a real customer problem, articulate your hypothesis, and inspect how category leaders started.',
    description:
      'Strong companies begin with an acute, underserved problem rather than a feature list. Capture your problem statement, target buyer, and initial value proposition inside a structured canvas.',
    tools: ['Startup Creation Wizard', 'Business Model Canvas', 'Problem Statement Template'],
    resources: [
      { label: 'How Zerodha & Freshworks Started', to: '/resources/company-histories' },
      { label: 'Entrepreneurship Foundations', to: '/resources/entrepreneurship' },
    ],
    nextStep: { label: 'Open Startup Wizard', to: '/dashboard' },
  },
  {
    id: 'validation',
    step: '02',
    title: 'Validation',
    summary: 'Test demand through customer discovery interviews, market sizing, and competitive research.',
    description:
      'Before writing production infrastructure or raising institutional capital, validate willingness to pay and map existing alternatives across your sector.',
    tools: ['SWOT Analysis Workspace', 'Market Discovery Directory', 'Competitor Comparison'],
    resources: [
      { label: 'Product-Market Fit Case Studies', to: '/resources/case-studies' },
      { label: 'Explore Sector Benchmarks', to: '/discover' },
    ],
    nextStep: { label: 'Explore Existing Startups', to: '/startups' },
  },
  {
    id: 'team',
    step: '03',
    title: 'Team',
    summary: 'Find complementary co-founders, early engineers, designers, and domain mentors.',
    description:
      'Early velocity depends on technical execution and domain depth. Connect with builders, student talent, and operators who share your long-term conviction.',
    tools: ['Co-Founder Matching', 'Startup Internships & Jobs', 'Mentor Network'],
    resources: [
      { label: 'Find Co-Founders', to: '/opportunities/co-founders' },
      { label: 'Connect with Mentors', to: '/opportunities/mentorship' },
    ],
    nextStep: { label: 'Browse Opportunities', to: '/opportunities' },
  },
  {
    id: 'product',
    step: '04',
    title: 'Product',
    summary: 'Architect your MVP using proven open-source stacks, cloud credits, and community feedback.',
    description:
      'Ship a focused first version, publish your product launch in the Study Life community, and iterate rapidly with early adopter feedback.',
    tools: ['Product Launch Showcase', 'Tech Stack & Open-Source Guides', 'AI Startup Assistant'],
    resources: [
      { label: 'Open-Source Technologies', to: '/resources/open-source' },
      { label: 'Technology & AI Guides', to: '/resources/technology' },
    ],
    nextStep: { label: 'Share in Community', to: '/community' },
  },
  {
    id: 'customers',
    step: '05',
    title: 'Customers',
    summary: 'Acquire initial design partners, refine pricing, and build repeatable distribution channels.',
    description:
      'Turn early pilots into recurring revenue. Study how bootstrapped and venture-backed B2B and consumer companies scaled their first 1,000 customers.',
    tools: ['Go-To-Market Playbooks', 'B2B Partnerships Directory', 'Customer Channel Mapper'],
    resources: [
      { label: 'Business Guides & GTM', to: '/resources/business-guides' },
      { label: 'Partnership Opportunities', to: '/opportunities/partnerships' },
    ],
    nextStep: { label: 'Read Growth Case Studies', to: '/resources/case-studies' },
  },
  {
    id: 'funding',
    step: '06',
    title: 'Funding',
    summary: 'Explore non-dilutive government grants, accelerators, angel networks, and seed VC funds.',
    description:
      'Match your stage and geography with verified funding programs — from DPIIT Startup India Seed Fund and MeitY TIDE 2.0 to angel syndicates and institutional VCs.',
    tools: ['Funding Eligibility Explorer', 'Investor Deal Pipeline', 'Grant Application Tracker'],
    resources: [
      { label: 'Government Schemes & Grants', to: '/funding/grants' },
      { label: 'Pre-Seed & Seed Capital', to: '/funding/seed' },
    ],
    nextStep: { label: 'Explore Funding Center', to: '/funding' },
  },
  {
    id: 'growth',
    step: '07',
    title: 'Growth',
    summary: 'Scale operations, hire leadership, expand internationally, and track financial discipline.',
    description:
      'Transition from early traction to durable enterprise or consumer scale with governance, unit economics literacy, and Series A+ investor relationships.',
    tools: ['Investor Directory', 'Finance & Unit Economics Guides', 'Hiring Pipeline'],
    resources: [
      { label: 'Finance & Investment Guides', to: '/resources/finance' },
      { label: 'Venture Capital Firms', to: '/investors/venture-capital' },
    ],
    nextStep: { label: 'Discover Investors', to: '/investors' },
  },
];

export function InteractiveStartupJourney7Stage() {
  const [activeId, setActiveId] = useState('idea');
  const activeIdx = Math.max(0, SEVEN_STAGES.findIndex((s) => s.id === activeId));
  const activeStage = SEVEN_STAGES[activeIdx] || SEVEN_STAGES[0];
  const reduced = useReducedMotion();
  const easeOut = [0.22, 1, 0.36, 1];
  const progressPct = ((activeIdx + 1) / SEVEN_STAGES.length) * 100;

  const goPrev = () => {
    if (activeIdx > 0) setActiveId(SEVEN_STAGES[activeIdx - 1].id);
  };
  const goNext = () => {
    if (activeIdx < SEVEN_STAGES.length - 1) setActiveId(SEVEN_STAGES[activeIdx + 1].id);
  };

  return (
    <section className="sl-section sl-section-alt">
      <div className="sl-container">
        <div
          className="sl-section-header"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}
        >
          <div>
            <motion.span
              className="sl-eyebrow"
              initial={reduced ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              Interactive Startup Journey
            </motion.span>
            <motion.h2
              className="sl-section-title"
              style={{ marginTop: 12 }}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: easeOut }}
            >
              From first idea to global scale.
            </motion.h2>
            <motion.p
              className="sl-section-sub"
              initial={reduced ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.16, ease: easeOut }}
            >
              Select any stage along the founder lifecycle to see the exact tools, learning guides, and next actions inside Study Life.
            </motion.p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="sl-mono" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy)' }}>
              Stage {activeIdx + 1} of {SEVEN_STAGES.length}
            </span>
            <button
              type="button"
              className="sl-icon-btn"
              aria-label="Previous stage"
              disabled={activeIdx === 0}
              onClick={goPrev}
              style={{ opacity: activeIdx === 0 ? 0.45 : 1, cursor: activeIdx === 0 ? 'not-allowed' : 'pointer', transition: 'transform 180ms ease, opacity 180ms ease' }}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="sl-icon-btn"
              aria-label="Next stage"
              disabled={activeIdx === SEVEN_STAGES.length - 1}
              onClick={goNext}
              style={{ opacity: activeIdx === SEVEN_STAGES.length - 1 ? 0.45 : 1, cursor: activeIdx === SEVEN_STAGES.length - 1 ? 'not-allowed' : 'pointer', transition: 'transform 180ms ease, opacity 180ms ease' }}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Animated Stage Progress Indicator */}
        <div
          aria-hidden="true"
          style={{
            height: 3,
            borderRadius: 999,
            background: '#E2E8F0',
            overflow: 'hidden',
            marginBottom: 14,
          }}
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reduced ? 0 : 0.32, ease: easeOut }}
            style={{
              height: '100%',
              background: '#4F46E5',
              borderRadius: 999,
            }}
          />
        </div>

        {/* Interactive Stage Stepper */}
        <div
          role="tablist"
          aria-label="Startup lifecycle stages"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: 10,
            marginBottom: 24,
          }}
        >
          {SEVEN_STAGES.map((stage, idx) => {
            const selected = stage.id === activeId;
            return (
              <motion.button
                key={stage.id}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => setActiveId(stage.id)}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.075, 0.52), ease: easeOut }}
                whileHover={reduced ? undefined : { y: -2, transition: { duration: 0.17, ease: easeOut } }}
                style={{
                  position: 'relative',
                  textAlign: 'left',
                  padding: '14px 14px',
                  borderRadius: 14,
                  border: selected ? '1.5px solid #4F46E5' : '1px solid #E2E8F0',
                  background: selected ? '#EEF2FF' : '#FFFFFF',
                  boxShadow: selected ? '0 8px 20px rgba(79, 70, 229, 0.12)' : '0 1px 2px rgba(15, 23, 42, 0.04)',
                  cursor: 'pointer',
                  transition: 'border-color 200ms ease, background-color 250ms ease, box-shadow 250ms ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: selected ? '#4F46E5' : '#475569', letterSpacing: '0.06em' }}>
                    STAGE {stage.step}
                  </span>
                  {selected && (
                    <motion.span
                      layoutId={reduced ? undefined : 'journey-active-dot'}
                      style={{ width: 7, height: 7, borderRadius: 999, background: '#4F46E5' }}
                    />
                  )}
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                  {stage.title}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Stage Detail Panel */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, delay: 0.22, ease: easeOut }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: easeOut }}
              className="sl-card"
              style={{ padding: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28 }}
            >
              <div>
                <motion.span
                  className="sl-badge sl-badge-blue"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25, ease: easeOut }}
                >
                  Stage {activeStage.step} · {activeStage.title}
                </motion.span>
                <motion.h3
                  style={{ fontSize: 26, marginTop: 12 }}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.04, ease: easeOut }}
                >
                  {activeStage.summary}
                </motion.h3>
                <motion.p
                  style={{ fontSize: 15, marginTop: 10, lineHeight: 1.65 }}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.08, ease: easeOut }}
                >
                  {activeStage.description}
                </motion.p>
                <motion.div
                  style={{ marginTop: 20 }}
                  initial={reduced ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.26, delay: 0.12, ease: easeOut }}
                >
                  <Link
                    to={activeStage.nextStep.to}
                    className="sl-btn sl-btn-primary sl-btn-sm"
                    style={{ transition: 'transform 190ms ease, background-color 190ms ease' }}
                  >
                    {activeStage.nextStep.label} <ArrowRight size={15} />
                  </Link>
                </motion.div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ padding: 18, borderRadius: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginBottom: 10 }}>
                    Recommended Tools
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {activeStage.tools.map((tool, tIdx) => (
                      <motion.div
                        key={tool}
                        initial={reduced ? false : { opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.24, delay: 0.06 + tIdx * 0.07, ease: easeOut }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 14,
                          fontWeight: 600,
                          color: 'var(--navy)',
                          padding: '4px 6px',
                          borderRadius: 8,
                          transition: 'background-color 160ms ease',
                        }}
                      >
                        <motion.span
                          initial={reduced ? false : { scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.22, delay: 0.08 + tIdx * 0.07, ease: easeOut }}
                          style={{ display: 'inline-flex' }}
                        >
                          <CheckCircle2 size={15} color="#16A34A" />
                        </motion.span>
                        <span>{tool}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 18, borderRadius: 14, background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginBottom: 10 }}>
                    Educational Resources
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {activeStage.resources.map((res, rIdx) => (
                      <motion.div
                        key={res.to}
                        initial={reduced ? false : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24, delay: 0.1 + rIdx * 0.075, ease: easeOut }}
                        whileHover={reduced ? undefined : { x: 3, transition: { duration: 0.16, ease: easeOut } }}
                      >
                        <Link
                          to={res.to}
                          style={{ display: 'inline-flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, color: 'var(--blue)' }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <BookOpen size={14} /> {res.label}
                          </span>
                          <ArrowRight size={14} />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

const NETWORK_NODES = [
  {
    id: 'founders',
    label: 'Founders',
    countLabel: `${founders.length} Verified Profiles`,
    x: 16,
    y: 24,
    to: '/founders',
    icon: Users,
    desc: 'Operators building category leaders across fintech, SaaS, AI, consumer, and deep tech.',
    linksTo: ['startups', 'investors', 'talent'],
  },
  {
    id: 'startups',
    label: 'Startups',
    countLabel: `${startups.length} Featured Companies`,
    x: 50,
    y: 18,
    to: '/startups',
    icon: Rocket,
    desc: 'Early-stage, bootstrapped, and growth-stage ventures mapped by product, city, and sector.',
    linksTo: ['founders', 'investors', 'opportunities', 'talent'],
  },
  {
    id: 'investors',
    label: 'Investors & Capital',
    countLabel: `${investors.length} Firms · ${fundingPrograms.length} Grants`,
    x: 84,
    y: 26,
    to: '/investors',
    icon: WalletCards,
    desc: 'Angel syndicates, venture funds, and non-dilutive government grants backing innovation.',
    linksTo: ['startups', 'founders', 'opportunities'],
  },
  {
    id: 'talent',
    label: 'Talent & Mentors',
    countLabel: 'Builders · Engineers · Advisors',
    x: 24,
    y: 78,
    to: '/opportunities/co-founders',
    icon: Lightbulb,
    desc: 'Software developers, product designers, co-founders, and experienced domain mentors.',
    linksTo: ['founders', 'startups', 'opportunities'],
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    countLabel: `${opportunities.length} Active Programs`,
    x: 76,
    y: 78,
    to: '/opportunities',
    icon: BriefcaseBusiness,
    desc: 'Startup jobs, internships, incubators, accelerators, and national grant tracks.',
    linksTo: ['startups', 'investors', 'talent'],
  },
];

function AnimatedCount({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, reduced]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function EcosystemNetworkDiagram() {
  const [selectedNodeId, setSelectedNodeId] = useState('startups');
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const focusNodeId = hoveredNodeId || selectedNodeId;
  const activeNode = NETWORK_NODES.find((n) => n.id === selectedNodeId) || NETWORK_NODES[1];
  const reduced = useReducedMotion();
  const easeOut = [0.22, 1, 0.36, 1];

  const edges = [
    ['founders', 'startups'],
    ['startups', 'investors'],
    ['founders', 'investors'],
    ['founders', 'talent'],
    ['talent', 'startups'],
    ['startups', 'opportunities'],
    ['investors', 'opportunities'],
    ['talent', 'opportunities'],
  ];

  return (
    <motion.div
      className="sl-card"
      style={{ padding: 24, background: 'var(--bg-primary)' }}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: easeOut }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <motion.span
            className="sl-eyebrow"
            initial={reduced ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: easeOut }}
          >
            Connected Network
          </motion.span>
          <motion.h3
            style={{ fontSize: 22, marginTop: 8 }}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.06, ease: easeOut }}
          >
            How Study Life connects the ecosystem
          </motion.h3>
        </div>
        <Link to={activeNode.to} className="sl-btn sl-btn-secondary sl-btn-sm">
          Open {activeNode.label} <ArrowRight size={14} />
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, alignItems: 'center' }}>
        {/* Interactive SVG + Node Canvas */}
        <div
          style={{
            position: 'relative',
            height: 290,
            borderRadius: 14,
            background: 'radial-gradient(circle at 50% 45%, rgba(79,70,229,0.09), #F8FAFC 72%)',
            border: '1px solid var(--border)',
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            aria-hidden="true"
          >
            {/* Subtle glow around central Startups node (50, 18) */}
            {!reduced && (
              <motion.circle
                cx={50}
                cy={18}
                r={10}
                fill="rgba(79,70,229,0.14)"
                animate={{ r: [9, 13, 9], opacity: [0.35, 0.72, 0.35] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            {edges.map(([aId, bId], eIdx) => {
              const a = NETWORK_NODES.find((n) => n.id === aId);
              const b = NETWORK_NODES.find((n) => n.id === bId);
              const isHighlighted = aId === focusNodeId || bId === focusNodeId;
              const pathD = `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
              return (
                <g key={`${aId}-${bId}`}>
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke={isHighlighted ? '#4F46E5' : '#CBD5E1'}
                    strokeWidth={isHighlighted ? '0.95' : '0.45'}
                    strokeDasharray={isHighlighted ? '2.2 1.4' : undefined}
                    initial={reduced ? false : { pathLength: 0, opacity: 0.25 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.95, delay: 0.1 + eIdx * 0.05, ease: easeOut }}
                  />
                  {isHighlighted && !reduced && (
                    <circle r="1.2" fill="#4F46E5">
                      <animateMotion
                        dur={`${2.1 + (eIdx % 3) * 0.55}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {NETWORK_NODES.map((node) => {
            const Icon = node.icon;
            const isSelected = node.id === selectedNodeId;
            const isHovered = node.id === hoveredNodeId;
            const isCentral = node.id === 'startups';
            return (
              <div
                key={node.id}
                style={{
                  position: 'absolute',
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: isHovered ? 20 : isSelected ? 10 : 5,
                }}
              >
                {isHovered && (
                  <div
                    role="tooltip"
                    style={{
                      position: 'absolute',
                      bottom: 'calc(100% + 8px)',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      padding: '4px 9px',
                      borderRadius: 8,
                      background: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: 11,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      boxShadow: '0 6px 16px rgba(15,23,42,0.18)',
                      pointerEvents: 'none',
                    }}
                  >
                    {node.countLabel}
                  </div>
                )}
                <motion.button
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  whileHover={reduced ? undefined : { scale: 1.05, transition: { duration: 0.16, ease: easeOut } }}
                  style={{
                    padding: isCentral ? '9px 14px' : '8px 12px',
                    borderRadius: 999,
                    border: isSelected || isHovered ? '1.5px solid #4F46E5' : '1px solid #E2E8F0',
                    background: isSelected ? '#4F46E5' : '#FFFFFF',
                    color: isSelected ? '#FFFFFF' : '#0F172A',
                    fontSize: 12.5,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: isSelected
                      ? '0 8px 20px rgba(79,70,229,0.28)'
                      : isHovered
                        ? '0 6px 16px rgba(79,70,229,0.16)'
                        : '0 4px 12px rgba(15,23,42,0.06)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'border-color 180ms ease, background-color 220ms ease, color 180ms ease, box-shadow 180ms ease',
                  }}
                >
                  <Icon size={14} />
                  <span>{node.label}</span>
                </motion.button>
              </div>
            );
          })}
        </div>

        {/* Active Node Inspector */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeNode.id}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: easeOut }}
            style={{ padding: 20, borderRadius: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
          >
            <span className="sl-badge sl-badge-indigo">{activeNode.countLabel}</span>
            <motion.h4
              style={{ fontSize: 21, marginTop: 10 }}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              {activeNode.label}
            </motion.h4>
            <motion.p
              style={{ fontSize: 14.5, marginTop: 8, lineHeight: 1.6 }}
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.04 }}
            >
              {activeNode.desc}
            </motion.p>
            <div style={{ marginTop: 14, fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
              Connected directly to:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {activeNode.linksTo.map((targetId, cIdx) => {
                const target = NETWORK_NODES.find((n) => n.id === targetId);
                if (!target) return null;
                return (
                  <motion.button
                    key={target.id}
                    type="button"
                    onClick={() => setSelectedNodeId(target.id)}
                    className="sl-badge"
                    initial={reduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: 0.06 + cIdx * 0.05 }}
                    whileHover={reduced ? undefined : { y: -1 }}
                    style={{ cursor: 'pointer', border: '1px solid var(--border)', background: '#fff', transition: 'border-color 160ms ease' }}
                  >
                    {target.label}
                  </motion.button>
                );
              })}
            </div>
            <div style={{ marginTop: 18 }}>
              <Link to={activeNode.to} className="sl-btn sl-btn-primary sl-btn-sm">
                Explore {activeNode.label} <ArrowRight size={14} />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function EcosystemDataCharts() {
  const reduced = useReducedMotion();
  const easeOut = [0.22, 1, 0.36, 1];

  const sectorCounts = useMemo(() => {
    const map = {};
    startups.forEach((s) => {
      const label = s.industry || s.sector || 'Sector information unavailable';
      map[label] = (map[label] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, []);

  const maxSector = sectorCounts[0]?.[1] || 1;

  const fundingTypeCounts = useMemo(() => {
    const map = {};
    fundingPrograms.forEach((f) => {
      const label = f.type || 'Funding Track';
      map[label] = (map[label] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, []);

  const maxFunding = fundingTypeCounts[0]?.[1] || 1;

  return (
    <div className="sl-grid-2">
      <motion.div
        className="sl-card"
        style={{ padding: 24 }}
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: easeOut }}
        whileHover={reduced ? undefined : { y: -2, transition: { duration: 0.18, ease: easeOut } }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <span className="sl-badge sl-badge-blue">Verified Directory Data</span>
            <h3 style={{ fontSize: 19, marginTop: 8 }}>
              Startups by Sector (<AnimatedCount value={startups.length} /> Listed)
            </h3>
          </div>
          <Compass size={18} color="var(--blue)" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sectorCounts.map(([sector, count], idx) => {
            const pct = Math.round((count / maxSector) * 100);
            return (
              <motion.div
                key={sector}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06, ease: easeOut }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 600, color: 'var(--navy)', marginBottom: 5 }}>
                  <span>{sector}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    <AnimatedCount value={count} /> {count === 1 ? 'startup' : 'startups'}
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-muted)', overflow: 'hidden' }}>
                  <motion.div
                    initial={reduced ? { width: `${pct}%` } : { width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.95, delay: 0.1 + idx * 0.06, ease: easeOut }}
                    style={{ height: '100%', borderRadius: 999, background: '#4F46E5' }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        className="sl-card"
        style={{ padding: 24 }}
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay: 0.08, ease: easeOut }}
        whileHover={reduced ? undefined : { y: -2, transition: { duration: 0.18, ease: easeOut } }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <span className="sl-badge sl-badge-saffron">Capital & Grants</span>
            <h3 style={{ fontSize: 19, marginTop: 8 }}>
              Funding Programs by Track (<AnimatedCount value={fundingPrograms.length} /> Verified)
            </h3>
          </div>
          <TrendingUp size={18} color="#B45309" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {fundingTypeCounts.map(([type, count], idx) => {
            const pct = Math.round((count / maxFunding) * 100);
            return (
              <motion.div
                key={type}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06, ease: easeOut }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 600, color: 'var(--navy)', marginBottom: 5 }}>
                  <span>{type}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    <AnimatedCount value={count} /> {count === 1 ? 'program' : 'programs'}
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-muted)', overflow: 'hidden' }}>
                  <motion.div
                    initial={reduced ? { width: `${pct}%` } : { width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.95, delay: 0.1 + idx * 0.06, ease: easeOut }}
                    style={{ height: '100%', borderRadius: 999, background: '#0F172A' }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
