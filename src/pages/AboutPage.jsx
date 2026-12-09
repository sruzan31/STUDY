import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Compass, Layers, ShieldCheck, Users } from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { EcosystemNetworkDiagram } from '../components/StudyLifeMotion.jsx';
import { imageManifest } from '../data/imageManifest.js';

const pillars = [
  {
    icon: Compass,
    title: 'Verified Ecosystem Directory',
    copy: 'Every startup, founder, investor, and opportunity profile on STUDY LIFE is grounded in verifiable public records and official company sources.',
  },
  {
    icon: Users,
    title: 'Multi-Role Connections',
    copy: 'Founders, investors, students, and domain experts each get purpose-built discovery flows rather than a one-size-fits-all feed.',
  },
  {
    icon: ShieldCheck,
    title: 'Editorial Rigour',
    copy: 'We avoid inflated metrics, unverified claims, and placeholder profiles—prioritising clarity, accuracy, and real photography.',
  },
  {
    icon: Layers,
    title: 'Regional & Sector Depth',
    copy: 'From Bengaluru FinTech and Chennai SaaS to Mumbai quick commerce and Hyderabad DeepTech, STUDY LIFE maps India’s innovation hubs.',
  },
];

export default function AboutPage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 44, alignItems: 'center' }}>
            <motion.div initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <span className="sl-eyebrow">About STUDY LIFE</span>
              <h1>Connecting people, ideas and opportunities.</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>
                STUDY LIFE is a startup, business, innovation and investment ecosystem platform connecting founders, investors, experts, students, and builders.
              </p>
              <div style={{ marginTop: 26, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link className="sl-btn sl-btn-primary" to="/discover">
                  Explore Startups <ArrowRight size={16} />
                </Link>
                <Link className="sl-btn sl-btn-secondary" to="/signup">
                  Join the Platform
                </Link>
              </div>
            </motion.div>

            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '16 / 11', boxShadow: 'var(--shadow-sm)' }}>
              <img
                src={imageManifest.heroes.about.src}
                alt={imageManifest.heroes.about.alt}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div style={{ marginTop: 40 }}>
            <EcosystemNetworkDiagram />
          </div>
        </div>
      </section>

      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-section-head">
            <div>
              <span className="sl-eyebrow">Why STUDY LIFE Exists</span>
              <h2>Our Approach</h2>
              <p>
                Finding reliable information about Indian startups, active investors, and real opportunities shouldn’t require piecing together scattered links.
              </p>
            </div>
          </div>

          <div className="sl-grid-2">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="sl-card" style={{ padding: 28 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center', marginBottom: 16 }}>
                    <Icon size={20} />
                  </div>
                  <h3 className="sl-card-title">{item.title}</h3>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>{item.copy}</p>
                </article>
              );
            })}
          </div>

          <div style={{ marginTop: 40 }}>
            <EcosystemNetworkDiagram />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
