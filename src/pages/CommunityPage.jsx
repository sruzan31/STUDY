import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, ArrowUp, BriefcaseBusiness, Building2, CheckCircle2,
  Flag, MessageCircle, Plus, Rocket, Send, Users, X,
} from 'lucide-react';
import { PageShell } from '../components/Layout.jsx';
import { imageManifest } from '../data/imageManifest.js';
import { startups } from '../data/startups.js';
import { CompanyMark } from '../components/StartupCard.jsx';
import { useAuth } from '../auth-context.jsx';
import { sendEcosystemMessage, submitApplication } from '../lib/ecosystemStore.js';

const businessServices = [
  { id: 'srv-1', name: 'Company Registration & DPIIT Advisory', category: 'Legal & Incorporation', location: 'Pan-India', status: 'Informational Listing' },
  { id: 'srv-2', name: 'Startup Accounting, GST & Tax Compliance', category: 'Finance & Tax', location: 'Bengaluru / Mumbai / Delhi NCR', status: 'Informational Listing' },
  { id: 'srv-3', name: 'UI/UX Product Design & Engineering Studios', category: 'Product & Engineering', location: 'Remote / India / Global', status: 'Informational Listing' },
  { id: 'srv-4', name: 'Patent & Intellectual Property Counsel', category: 'IP & Legal', location: 'Chennai / Bengaluru', status: 'Informational Listing' },
  { id: 'srv-5', name: 'Cloud Architecture & Security Audits', category: 'Cloud & Cybersecurity', location: 'Remote / Global', status: 'Informational Listing' },
  { id: 'srv-6', name: 'Brand Strategy & Growth Marketing', category: 'Branding & Marketing', location: 'Mumbai / Bengaluru / Remote', status: 'Informational Listing' },
];

const talentProfiles = [
  { id: 'tl-1', name: 'Technical Co-Founder · Full-Stack & AI', skills: ['TypeScript', 'PostgreSQL', 'LLM Systems'], location: 'Bengaluru / Remote', availability: 'Full-time' },
  { id: 'tl-2', name: 'Product Designer · B2B SaaS & Design Systems', skills: ['Figma', 'User Research', 'Design Systems'], location: 'Mumbai / Remote', availability: 'Co-Founder / Lead' },
  { id: 'tl-3', name: 'GTM & Growth Lead · FinTech & Enterprise', skills: ['B2B Sales', 'Partnerships', 'Pricing'], location: 'Delhi NCR / Hybrid', availability: 'Advisory / Full-time' },
];

export default function CommunityPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'products';
  const [tab, setTab] = useState(['products', 'talent', 'services', 'discussions'].includes(initialTab) ? initialTab : 'products');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['products', 'talent', 'services', 'discussions'].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const [upvotes, setUpvotes] = useState({ zerodha: 42, razorpay: 38, postman: 35, 'agnikul-cosmos': 29 });
  const [customProducts, setCustomProducts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('studlyf_product_launches') || '[]');
    } catch {
      return [];
    }
  });
  const [launchOpen, setLaunchOpen] = useState(false);
  const [launchName, setLaunchName] = useState('');
  const [launchTagline, setLaunchTagline] = useState('');
  const [launchUrl, setLaunchUrl] = useState('');
  const [launchCategory, setLaunchCategory] = useState('SaaS');

  const [posts, setPosts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('studlyf_community_posts') || '[{"id":"p1","author":"Study Life Editorial","topic":"Founder Discussions","title":"What early customer-discovery question gave you the clearest signal?","body":"Share how you validated your first 10 paying users without overbuilding."}]');
    } catch {
      return [];
    }
  });
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [flaggedIds, setFlaggedIds] = useState([]);

  const [modalTarget, setModalTarget] = useState(null);
  const [enquiryNote, setEnquiryNote] = useState('');
  const [enquirySent, setEnquirySent] = useState(false);

  const addPost = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    const next = [{ id: `p-${Date.now()}`, author: user?.user_metadata?.full_name || 'Community Member', topic: 'Founder Discussions', title: newTitle.trim(), body: newBody.trim() }, ...posts];
    setPosts(next);
    localStorage.setItem('studlyf_community_posts', JSON.stringify(next));
    setNewTitle('');
    setNewBody('');
  };

  const handleLaunchSubmit = (e) => {
    e.preventDefault();
    if (!launchName.trim() || !launchUrl.trim()) return;
    const entry = {
      id: `launch-${Date.now()}`,
      name: launchName.trim(),
      tagline: launchTagline.trim() || 'Community-submitted product launch',
      url: launchUrl.trim(),
      category: launchCategory,
      status: 'Pending Review',
      votes: 1,
    };
    const next = [entry, ...customProducts];
    setCustomProducts(next);
    localStorage.setItem('studlyf_product_launches', JSON.stringify(next));
    setLaunchOpen(false);
    setLaunchName('');
    setLaunchTagline('');
    setLaunchUrl('');
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modalTarget || !enquiryNote.trim()) return;
    await submitApplication({
      type: modalTarget.kind,
      targetId: modalTarget.id,
      targetName: modalTarget.name,
      pitchNote: enquiryNote.trim(),
      userId: user?.id || null,
    });
    sendEcosystemMessage({
      recipient: modalTarget.name,
      subject: modalTarget.kind === 'service_enquiry' ? `Service Quote Request: ${modalTarget.name}` : `Connection Request: ${modalTarget.name}`,
      body: enquiryNote.trim(),
    });
    setEnquirySent(true);
    setTimeout(() => {
      setModalTarget(null);
      setEnquirySent(false);
      setEnquiryNote('');
    }, 1300);
  };

  return (
    <PageShell>
      <section className="sl-page-hero">
        <div className="sl-container">
          <div className="sl-hero-grid">
            <div>
              <span className="sl-eyebrow">Community, Products & Services</span>
              <h1>Build connections that move ideas forward.</h1>
              <p style={{ marginTop: 14, fontSize: 17 }}>
                Connect with founders, developers, designers, mentors, and investors through product launches, technical discussions, events, and business services.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
                <Link to="/discover/products" className="sl-btn sl-btn-secondary sl-btn-sm">Product Launches</Link>
                <Link to="/opportunities/co-founders" className="sl-btn sl-btn-secondary sl-btn-sm">Co-Founders</Link>
                <Link to="/discover/events" className="sl-btn sl-btn-secondary sl-btn-sm">Events</Link>
              </div>
            </div>
            <div className="sl-card" style={{ padding: 12 }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <img src={imageManifest.heroes.community.src} alt={imageManifest.heroes.community.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sl-section">
        <div className="sl-container">
          <div className="sl-filters" style={{ marginBottom: 28, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className={`sl-filter-pill ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
                <Rocket size={14} style={{ display: 'inline', marginRight: 6 }} /> Product Launches
              </button>
              <button type="button" className={`sl-filter-pill ${tab === 'talent' ? 'active' : ''}`} onClick={() => setTab('talent')}>
                <Users size={14} style={{ display: 'inline', marginRight: 6 }} /> Co-Founders & Talent
              </button>
              <button type="button" className={`sl-filter-pill ${tab === 'services' ? 'active' : ''}`} onClick={() => setTab('services')}>
                <BriefcaseBusiness size={14} style={{ display: 'inline', marginRight: 6 }} /> Business Services
              </button>
              <button type="button" className={`sl-filter-pill ${tab === 'discussions' ? 'active' : ''}`} onClick={() => setTab('discussions')}>
                <MessageCircle size={14} style={{ display: 'inline', marginRight: 6 }} /> Discussions
              </button>
            </div>
            {tab === 'products' && (
              <button type="button" className="sl-btn sl-btn-primary sl-btn-sm" onClick={() => setLaunchOpen(true)}>
                <Plus size={14} /> Submit Product Launch
              </button>
            )}
          </div>

          {tab === 'products' && (
            <div className="sl-grid-2">
              {customProducts.map((p) => (
                <article key={p.id} className="sl-card" style={{ padding: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <span className="sl-tag">{p.category}</span>
                      <span className="sl-tag" style={{ color: 'var(--warning)' }}>{p.status}</span>
                    </div>
                    <a href={p.url} target="_blank" rel="noreferrer" style={{ fontWeight: 700, fontSize: 17, color: 'var(--navy)' }}>{p.name}</a>
                    <p style={{ fontSize: 13.5, marginTop: 2 }}>{p.tagline}</p>
                  </div>
                  <button
                    type="button"
                    className="sl-btn sl-btn-secondary sl-btn-sm"
                    onClick={() => setUpvotes((u) => ({ ...u, [p.id]: (u[p.id] || p.votes) + 1 }))}
                  >
                    <ArrowUp size={14} /> {upvotes[p.id] || p.votes}
                  </button>
                </article>
              ))}
              {startups.slice(0, 6).map((s) => (
                <article key={s.id} className="sl-card" style={{ padding: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <CompanyMark startup={s} />
                    <div>
                      <Link to={`/startups/${s.slug}`} style={{ fontWeight: 700, fontSize: 17, color: 'var(--navy)' }}>{s.name}</Link>
                      <p style={{ fontSize: 13.5, marginTop: 2 }}>{s.products.slice(0, 2).join(' · ')}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="sl-btn sl-btn-secondary sl-btn-sm"
                    onClick={() => setUpvotes((u) => ({ ...u, [s.id]: (u[s.id] || 10) + 1 }))}
                  >
                    <ArrowUp size={14} /> {upvotes[s.id] || 12}
                  </button>
                </article>
              ))}
            </div>
          )}

          {tab === 'talent' && (
            <>
              <div className="sl-grid-3" style={{ marginBottom: 24 }}>
                {talentProfiles.map((tp) => (
                  <article key={tp.id} className="sl-card" style={{ padding: 22 }}>
                    <span className="sl-eyebrow" style={{ alignSelf: 'flex-start' }}>{tp.availability}</span>
                    <h3 style={{ fontSize: 17 }}>{tp.name}</h3>
                    <p style={{ fontSize: 13, marginTop: 6 }}>{tp.location}</p>
                    <div className="sl-tags" style={{ marginTop: 10 }}>
                      {tp.skills.map((sk) => <span key={sk} className="sl-tag">{sk}</span>)}
                    </div>
                    <button
                      type="button"
                      className="sl-btn sl-btn-primary sl-btn-sm"
                      style={{ marginTop: 14 }}
                      onClick={() => setModalTarget({ id: tp.id, name: tp.name, kind: 'connection', title: `Connect: ${tp.name}` })}
                    >
                      <Send size={13} /> Request Connection
                    </button>
                  </article>
                ))}
              </div>
              <div className="sl-grid-3">
                <div className="sl-card" style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 20 }}>Founders Directory</h3>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>Explore verified founders and co-founders linked to their ventures.</p>
                  <Link to="/founders" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ marginTop: 16 }}>Browse Founders <ArrowRight size={14} /></Link>
                </div>
                <div className="sl-card" style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 20 }}>Mentors & Experts</h3>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>Connect with product, finance, legal, and technology advisors.</p>
                  <Link to="/experts" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ marginTop: 16 }}>Browse Experts <ArrowRight size={14} /></Link>
                </div>
                <div className="sl-card" style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 20 }}>Jobs & Internships</h3>
                  <p className="sl-card-desc" style={{ marginTop: 8 }}>Find startup roles, internships, and founding team opportunities.</p>
                  <Link to="/opportunities" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ marginTop: 16 }}>View Opportunities <ArrowRight size={14} /></Link>
                </div>
              </div>
            </>
          )}

          {tab === 'services' && (
            <div className="sl-grid-2">
              {businessServices.map((srv) => (
                <article key={srv.id} className="sl-card" style={{ padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{srv.category}</span>
                    <span className="sl-tag" style={{ fontSize: 11 }}>{srv.status}</span>
                  </div>
                  <h3 style={{ fontSize: 19, marginTop: 10 }}>{srv.name}</h3>
                  <p className="sl-card-desc" style={{ marginTop: 6 }}><Building2 size={14} style={{ display: 'inline', marginRight: 5 }} /> {srv.location}</p>
                  <button
                    type="button"
                    className="sl-btn sl-btn-primary sl-btn-sm"
                    style={{ marginTop: 14, alignSelf: 'flex-start' }}
                    onClick={() => setModalTarget({ id: srv.id, name: srv.name, kind: 'service_enquiry', title: `Request Quote: ${srv.name}` })}
                  >
                    <Send size={13} /> Request Quote / Enquiry
                  </button>
                </article>
              ))}
            </div>
          )}

          {tab === 'discussions' && (
            <div className="sl-grid-2" style={{ alignItems: 'start' }}>
              <div className="sl-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 20, marginBottom: 14 }}>Start a Discussion</h3>
                <form onSubmit={addPost}>
                  <div className="sl-field">
                    <label htmlFor="c-title">Question or topic</label>
                    <input id="c-title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required placeholder="e.g. How to approach DPIIT recognition?" />
                  </div>
                  <div className="sl-field">
                    <label htmlFor="c-body">Details</label>
                    <input id="c-body" value={newBody} onChange={(e) => setNewBody(e.target.value)} required placeholder="Share context for fellow founders..." />
                  </div>
                  <button type="submit" className="sl-btn sl-btn-primary">Post Discussion</button>
                </form>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {posts.map((p) => {
                  const isFlagged = flaggedIds.includes(p.id);
                  return (
                    <article key={p.id} className="sl-card" style={{ padding: 22 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="sl-eyebrow" style={{ marginBottom: 0 }}>{p.topic}</span>
                        <button
                          type="button"
                          onClick={() => setFlaggedIds((prev) => (prev.includes(p.id) ? prev : [...prev, p.id]))}
                          style={{ border: 'none', background: 'none', fontSize: 12, color: isFlagged ? 'var(--error)' : 'var(--text-secondary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <Flag size={12} /> {isFlagged ? 'Reported' : 'Report'}
                        </button>
                      </div>
                      <h3 style={{ fontSize: 18, marginTop: 8 }}>{p.title}</h3>
                      <p className="sl-card-desc" style={{ marginTop: 6 }}>{p.body}</p>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 10 }}>Posted by {p.author}</div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {launchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit Product Launch"
          onClick={() => setLaunchOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(15,23,42,0.5)', display: 'grid', placeItems: 'center', padding: 16 }}
        >
          <div className="sl-card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(480px, 100%)', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Submit Product Launch</h3>
              <button type="button" className="sl-icon-btn" style={{ width: 30, height: 30 }} onClick={() => setLaunchOpen(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleLaunchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="sl-field">
                <label htmlFor="pl-name">Product Name</label>
                <input id="pl-name" required value={launchName} onChange={(e) => setLaunchName(e.target.value)} placeholder="e.g., MetricFlow" />
              </div>
              <div className="sl-field">
                <label htmlFor="pl-cat">Category</label>
                <select id="pl-cat" value={launchCategory} onChange={(e) => setLaunchCategory(e.target.value)}>
                  <option value="SaaS">SaaS</option>
                  <option value="AI Tool">AI Tool</option>
                  <option value="Developer Tool">Developer Tool</option>
                  <option value="Open Source">Open Source</option>
                  <option value="Mobile App">Mobile App</option>
                </select>
              </div>
              <div className="sl-field">
                <label htmlFor="pl-url">Website URL</label>
                <input id="pl-url" type="url" required value={launchUrl} onChange={(e) => setLaunchUrl(e.target.value)} placeholder="https://..." />
              </div>
              <div className="sl-field">
                <label htmlFor="pl-tag">One-line Tagline</label>
                <input id="pl-tag" value={launchTagline} onChange={(e) => setLaunchTagline(e.target.value)} placeholder="What problem does your product solve?" />
              </div>
              <button type="submit" className="sl-btn sl-btn-primary">Submit for Review</button>
            </form>
          </div>
        </div>
      )}

      {modalTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalTarget.title}
          onClick={() => setModalTarget(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(15,23,42,0.5)', display: 'grid', placeItems: 'center', padding: 16 }}
        >
          <div className="sl-card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(480px, 100%)', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>{modalTarget.title}</h3>
              <button type="button" className="sl-icon-btn" style={{ width: 30, height: 30 }} onClick={() => setModalTarget(null)}><X size={15} /></button>
            </div>
            {enquirySent ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--success)', fontWeight: 600 }}>
                <CheckCircle2 size={28} style={{ margin: '0 auto 8px' }} />
                Request sent and logged in your Dashboard!
              </div>
            ) : (
              <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="sl-field">
                  <label htmlFor="enq-note">Message / Scope</label>
                  <textarea id="enq-note" rows={4} required value={enquiryNote} onChange={(e) => setEnquiryNote(e.target.value)} placeholder="Share your project context, timeline, and what you are looking for." />
                </div>
                <button type="submit" className="sl-btn sl-btn-primary">Send Request</button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
