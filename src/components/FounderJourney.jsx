import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lightbulb, Rocket, Scale, Users, WalletCards } from 'lucide-react';
import { experts } from '../data/experts.js';
import { investors } from '../data/investors.js';

const journeySteps = [
  {
    id: 'idea',
    num: '01',
    label: '01 — IDEA',
    title: 'Turn your idea into something real.',
    description: 'Shape your startup idea, define the problem you’re solving and create the foundation for your journey.',
    icon: Lightbulb,
    blueprintTitle: 'Idea & Problem–Solution Blueprint',
    blueprintTag: 'STAGE 01 · VALIDATION',
    ctaLabel: 'Explore Startup Examples',
    ctaTo: '/discover',
    items: [
      { title: 'Problem Statement', detail: 'Identify high-friction user pain across Indian workflows.' },
      { title: 'Target Customer & Market', detail: 'Define initial early adopters and regional wedge.' },
      { title: 'MVP Scope', detail: 'Ship a focused product to gather real user feedback.' },
    ],
  },
  {
    id: 'legal',
    num: '02',
    label: '02 — LEGAL & SCHEMES',
    title: 'Registration, compliance & government schemes.',
    description: 'Understand business registration, compliance, government schemes and startup policies.',
    icon: Scale,
    blueprintTitle: 'Legal, DPIIT & Schemes Checklist',
    blueprintTag: 'STAGE 02 · FOUNDATION',
    ctaLabel: 'Explore Schemes & Grants',
    ctaTo: '/opportunities',
    items: [
      { title: 'Entity Incorporation', detail: 'Private Limited, LLP, or Partnership structure setup.' },
      { title: 'DPIIT Startup India Recognition', detail: 'Eligibility for tax exemptions and SISFS access.' },
      { title: 'IP & Compliance Basics', detail: 'Founders’ agreement, trademark filing, and GST.' },
    ],
  },
  {
    id: 'money',
    num: '03',
    label: '03 — MONEY',
    title: 'Funding pathways, investors & accelerators.',
    description: 'Discover funding opportunities, angel investors, venture capital, grants and startup accelerators.',
    icon: WalletCards,
    blueprintTitle: 'Funding Readiness & Investor Matches',
    blueprintTag: 'STAGE 03 · CAPITAL',
    ctaLabel: 'Browse Investors',
    ctaTo: '/investors',
    items: investors.slice(0, 3).map((inv) => ({
      title: `${inv.name} (${inv.stage})`,
      detail: inv.focus,
    })),
  },
  {
    id: 'experts',
    num: '04',
    label: '04 — EXPERTS',
    title: 'Mentors, operators & experienced founders.',
    description: 'Connect with mentors, industry experts, experienced founders and advisors.',
    icon: Users,
    blueprintTitle: 'Verified Mentors & Domain Advisors',
    blueprintTag: 'STAGE 04 · GUIDANCE',
    ctaLabel: 'Meet Ecosystem Experts',
    ctaTo: '/experts',
    items: experts.slice(0, 3).map((exp) => ({
      title: exp.name,
      detail: exp.role,
      avatar: exp.image,
    })),
  },
  {
    id: 'launch',
    num: '05',
    label: '05 — LAUNCH',
    title: 'Validate your market & launch with confidence.',
    description: 'Prepare your product, validate your market and take your startup to the next level.',
    icon: Rocket,
    blueprintTitle: 'Product Readiness & Go-To-Market',
    blueprintTag: 'STAGE 05 · LAUNCH',
    ctaLabel: 'Open Founder Workspace',
    ctaTo: '/dashboard',
    items: [
      { title: 'Early Customer Onboarding', detail: 'Measure activation, retention, and organic referrals.' },
      { title: 'Launch & Ecosystem Visibility', detail: 'Publish your verified profile on STUDY LIFE.' },
      { title: 'Hiring & Incubator Demo Days', detail: 'Recruit early builders and pitch accelerator cohorts.' },
    ],
  },
];

export default function FounderJourney() {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % journeySteps.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, paused]);

  const active = journeySteps[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section
      id="founder-journey"
      className="sl-section sl-section-alt"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="sl-container">
        <div className="sl-journey-grid">
          {/* Left Side: Heading + 5-Step Interactive Timeline */}
          <div>
            <span className="sl-eyebrow">Founder Journey</span>
            <h2 style={{ fontSize: 'clamp(34px, 4vw, 48px)', lineHeight: 1.08 }}>Don’t Build Alone.</h2>
            <p style={{ marginTop: 12, fontSize: 16.5, maxWidth: 500 }}>
              From your first idea to your next opportunity, find the resources, funding and people you need to move forward.
            </p>

            <div className="sl-journey-timeline" role="tablist" aria-label="Founder journey steps">
              {journeySteps.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`sl-journey-step ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setActiveIndex(idx);
                      setPaused(true);
                    }}
                  >
                    <div className="sl-journey-step-head">
                      <span className="sl-mono">{step.label}</span>
                      {isActive && (
                        <span className="sl-journey-progress" aria-hidden="true">
                          <motion.span
                            key={`prog-${activeIndex}-${paused}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: paused ? 1 : 1 }}
                            transition={{ duration: paused ? 0.2 : 4.5, ease: 'linear' }}
                          />
                        </span>
                      )}
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Side: Animated Startup Blueprint Panel */}
          <div className="sl-journey-panel-wrap">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                className="sl-journey-panel"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={shouldReduceMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
                  <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{active.blueprintTag}</span>
                  <div style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center' }}>
                    <ActiveIcon size={20} />
                  </div>
                </div>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 400, lineHeight: 1.15 }}>
                  {active.blueprintTitle}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
                  {active.items.map((item, i) => (
                    <motion.div
                      key={item.title}
                      className="sl-journey-blueprint-item"
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: 0.06 + i * 0.06 }}
                    >
                      {item.avatar ? (
                        <img src={item.avatar} alt={item.title} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', objectPosition: 'center 20%', flexShrink: 0 }} />
                      ) : (
                        <CheckCircle2 size={18} color="var(--blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14.5, color: 'var(--text-primary)' }}>{item.title}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{item.detail}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <span className="sl-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    Step {active.num} of 05
                  </span>
                  <Link className="sl-btn sl-btn-primary sl-btn-sm" to={active.ctaTo}>
                    {active.ctaLabel} <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
