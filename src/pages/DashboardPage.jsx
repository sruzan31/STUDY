import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Bookmark, BriefcaseBusiness,
  CheckCircle2, Compass, Layers, LayoutDashboard,
  MessageSquare, Rocket, ShieldCheck, Sparkles, WalletCards,
} from 'lucide-react';
import { BrandLogo } from '../components/Layout.jsx';
import IndiaHeroMap from '../components/IndiaHeroMap.jsx';
import { useAuth } from '../auth-context.jsx';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { knowledgeItems } from '../data/knowledgeCenter.js';
import {
  getApplications,
  getAuditLogs,
  getBusinessCanvas,
  getInvestorPipeline,
  getMessages,
  getNotifications,
  getReadingProgress,
  getSavedItems,
  getStartupWizard,
  getSwotAnalysis,
  markAllNotificationsRead,
  recordAuditLog,
  saveBusinessCanvas,
  saveStartupWizard,
  saveSwotAnalysis,
  sendEcosystemMessage,
  toggleSavedItem,
  updateApplicationStatus,
  upsertPipelineDeal,
} from '../lib/ecosystemStore.js';

const roleLabels = {
  founder: { title: 'Founder Workspace', subtitle: 'Manage your startup profile, creation wizard, business plan, fundraising, and applications.' },
  investor: { title: 'Investor Workspace', subtitle: 'Manage your deal pipeline, thesis notes, saved startups, and introduction requests.' },
  student: { title: 'Student Workspace', subtitle: 'Track case study reading progress, internships, and startup discoveries.' },
  developer: { title: 'Developer Workspace', subtitle: 'Explore startup engineering roles, co-founder opportunities, and tech histories.' },
  mentor: { title: 'Mentor Workspace', subtitle: 'Manage mentorship visibility, advisory requests, and founder conversations.' },
  recruiter: { title: 'Recruiter Workspace', subtitle: 'Track job postings, candidate applications, and hiring pipelines.' },
  incubator: { title: 'Organization & Incubator Workspace', subtitle: 'Manage cohort programs, startup applications, and ecosystem listings.' },
  service_provider: { title: 'Service Provider Workspace', subtitle: 'Respond to startup quote enquiries and manage your listing.' },
  company_rep: { title: 'Company Workspace', subtitle: 'Manage corporate innovation profiles, partnerships, and opportunities.' },
  admin: { title: 'Administrator Workspace', subtitle: 'Review pending submissions, manage verification statuses, and inspect audit logs.' },
};

const pipelineStages = ['scouting', 'reviewing', 'intro_requested', 'diligence', 'passed', 'invested'];

const canvasFields = [
  { key: 'valuePropositions', label: 'Value Propositions', hint: 'What core problem do you solve and why do customers choose you?' },
  { key: 'customerSegments', label: 'Customer Segments', hint: 'Who are your target buyers and early adopters?' },
  { key: 'channels', label: 'Channels', hint: 'How do you reach, acquire, and deliver value to customers?' },
  { key: 'customerRelationships', label: 'Customer Relationships', hint: 'Self-serve, high-touch sales, community, or dedicated support?' },
  { key: 'revenueStreams', label: 'Revenue Streams', hint: 'How do you price and capture revenue (SaaS, transaction fee, licensing)?' },
  { key: 'keyActivities', label: 'Key Activities', hint: 'Core product engineering, sales, compliance, or marketplace ops.' },
  { key: 'keyResources', label: 'Key Resources', hint: 'Engineering talent, proprietary data, IP, or capital.' },
  { key: 'keyPartners', label: 'Key Partners', hint: 'Distribution partners, cloud providers, banks, or incubators.' },
  { key: 'costStructure', label: 'Cost Structure', hint: 'Fixed and variable costs (team, infrastructure, CAC).' },
];

export default function DashboardPage({ initialRole }) {
  const { user } = useAuth();
  const storedRole = typeof window !== 'undefined' ? localStorage.getItem('studlyf_preview_role') : null;
  const storedName = typeof window !== 'undefined' ? localStorage.getItem('studlyf_preview_name') : null;

  const [role, setRole] = useState(initialRole || storedRole || 'founder');
  const [tab, setTab] = useState('overview');

  const [savedStartupsIds, setSavedStartupsIds] = useState(() => getSavedItems('startup'));
  const [savedInvestorIds] = useState(() => getSavedItems('investor'));
  const [applications, setApplications] = useState(() => getApplications());
  const [pipeline, setPipeline] = useState(() => getInvestorPipeline());
  const [wizard, setWizard] = useState(() => getStartupWizard());
  const [canvas, setCanvas] = useState(() => getBusinessCanvas());
  const [swot, setSwot] = useState(() => getSwotAnalysis());
  const [notifications, setNotifications] = useState(() => getNotifications());
  const [messages, setMessages] = useState(() => getMessages());
  const [auditLogs, setAuditLogs] = useState(() => getAuditLogs());

  const [saveFeedback, setSaveFeedback] = useState('');
  const [newMsgRecipient, setNewMsgRecipient] = useState('');
  const [newMsgSubject, setNewMsgSubject] = useState('');
  const [newMsgBody, setNewMsgBody] = useState('');

  const [submissions, setSubmissions] = useState([
    { id: 'sub-1', name: 'Zerodha', status: 'Verified', updated: 'Dec 2026', note: 'Official website & founders verified' },
    { id: 'sub-2', name: 'Agnikul Cosmos', status: 'Verified', updated: 'Dec 2026', note: 'IITM Incubation & launch records verified' },
    { id: 'sub-3', name: 'Community SaaS Submission', status: 'Pending Review', updated: 'Today', note: 'Awaiting admin verification check' },
  ]);

  const aiConfigured = Boolean(import.meta.env.VITE_AI_API_KEY);
  const displayName = user?.user_metadata?.full_name || storedName || 'Builder';
  const roleMeta = roleLabels[role] || roleLabels.founder;
  const savedStartups = useMemo(() => startups.filter((s) => savedStartupsIds.includes(s.id)), [savedStartupsIds]);
  const savedInvestors = useMemo(() => investors.filter((i) => savedInvestorIds.includes(i.id)), [savedInvestorIds]);
  const completedReadings = getReadingProgress();
  const unreadNotifs = notifications.filter((n) => !n.is_read).length;

  const wizardCompletion = useMemo(() => {
    const fields = [wizard.startupName, wizard.problem, wizard.solution, wizard.customers, wizard.industry, wizard.country, wizard.stage, wizard.goals];
    const filled = fields.filter((v) => String(v || '').trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  }, [wizard]);

  const showFlash = (msg) => {
    setSaveFeedback(msg);
    setTimeout(() => setSaveFeedback(''), 3200);
  };

  const handleSaveWizard = async (e) => {
    e.preventDefault();
    const saved = await saveStartupWizard(wizard, user?.id || null);
    setWizard(saved);
    if (saved.startupName?.trim()) {
      setSubmissions((prev) => [
        { id: `sub-${Date.now()}`, name: saved.startupName.trim(), status: 'Pending Review', updated: 'Just now', note: 'Submitted via Startup Creation Wizard' },
        ...prev.filter((x) => x.name !== saved.startupName.trim()),
      ]);
    }
    await recordAuditLog({ action: 'saved_startup_wizard', targetType: 'startup', targetId: saved.startupName || 'draft', userId: user?.id || null });
    setAuditLogs(getAuditLogs());
    showFlash('Startup Creation Wizard saved and queued for review.');
  };

  const handleSaveCanvas = async (e) => {
    e.preventDefault();
    const saved = await saveBusinessCanvas(canvas, user?.id || null);
    setCanvas(saved);
    showFlash('Business Model Canvas saved to workspace.');
  };

  const handleSaveSwot = (e) => {
    e.preventDefault();
    const saved = saveSwotAnalysis(swot);
    setSwot(saved);
    showFlash('SWOT Analysis saved to workspace.');
  };

  const handleToggleSaveStartup = async (id) => {
    await toggleSavedItem('startup', id, user?.id || null);
    setSavedStartupsIds(getSavedItems('startup'));
  };

  const handlePipelineStageChange = async (startupId, startupName, stage) => {
    const next = await upsertPipelineDeal({ startupId, startupName, stage, userId: user?.id || null });
    setPipeline(next);
  };

  const handleAddToPipeline = async (startup) => {
    const next = await upsertPipelineDeal({
      startupId: startup.id,
      startupName: startup.name,
      stage: 'scouting',
      thesisFit: `${startup.industry} · ${startup.stage}`,
      userId: user?.id || null,
    });
    setPipeline(next);
    showFlash(`${startup.name} added to Investor Deal Pipeline.`);
  };

  const handleAdminDecision = async (subId, decision) => {
    setSubmissions((prev) => prev.map((s) => (s.id === subId ? { ...s, status: decision, updated: 'Just now' } : s)));
    await recordAuditLog({ action: `admin_${decision.toLowerCase()}`, targetType: 'submission', targetId: subId, userId: user?.id || null });
    setAuditLogs(getAuditLogs());
    showFlash(`Submission marked as ${decision}.`);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMsgRecipient.trim() || !newMsgBody.trim()) return;
    const next = sendEcosystemMessage({
      recipient: newMsgRecipient.trim(),
      subject: newMsgSubject.trim() || 'Direct Message',
      body: newMsgBody.trim(),
    });
    setMessages(next);
    setNewMsgRecipient('');
    setNewMsgSubject('');
    setNewMsgBody('');
    showFlash('Message sent.');
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'wizard', label: 'Startup Wizard', icon: Rocket },
    { id: 'planning', label: 'Business Planning', icon: Layers },
    { id: 'pipeline', label: 'Investor Pipeline', icon: WalletCards },
    { id: 'applications', label: `Applications (${applications.length})`, icon: BriefcaseBusiness },
    { id: 'saved', label: `Saved (${savedStartups.length + savedInvestors.length})`, icon: Bookmark },
    { id: 'messages', label: `Messages & Alerts${unreadNotifs ? ` (${unreadNotifs})` : ''}`, icon: MessageSquare },
    { id: 'ai', label: 'AI Assistant', icon: Sparkles },
    { id: 'admin', label: 'Verification & Admin', icon: ShieldCheck },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'minmax(240px, 260px) 1fr', background: 'var(--bg-secondary)' }}>
      {/* Sidebar */}
      <aside style={{ background: 'var(--bg-primary)', borderRight: '1px solid var(--border)', padding: '24px 18px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <BrandLogo />

        <div>
          <label htmlFor="workspace-role" style={{ display: 'block', fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginBottom: 6 }}>
            Active Role
          </label>
          <select
            id="workspace-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--border)', fontSize: 13.5, fontWeight: 600, color: 'var(--navy)', background: 'var(--bg-primary)' }}
          >
            {Object.entries(roleLabels).map(([key, val]) => (
              <option key={key} value={key}>{val.title.replace(' Workspace', '')}</option>
            ))}
          </select>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: active ? 'var(--soft-blue)' : 'transparent',
                  color: active ? 'var(--blue)' : 'var(--text-secondary)',
                  fontWeight: active ? 600 : 500,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/discover" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Compass size={14} /> Explore Ecosystem
          </Link>
          <Link to="/resources" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={14} /> Knowledge Center
          </Link>
          <Link to="/" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            ← Back to Public Site
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ padding: '28px 32px', maxWidth: 1200, width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          <div>
            <span className="sl-eyebrow">{roleMeta.title}</span>
            <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)' }}>Welcome back, {displayName}</h1>
            <p style={{ marginTop: 6, fontSize: 14.5 }}>{roleMeta.subtitle}</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => setTab('wizard')}>
              <Rocket size={14} /> Startup Wizard ({wizardCompletion}%)
            </button>
            <Link to="/funding" className="sl-btn sl-btn-primary sl-btn-sm">
              Explore Funding <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {saveFeedback && (
          <div className="sl-card" style={{ padding: '12px 16px', marginBottom: 20, borderColor: 'var(--success)', color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} /> {saveFeedback}
          </div>
        )}

        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
              <button type="button" className="sl-card" style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }} onClick={() => setTab('wizard')}>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Startup Profile</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)', marginTop: 6 }}>{wizardCompletion}%</div>
                <div style={{ fontSize: 12.5, color: 'var(--blue)', marginTop: 4 }}>{wizard.startupName || 'Complete Startup Wizard →'}</div>
              </button>
              <button type="button" className="sl-card" style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }} onClick={() => setTab('applications')}>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Tracked Applications</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)', marginTop: 6 }}>{applications.length}</div>
                <div style={{ fontSize: 12.5, color: 'var(--blue)', marginTop: 4 }}>Funding, jobs & intro requests →</div>
              </button>
              <button type="button" className="sl-card" style={{ padding: 20, textAlign: 'left', cursor: 'pointer' }} onClick={() => setTab('pipeline')}>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Deal Pipeline</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)', marginTop: 6 }}>{pipeline.length}</div>
                <div style={{ fontSize: 12.5, color: 'var(--blue)', marginTop: 4 }}>Active investor tracking →</div>
              </button>
              <Link to="/resources" className="sl-card" style={{ padding: 20, textAlign: 'left' }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Case Studies Completed</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)', marginTop: 6 }}>{completedReadings.length} / {knowledgeItems.length}</div>
                <div style={{ fontSize: 12.5, color: 'var(--blue)', marginTop: 4 }}>Open Knowledge Center →</div>
              </Link>
            </div>

            {/* Interactive Indian Startup Hubs (Always visible on authenticated Overview) */}
            <section aria-labelledby="hubs-heading" style={{ marginTop: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 16 }}>
                <div>
                  <span className="sl-eyebrow">GEOGRAPHIC ECOSYSTEM</span>
                  <h2 id="hubs-heading" style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', marginTop: 8 }}>
                    Explore India&apos;s Startup Hubs
                  </h2>
                  <p style={{ fontSize: 14.5, marginTop: 6 }}>
                    Click any city hub on the interactive map to discover startups, explore industry strengths and understand India&apos;s growing startup ecosystem.
                  </p>
                </div>
                <button
                  type="button"
                  className="sl-btn sl-btn-secondary sl-btn-sm"
                  onClick={() => document.getElementById('india-city-chips')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                >
                  Browse by City <ArrowRight size={14} />
                </button>
              </div>
              <IndiaHeroMap />
            </section>

            <div className="sl-grid-2">
              <div className="sl-card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: 18, marginBottom: 12 }}>Recommended Next Steps</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ justifyContent: 'space-between' }} onClick={() => setTab('wizard')}>
                    <span>1. Complete your Startup Creation Wizard</span>
                    <ArrowRight size={14} />
                  </button>
                  <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ justifyContent: 'space-between' }} onClick={() => setTab('planning')}>
                    <span>2. Map your Business Model Canvas & SWOT</span>
                    <ArrowRight size={14} />
                  </button>
                  <Link to="/funding" className="sl-btn sl-btn-secondary sl-btn-sm" style={{ justifyContent: 'space-between' }}>
                    <span>3. Check Funding & Grant Eligibility</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="sl-card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: 18, marginBottom: 12 }}>Recent Notifications</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {notifications.slice(0, 3).map((n) => (
                    <div key={n.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-secondary)', fontSize: 13 }}>
                      <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{n.title}</div>
                      <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{n.body}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'wizard' && (
          <div className="sl-card" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 20 }}>Startup Creation Wizard</h2>
            <p style={{ fontSize: 14, marginTop: 6, marginBottom: 20 }}>
              Define your venture clearly. Saved profiles can be updated anytime and queued for directory verification.
            </p>
            <form onSubmit={handleSaveWizard} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="sl-field">
                <label htmlFor="wz-name">What is your startup name?</label>
                <input id="wz-name" required value={wizard.startupName} onChange={(e) => setWizard({ ...wizard, startupName: e.target.value })} placeholder="e.g., NovaGrid AI" />
              </div>
              <div className="sl-field">
                <label htmlFor="wz-ind">Which industry are you operating in?</label>
                <select id="wz-ind" value={wizard.industry} onChange={(e) => setWizard({ ...wizard, industry: e.target.value })}>
                  {['Artificial Intelligence', 'SaaS', 'FinTech', 'HealthTech', 'EdTech', 'CleanTech', 'DeepTech', 'E-commerce', 'AgriTech', 'Mobility', 'Cybersecurity'].map((ind) => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>
              <div className="sl-field">
                <label htmlFor="wz-country">Which country are you operating in?</label>
                <input id="wz-country" value={wizard.country} onChange={(e) => setWizard({ ...wizard, country: e.target.value })} placeholder="India / Global" />
              </div>
              <div className="sl-field">
                <label htmlFor="wz-stage">What is your current stage?</label>
                <select id="wz-stage" value={wizard.stage} onChange={(e) => setWizard({ ...wizard, stage: e.target.value })}>
                  {['Idea / Validation', 'MVP Built', 'Early Revenue', 'Seed Stage', 'Series A+ / Growth'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div className="sl-field">
                <label htmlFor="wz-rev">Are you already generating revenue?</label>
                <select id="wz-rev" value={wizard.generatingRevenue} onChange={(e) => setWizard({ ...wizard, generatingRevenue: e.target.value })}>
                  <option value="Pre-revenue">Pre-revenue</option>
                  <option value="Early revenue">Yes — Early revenue</option>
                  <option value="Recurring revenue">Yes — Recurring / Scaling revenue</option>
                </select>
              </div>
              <div className="sl-field">
                <label htmlFor="wz-fund">Are you bootstrapped or seeking funding?</label>
                <select id="wz-fund" value={wizard.fundingPath} onChange={(e) => setWizard({ ...wizard, fundingPath: e.target.value })}>
                  <option value="Bootstrapped">Bootstrapped</option>
                  <option value="Seeking Pre-Seed / Grants">Seeking Pre-Seed / Grants</option>
                  <option value="Seeking Seed / VC">Seeking Seed / VC</option>
                </select>
              </div>
              <div className="sl-field">
                <label htmlFor="wz-cof">Do you have co-founders?</label>
                <select id="wz-cof" value={wizard.hasCoFounders} onChange={(e) => setWizard({ ...wizard, hasCoFounders: e.target.value })}>
                  <option value="Solo founder (looking for co-founder)">Solo founder (looking for co-founder)</option>
                  <option value="Solo founder">Solo founder</option>
                  <option value="2+ Co-founders">Yes — 2+ Co-founders</option>
                </select>
              </div>
              <div className="sl-field">
                <label htmlFor="wz-cust">Who are your target customers?</label>
                <input id="wz-cust" value={wizard.customers} onChange={(e) => setWizard({ ...wizard, customers: e.target.value })} placeholder="e.g., Mid-market logistics teams in India" />
              </div>
              <div className="sl-field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="wz-prob">What problem are you solving?</label>
                <textarea id="wz-prob" rows={2} value={wizard.problem} onChange={(e) => setWizard({ ...wizard, problem: e.target.value })} placeholder="Describe the acute pain point your customers face today." />
              </div>
              <div className="sl-field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="wz-sol">What is your solution?</label>
                <textarea id="wz-sol" rows={2} value={wizard.solution} onChange={(e) => setWizard({ ...wizard, solution: e.target.value })} placeholder="Explain your product and how it solves the problem." />
              </div>
              <div className="sl-field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="wz-goals">What are your current 90-day goals?</label>
                <input id="wz-goals" value={wizard.goals} onChange={(e) => setWizard({ ...wizard, goals: e.target.value })} placeholder="e.g., Interview 25 customers, ship MVP, apply to SISFS" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <button type="submit" className="sl-btn sl-btn-primary">Save Startup Profile</button>
              </div>
            </form>
          </div>
        )}

        {tab === 'planning' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 20 }}>Business Model Canvas</h2>
              <p style={{ fontSize: 14, marginTop: 4, marginBottom: 18 }}>
                Map the nine building blocks of your business model. Each field includes guidance on why it matters.
              </p>
              <form onSubmit={handleSaveCanvas} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                {canvasFields.map((f) => (
                  <div key={f.key} className="sl-field">
                    <label htmlFor={`bmc-${f.key}`}>{f.label}</label>
                    <textarea
                      id={`bmc-${f.key}`}
                      rows={3}
                      value={canvas[f.key] || ''}
                      onChange={(e) => setCanvas({ ...canvas, [f.key]: e.target.value })}
                      placeholder={f.hint}
                    />
                  </div>
                ))}
                <div style={{ gridColumn: '1 / -1' }}>
                  <button type="submit" className="sl-btn sl-btn-primary">Save Business Model Canvas</button>
                </div>
              </form>
            </div>

            <div className="sl-card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 20 }}>SWOT Analysis</h2>
              <p style={{ fontSize: 14, marginTop: 4, marginBottom: 18 }}>
                Evaluate internal Strengths & Weaknesses alongside external Opportunities & Threats.
              </p>
              <form onSubmit={handleSaveSwot} className="sl-grid-2">
                {[
                  { key: 'strengths', label: 'Strengths (Internal)', hint: 'Technical edge, domain expertise, distribution...' },
                  { key: 'weaknesses', label: 'Weaknesses (Internal)', hint: 'Resource gaps, missing skillsets, early brand...' },
                  { key: 'opportunities', label: 'Opportunities (External)', hint: 'Regulatory tailwinds, emerging market shift...' },
                  { key: 'threats', label: 'Threats (External)', hint: 'Incumbent response, compliance risk, pricing pressure...' },
                ].map((s) => (
                  <div key={s.key} className="sl-field">
                    <label htmlFor={`swot-${s.key}`}>{s.label}</label>
                    <textarea
                      id={`swot-${s.key}`}
                      rows={3}
                      value={swot[s.key] || ''}
                      onChange={(e) => setSwot({ ...swot, [s.key]: e.target.value })}
                      placeholder={s.hint}
                    />
                  </div>
                ))}
                <div style={{ gridColumn: '1 / -1' }}>
                  <button type="submit" className="sl-btn sl-btn-secondary">Save SWOT Analysis</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {tab === 'pipeline' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="sl-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20, marginBottom: 12 }}>Investor Deal Pipeline</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {pipeline.map((deal) => (
                  <div key={deal.startup_id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{deal.startup_name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{deal.thesis_fit || deal.private_notes}</div>
                    </div>
                    <select
                      aria-label={`Pipeline stage for ${deal.startup_name}`}
                      value={deal.stage}
                      onChange={(e) => handlePipelineStageChange(deal.startup_id, deal.startup_name, e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, fontWeight: 600 }}
                    >
                      {pipelineStages.map((st) => (
                        <option key={st} value={st}>{st.replace('_', ' ').toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="sl-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 17, marginBottom: 12 }}>Quick-Add Startups to Pipeline</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {startups.slice(0, 8).map((s) => (
                  <button key={s.id} type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => handleAddToPipeline(s)}>
                    + {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'applications' && (
          <div className="sl-card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 20, marginBottom: 14 }}>Applications & Request Tracker</h2>
            {applications.length === 0 ? (
              <p style={{ fontSize: 14 }}>No applications submitted yet. Apply to opportunities, funding checklists, or request investor introductions to track them here.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {applications.map((app) => (
                  <div key={app.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <span className="sl-tag" style={{ fontSize: 11, textTransform: 'uppercase', marginRight: 8 }}>{app.application_type.replace('_', ' ')}</span>
                      <strong style={{ color: 'var(--navy)' }}>{app.target_name}</strong>
                      {app.pitch_note && <p style={{ fontSize: 13, marginTop: 4 }}>{app.pitch_note}</p>}
                    </div>
                    <select
                      aria-label={`Status for ${app.target_name}`}
                      value={app.status}
                      onChange={(e) => setApplications(updateApplicationStatus(app.id, e.target.value))}
                      style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                    >
                      {['submitted', 'in_review', 'accepted', 'declined', 'withdrawn'].map((st) => (
                        <option key={st} value={st}>{st.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'saved' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="sl-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20, marginBottom: 14 }}>Saved Startups ({savedStartups.length})</h2>
              <div className="sl-grid-2">
                {savedStartups.map((s) => (
                  <div key={s.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <Link to={`/startups/${s.slug}`} style={{ fontWeight: 700, color: 'var(--navy)' }}>{s.name}</Link>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{s.industry} · {s.headquarters}</div>
                    </div>
                    <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => handleToggleSaveStartup(s.id)}>Remove</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="sl-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20, marginBottom: 14 }}>Saved Investors ({savedInvestors.length})</h2>
              {savedInvestors.length === 0 ? (
                <p style={{ fontSize: 14 }}>No investors saved yet. Browse the <Link to="/investors" style={{ color: 'var(--blue)', fontWeight: 600 }}>Investor Directory</Link>.</p>
              ) : (
                <div className="sl-grid-2">
                  {savedInvestors.map((inv) => (
                    <div key={inv.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
                      <Link to={`/investors/${inv.id}`} style={{ fontWeight: 700, color: 'var(--navy)' }}>{inv.name}</Link>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{inv.type} · {inv.stage}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'messages' && (
          <div className="sl-grid-2" style={{ alignItems: 'start' }}>
            <div className="sl-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 18 }}>Notifications</h2>
                <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => setNotifications(markAllNotificationsRead())}>
                  Mark all read
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {notifications.map((n) => (
                  <div key={n.id} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border)', background: n.is_read ? 'transparent' : 'var(--soft-blue)' }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--navy)' }}>{n.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{n.body}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sl-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, marginBottom: 12 }}>Direct Messages</h2>
              <form onSubmit={handleSendMessage} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                <input className="sl-input" required value={newMsgRecipient} onChange={(e) => setNewMsgRecipient(e.target.value)} placeholder="Recipient (founder, mentor, or investor)" style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid var(--border)' }} />
                <input className="sl-input" value={newMsgSubject} onChange={(e) => setNewMsgSubject(e.target.value)} placeholder="Subject" style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid var(--border)' }} />
                <textarea rows={3} required value={newMsgBody} onChange={(e) => setNewMsgBody(e.target.value)} placeholder="Write your message..." style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid var(--border)' }} />
                <button type="submit" className="sl-btn sl-btn-primary sl-btn-sm">Send Message</button>
              </form>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.map((m) => (
                  <div key={m.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-secondary)', fontSize: 13 }}>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{m.subject} · <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{m.recipient}</span></div>
                    <div style={{ marginTop: 4 }}>{m.body}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="sl-card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <h2 style={{ fontSize: 20 }}>AI Strategy & Validation Assistant</h2>
              <span className="sl-tag">{aiConfigured ? 'Provider Connected' : 'Configuration Required'}</span>
            </div>
            {!aiConfigured ? (
              <div style={{ marginTop: 14, padding: 16, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)', fontSize: 14 }}>
                <strong>AI Provider Not Configured:</strong> To enable live AI drafting for business plans, pitch deck outlines, and competitor research, configure a server-side AI proxy endpoint (without exposing provider keys in frontend code). Study Life never fabricates market statistics, funding data, or customer demand.
              </div>
            ) : (
              <p style={{ marginTop: 12 }}>AI provider is active for structured workspace drafting.</p>
            )}
            <h3 style={{ fontSize: 16, marginTop: 22, marginBottom: 10 }}>Structured Self-Critique Prompts (Available Anytime)</h3>
            <div className="sl-grid-2">
              {[
                { title: 'Idea Validation Check', prompt: 'List 3 assumptions in your problem statement that have not yet been tested with 10+ paying or target customers.' },
                { title: 'Pitch Deck Outline', prompt: '1. Problem · 2. Solution · 3. Why Now · 4. Market & Wedge · 5. Product · 6. Business Model · 7. Traction · 8. Team · 9. Ask.' },
              ].map((tpl) => (
                <div key={tpl.title} style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{tpl.title}</div>
                  <p style={{ fontSize: 13.5, marginTop: 6 }}>{tpl.prompt}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'admin' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="sl-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20, marginBottom: 14 }}>Verification & Submission Review</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {submissions.map((sub) => (
                  <div key={sub.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{sub.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{sub.note} · {sub.updated}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className="sl-tag" style={{ color: sub.status === 'Verified' ? 'var(--success)' : sub.status === 'Rejected' ? 'var(--error)' : 'var(--warning)' }}>
                        {sub.status}
                      </span>
                      <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => handleAdminDecision(sub.id, 'Verified')}>Approve</button>
                      <button type="button" className="sl-btn sl-btn-secondary sl-btn-sm" onClick={() => handleAdminDecision(sub.id, 'Rejected')}>Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sl-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, marginBottom: 12 }}>Audit Logs</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {auditLogs.slice(0, 10).map((log) => (
                  <div key={log.id} style={{ fontSize: 13, padding: '8px 12px', borderRadius: 8, background: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span><strong>{log.action}</strong> · {log.targetType} ({log.targetId})</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{new Date(log.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
