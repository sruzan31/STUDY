import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDownToLine, ArrowRight, Bell, Building2, Check, ChevronRight, CircleAlert,
  FileText, Heart, LayoutDashboard, LogOut, MessageCircle, Plus, Search, Settings, ShieldCheck,
  Target, Trash2, Users, X
} from 'lucide-react';
import { useAuth } from './auth-context.jsx';
import { supabase, supabaseConfigured, supabaseSetupMessage } from './supabase.js';
import SourcedImage from './SourcedImage.jsx';
import { hasSourcedMediaRights } from './media-registry.js';

const publicCompanyFields = 'id,slug,name,scope,description,website,logo_url,logo_source_url,logo_license,logo_permission,logo_reviewed_at,products,industry,subsector,country,state,city,founded_year,stage,business_model,company_status,updated_at';
const pipelineStatuses = [
  ['new-discovery', 'New discovery'],
  ['saved', 'Saved'],
  ['introduction-requested', 'Introduction requested'],
  ['founder-responded', 'Founder responded'],
  ['initial-review', 'Initial review'],
  ['due-diligence', 'Due diligence'],
  ['decision-pending', 'Decision pending'],
  ['passed', 'Passed'],
  ['invested', 'Invested · confirmed by you'],
];

function messageOf(error) {
  return error instanceof Error ? error.message : String(error?.message || error || 'An unexpected error occurred.');
}

function WorkspaceNotice({ kind = 'info', children }) {
  return <div className={`workspace-notice ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
    {kind === 'error' ? <CircleAlert size={17}/> : <ShieldCheck size={17}/>}
    <span>{children}</span>
  </div>;
}

export function WorkspaceRoute({ type }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (!supabaseConfigured) {
    return <section className="workspace-access">
      <Link to="/" className="workspace-wordmark" aria-label="STUDLYF Home">
        <img src="/images/brand/studlyf-logo.png" alt="STUDLYF" style={{ height: 26, width: 'auto', display: 'block', objectFit: 'contain' }} />
      </Link>
      <span className="eyebrow">PRIVATE WORKSPACE</span>
      <h1>Connect your secure workspace.</h1>
      <p>{supabaseSetupMessage} Private account and company data will not be stored in this browser.</p>
      <Link className="button" to="/">Return to STUDLYF <ArrowRight size={15}/></Link>
    </section>;
  }
  if (loading) return <section className="workspace-access"><p>Checking your secure session…</p></section>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace/>;
  return <WorkspaceApp type={type} user={user}/>;
}

export default WorkspaceRoute;

function WorkspaceApp({ type, user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [ownCompanies, setOwnCompanies] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [investorProfile, setInvestorProfile] = useState(null);
  const [publicInvestors, setPublicInvestors] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [insights, setInsights] = useState([]);
  const [experts, setExperts] = useState([]);
  const [introductionRequests, setIntroductionRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [companyEditor, setCompanyEditor] = useState(false);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [compareIds, setCompareIds] = useState([]);
  const pathParts = location.pathname.split('/').filter(Boolean);
  const routeIndex = pathParts.findIndex((part) => part === type);
  const section = pathParts[routeIndex + 1] || 'overview';
  const company = ownCompanies[0] || null;

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      const requests = [
        ['profile', supabase.from('profiles').select('id,display_name,role,organization,bio,website,visibility').eq('id', user.id).maybeSingle()],
        ['ownCompanies', supabase.rpc('my_company_profiles')],
        ['directory', supabase.from('company_directory').select(publicCompanyFields).eq('scope', 'india').order('updated_at', { ascending: false }).limit(200)],
        ['saved', supabase.from('saved_companies').select('company_id').eq('user_id', user.id)],
        ['pipeline', supabase.from('deal_pipeline').select('id,company_id,status,private_notes,created_at,updated_at').eq('user_id', user.id).order('updated_at', { ascending: false })],
        ['opportunities', supabase.from('opportunities').select('id,name,organizer,category,benefit,eligibility,stages,sectors,geographies,application_url,source_url,opened_at,closes_at,status,last_verified_at,verification_status').order('last_verified_at', { ascending: false }).limit(200)],
        ['insights', supabase.from('insights').select('id,title,publication,author,published_at,category,summary,article_url,content_type,last_verified_at').eq('visibility', 'public').order('published_at', { ascending: false }).limit(100)],
        ['experts', supabase.from('expert_profiles').select('user_id,expertise,sectors,geography,availability,professional_source_url').eq('visibility', 'public').limit(100)],
      ];
      if (type === 'investor') {
        requests.push(
          ['investorProfile', supabase.from('investor_profiles').select('user_id,investor_type,organization,website,sectors,stages,geographies,instruments,cheque_min,cheque_max,cheque_currency,follow_on_preference,visibility').eq('user_id', user.id).maybeSingle()],
          ['preferences', supabase.from('investor_preferences').select('sectors,stages,geographies,instruments,cheque_min,cheque_max,cheque_currency').eq('user_id', user.id).maybeSingle()],
          ['introductionRequests', Promise.resolve({ data: [], error: null })],
        );
      } else {
        requests.push(
          ['investorProfile', supabase.from('investor_profiles').select('user_id,investor_type,organization,website,sectors,stages,geographies,instruments,cheque_min,cheque_max,cheque_currency,follow_on_preference,visibility').eq('visibility', 'public').limit(100)],
          ['preferences', Promise.resolve({ data: null, error: null })],
          ['introductionRequests', supabase.from('introduction_requests').select('id,company_id,investor_user_id,message,status,created_at,companies(name)').eq('founder_user_id', user.id).order('created_at', { ascending: false })],
        );
      }

      try {
        const results = await Promise.all(requests.map(async ([key, request]) => [key, await request]));
        if (!active) return;
        const resultMap = Object.fromEntries(results);
        const failed = results.filter(([, result]) => result.error);
        if (failed.length) setError(failed.map(([key, result]) => `${key}: ${result.error.message}`).join(' · '));
        setProfile(resultMap.profile.data || null);
        setOwnCompanies(resultMap.ownCompanies.data || []);
        setDirectory(resultMap.directory.data || []);
        setSavedIds((resultMap.saved.data || []).map((item) => item.company_id));
        setPipeline(resultMap.pipeline.data || []);
        setOpportunities(resultMap.opportunities.data || []);
        setInsights(resultMap.insights.data || []);
        setExperts(resultMap.experts.data || []);
        setIntroductionRequests(resultMap.introductionRequests.data || []);
        if (type === 'investor') {
          setInvestorProfile(resultMap.investorProfile.data || null);
          setPreferences(resultMap.preferences.data || null);
          setPublicInvestors([]);
        } else {
          setInvestorProfile(null);
          setPreferences(null);
          setPublicInvestors(resultMap.investorProfile.data || []);
        }
      } catch (loadError) {
        if (active) setError(messageOf(loadError));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [type, user.id, refreshKey]);

  const refresh = () => setRefreshKey((value) => value + 1);
  const industries = [...new Set(directory.map((item) => item.industry).filter(Boolean))].sort();
  const stages = [...new Set(directory.map((item) => item.stage).filter(Boolean))].sort();
  const filteredCompanies = useMemo(() => directory.filter((item) => {
    const searchable = `${item.name} ${item.description} ${item.industry || ''} ${item.subsector || ''} ${item.city || ''} ${item.state || ''}`.toLowerCase();
    return searchable.includes(search.toLowerCase())
      && (industryFilter === 'all' || item.industry === industryFilter)
      && (stageFilter === 'all' || item.stage === stageFilter);
  }), [directory, search, industryFilter, stageFilter]);

  const items = type === 'founder'
    ? [
      ['overview', 'Overview', LayoutDashboard],
      ['company', 'Company profile', Building2],
      ['investors', 'Investor discovery', Users],
      ['opportunities', 'Opportunities', Target],
      ['requests', 'Introduction requests', MessageCircle],
      ['documents', 'Private data room', FileText],
    ]
    : [
      ['overview', 'Overview', LayoutDashboard],
      ['thesis', 'Investment thesis', Target],
      ['discover', 'Discover startups', Search],
      ['saved', 'Saved companies', Heart],
      ['pipeline', 'Deal pipeline', Building2],
      ['compare', 'Compare companies', Users],
      ['opportunities', 'Opportunities', Target],
    ];

  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    else navigate('/');
  };

  const changePipelineStatus = async (companyId, status) => {
    const { error: updateError } = await supabase.from('deal_pipeline')
      .update({ status }).eq('user_id', user.id).eq('company_id', companyId);
    if (updateError) setError(updateError.message);
    else refresh();
  };

  const toggleSaved = async (companyId) => {
    const isSaved = savedIds.includes(companyId);
    const result = isSaved
      ? await supabase.from('saved_companies').delete().eq('user_id', user.id).eq('company_id', companyId)
      : await supabase.from('saved_companies').insert({ user_id: user.id, company_id: companyId });
    if (result.error) setError(result.error.message);
    else refresh();
  };

  const addToPipeline = async (companyId) => {
    const { error: insertError } = await supabase.from('deal_pipeline').upsert({
      user_id: user.id,
      company_id: companyId,
      status: 'new-discovery',
    }, { onConflict: 'user_id,company_id', ignoreDuplicates: true });
    if (insertError) setError(insertError.message);
    else refresh();
  };

  const respondToIntroduction = async (requestId, status) => {
    const { error: responseError } = await supabase.rpc('respond_to_company_introduction', {
      target_request: requestId,
      response_status: status,
    });
    if (responseError) setError(responseError.message);
    else refresh();
  };

  const saveInvestorProfile = async (form) => {
    const { error: profileError } = await supabase.from('profiles').update({
      display_name: form.displayName,
      organization: form.organization,
      bio: form.bio,
      website: form.website || null,
      visibility: form.visibility,
    }).eq('id', user.id);
    if (profileError) throw profileError;
    const { error: investorError } = await supabase.from('investor_profiles').upsert({
      user_id: user.id,
      investor_type: form.investorType,
      organization: form.organization,
      website: form.website || null,
      sectors: form.sectors,
      stages: form.stages,
      geographies: form.geographies,
      instruments: form.instruments,
      cheque_min: form.chequeMin ? Number(form.chequeMin) : null,
      cheque_max: form.chequeMax ? Number(form.chequeMax) : null,
      cheque_currency: form.chequeCurrency || null,
      follow_on_preference: form.followOn,
      visibility: form.visibility,
    }, { onConflict: 'user_id' });
    if (investorError) throw investorError;
    const { error: preferenceError } = await supabase.from('investor_preferences').upsert({
      user_id: user.id,
      sectors: form.sectors,
      stages: form.stages,
      geographies: form.geographies,
      instruments: form.instruments,
      cheque_min: form.chequeMin ? Number(form.chequeMin) : null,
      cheque_max: form.chequeMax ? Number(form.chequeMax) : null,
      cheque_currency: form.chequeCurrency || null,
    }, { onConflict: 'user_id' });
    if (preferenceError) throw preferenceError;
    refresh();
  };

  if (loading) return <section className="workspace-access"><p>Loading your workspace…</p></section>;

  return <div className={`dashboard connected-dashboard ${type}`}>
    <aside className="dashboard-sidebar">
      <div className="dash-brand">
        <Link className="logo" to="/" aria-label="STUDLYF Home">
          <img src="/images/brand/studlyf-logo.png" alt="STUDLYF" style={{ height: 22, width: 'auto', display: 'block', objectFit: 'contain' }} />
        </Link>
      </div>
      <div className="workspace-switch"><span>{type.toUpperCase()} WORKSPACE</span><b>{profile?.display_name || user.email}</b></div>
      <nav aria-label={`${type} workspace`}>
        {items.map(([slug, label, Icon]) => <Link className={section === slug ? 'active' : ''} to={`/app/${type}/${slug}`} key={slug}><Icon size={16}/><span>{label}</span></Link>)}
      </nav>
      <div className="prototype-label"><ShieldCheck size={14}/><span>Secured by Supabase RLS</span></div>
    </aside>
    <main className="dashboard-main">
      <header className="dashboard-header">
        <div className="dash-search"><span>{type === 'founder' ? 'Founder workspace' : 'Investor workspace'}</span></div>
        <div className="dash-actions"><Bell size={17}/><button type="button" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
      </header>
      <div className="dashboard-content">
        {error && <WorkspaceNotice kind="error">{error}</WorkspaceNotice>}
        {section === 'overview' && <WorkspaceOverview type={type} profile={profile} company={company} pipeline={pipeline} savedCount={savedIds.length} directory={directory} navigate={navigate}/>}
        {section === 'company' && type === 'founder' && <section className="workspace-panel">
          <div className="workspace-page-heading"><div><span className="eyebrow">FOUNDER-REPORTED COMPANY RECORD</span><h1>Company profile</h1><p>Keep public facts separate from private company information. Add sources for claims you want others to review.</p></div><button className="button" onClick={() => setCompanyEditor((open) => !open)}><Plus size={15}/>{companyEditor ? 'Close editor' : company ? 'Edit profile' : 'Create company profile'}</button></div>
          {companyEditor && <CompanyEditor company={company} user={user} onSaved={() => { setCompanyEditor(false); refresh(); }} onCancel={() => setCompanyEditor(false)}/>}
          {company && <CompanySummary company={company}/>}
          {!company && !companyEditor && <WorkspaceNotice>Create your first company profile to access founder tools. It stays private until you choose to publish it.</WorkspaceNotice>}
        </section>}
        {section === 'thesis' && type === 'investor' && <InvestorThesis profile={profile} investorProfile={investorProfile} onSave={saveInvestorProfile}/>}
        {(section === 'discover' || (section === 'investors' && type === 'founder')) && <section className="workspace-panel">
          <div className="workspace-page-heading"><div><span className="eyebrow">{type === 'founder' ? 'PUBLIC INVESTOR PROFILES' : 'INDIA · PUBLIC COMPANY RECORDS'}</span><h1>{type === 'founder' ? 'Investor discovery' : 'Discover startups'}</h1><p>{type === 'founder' ? 'Explore published investment mandates; sector or stage overlap is a research clue, not a promise of funding.' : 'Search source-backed public company records. Private or founder-only data is not exposed here.'}</p></div></div>
          {type === 'founder'
            ? <InvestorDiscovery records={publicInvestors} company={company}/>
            : <CompanyDiscovery records={filteredCompanies} allRecords={directory} search={search} setSearch={setSearch} industry={industryFilter} setIndustry={setIndustryFilter} stage={stageFilter} setStage={setStageFilter} industries={industries} stages={stages} savedIds={savedIds} onToggleSaved={toggleSaved} pipeline={pipeline} onAddPipeline={addToPipeline} compareIds={compareIds} setCompareIds={setCompareIds}/>}
        </section>}
        {section === 'saved' && type === 'investor' && <section className="workspace-panel"><div className="workspace-page-heading"><div><span className="eyebrow">PRIVATE TO YOUR ACCOUNT</span><h1>Saved companies</h1></div></div><CompanyCards records={directory.filter((item) => savedIds.includes(item.id))} savedIds={savedIds} onToggleSaved={toggleSaved} pipeline={pipeline} onAddPipeline={addToPipeline}/></section>}
        {section === 'compare' && type === 'investor' && <CompanyComparison records={directory.filter((item) => compareIds.includes(item.id))} onRemove={(id) => setCompareIds((items) => items.filter((item) => item !== id))}/>}
        {section === 'pipeline' && type === 'investor' && <DealPipeline records={directory} items={pipeline} onStatusChange={changePipelineStatus}/>}
        {section === 'opportunities' && <OpportunityDirectory records={opportunities}/>}
        {section === 'requests' && type === 'founder' && <IntroductionInbox records={introductionRequests} onRespond={respondToIntroduction}/>}
        {section === 'documents' && type === 'founder' && <DataRoom user={user} company={company} onError={setError}/>}
        {!items.some(([slug]) => slug === section) && section !== 'overview' && <section className="workspace-panel"><h1>Workspace section unavailable</h1><p>This area is not configured in the current release.</p></section>}
        {loading && <WorkspaceNotice>Refreshing your private records…</WorkspaceNotice>}
      </div>
    </main>
  </div>;
}

function WorkspaceOverview({ type, profile, company, pipeline, savedCount, directory }) {
  const founder = type === 'founder';
  return <>
    <div className="dash-heading"><div><span>{type.toUpperCase()} WORKSPACE · PRIVATE</span><h1>{profile?.display_name ? `Welcome, ${profile.display_name}.` : 'Welcome to your workspace.'}</h1><p>{founder ? 'Build a credible company profile and organize your next steps.' : 'Set your investment thesis, review sourced records and manage your own pipeline.'}</p></div><Link className="button small" to={founder ? '/app/founder/company' : '/app/investor/thesis'}>{founder ? 'Edit company profile' : 'Set investment thesis'} <ArrowRight size={15}/></Link></div>
    <div className="workspace-metric-grid">
      <article><span>{founder ? 'Company profile' : 'Public Indian companies'}</span><b>{founder ? (company ? '1' : '—') : String(directory.length)}</b><small>{founder ? (company?.visibility === 'public' ? 'Published · founder-reported' : 'Not published') : 'Current records from the shared directory'}</small></article>
      <article><span>{founder ? 'Evidence records' : 'Saved companies'}</span><b>{founder ? '—' : String(savedCount)}</b><small>{founder ? 'Add source links to company claims' : 'Visible only to your account'}</small></article>
      <article><span>{founder ? 'Private documents' : 'Pipeline records'}</span><b>{founder ? '—' : String(pipeline.length)}</b><small>{founder ? 'Access-controlled data room' : 'Private to your account'}</small></article>
    </div>
    <div className="workspace-panel workspace-overview-panel">
      <span className="eyebrow">{founder ? 'FOUNDER NEXT STEP' : 'INVESTOR NEXT STEP'}</span>
      <h2>{founder ? (company ? 'Review your profile and evidence.' : 'Create a company profile when you are ready.') : 'Define your thesis before evaluating companies.'}</h2>
      <p>{founder ? 'A public profile is labeled as founder-reported unless a claim has separate evidence. You control its visibility.' : 'Discovery filters use the sectors and stages you select. No ranking or funding probability is generated.'}</p>
    </div>
  </>;
}

function CompanyEditor({ company, user, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    name: company?.name || '',
    description: company?.description || '',
    website: company?.website || '',
    industry: company?.industry || '',
    stage: company?.stage || '',
    business_model: company?.business_model || '',
    country: company?.country || 'India',
    state: company?.state || '',
    city: company?.city || '',
    founded_year: company?.founded_year || '',
    products: (company?.products || []).join(', '),
    visibility: company?.visibility || 'private',
    source_url: '',
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const slug = form.name.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const values = {
      slug,
      name: form.name.trim(),
      scope: 'india',
      description: form.description.trim(),
      website: form.website.trim() || null,
      industry: form.industry.trim() || null,
      stage: form.stage.trim() || null,
      business_model: form.business_model.trim() || null,
      country: form.country.trim() || 'India',
      state: form.state.trim() || null,
      city: form.city.trim() || null,
      founded_year: form.founded_year ? Number(form.founded_year) : null,
      products: form.products.split(',').map((item) => item.trim()).filter(Boolean),
      visibility: form.visibility,
    };
    try {
      const result = company
        ? await supabase.from('companies').update(values).eq('id', company.id).select('id').single()
        : await supabase.from('companies').insert({ ...values, created_by: user.id }).select('id').single();
      if (result.error) throw result.error;
      if (form.source_url.trim()) {
        const { error: evidenceError } = await supabase.from('company_evidence').insert({
          company_id: result.data.id,
          field_name: 'company-profile',
          source_name: 'Founder-provided reference',
          source_url: form.source_url.trim(),
          verification_status: 'founder-reported',
          verification_method: 'Submitted by the company owner; not independently verified.',
          is_public: form.visibility === 'public',
          created_by: user.id,
        });
        if (evidenceError) throw evidenceError;
      }
      onSaved();
    } catch (saveError) {
      setError(messageOf(saveError));
    } finally {
      setBusy(false);
    }
  };

  return <form className="workspace-form" onSubmit={save}>
    {error && <WorkspaceNotice kind="error">{error}</WorkspaceNotice>}
    <div className="workspace-form-grid">
      <label>Company name<input required maxLength={180} value={form.name} onChange={(event) => update('name', event.target.value)}/></label>
      <label>Official website<input type="url" value={form.website} onChange={(event) => update('website', event.target.value)} placeholder="https://"/></label>
      <label>Industry<input value={form.industry} onChange={(event) => update('industry', event.target.value)} placeholder="e.g. Climate technology"/></label>
      <label>Stage<input value={form.stage} onChange={(event) => update('stage', event.target.value)} placeholder="Founder-reported stage"/></label>
      <label>City<input value={form.city} onChange={(event) => update('city', event.target.value)}/></label>
      <label>State<input value={form.state} onChange={(event) => update('state', event.target.value)}/></label>
      <label>Founded year<input type="number" min="1600" max={new Date().getFullYear()} value={form.founded_year} onChange={(event) => update('founded_year', event.target.value)}/></label>
      <label>Business model<input value={form.business_model} onChange={(event) => update('business_model', event.target.value)}/></label>
      <label className="workspace-form-wide">Products or services <input value={form.products} onChange={(event) => update('products', event.target.value)} placeholder="Separate items with commas"/></label>
      <label className="workspace-form-wide">Description<textarea maxLength={5000} rows="4" value={form.description} onChange={(event) => update('description', event.target.value)}/></label>
      <label className="workspace-form-wide">Supporting source URL (optional)<input type="url" value={form.source_url} onChange={(event) => update('source_url', event.target.value)} placeholder="A source you are submitting, not independently verified"/></label>
      <label>Profile visibility<select value={form.visibility} onChange={(event) => update('visibility', event.target.value)}><option value="private">Private</option><option value="public">Public · labeled founder-reported</option></select></label>
    </div>
    <p className="workspace-form-note">Profile information is founder-reported. A source URL does not imply STUDLYF has verified the claim. Private information should not be entered in public fields.</p>
    <div className="workspace-form-actions"><button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save company profile'}</button><button type="button" className="button secondary" onClick={onCancel}>Cancel</button></div>
  </form>;
}

function CompanySummary({ company }) {
  return <article className="workspace-company-summary">
    <div><span className="eyebrow">{company.visibility === 'public' ? 'PUBLIC · FOUNDER-REPORTED' : 'PRIVATE COMPANY RECORD'}</span><h2>{company.name}</h2><p>{company.description || 'Add a description to complete your company profile.'}</p></div>
    <dl>{[['Industry', company.industry], ['Stage', company.stage], ['Location', [company.city, company.state].filter(Boolean).join(', ')], ['Founded', company.founded_year], ['Products', (company.products || []).join(', ')]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Not provided'}</dd></div>)}</dl>
    {company.website && <a href={company.website} target="_blank" rel="noreferrer">Company website <ArrowRight size={14}/></a>}
  </article>;
}

function InvestorThesis({ profile, investorProfile, onSave }) {
  const [form, setForm] = useState(() => ({
    displayName: profile?.display_name || '',
    organization: investorProfile?.organization || profile?.organization || '',
    bio: profile?.bio || '',
    website: investorProfile?.website || profile?.website || '',
    investorType: investorProfile?.investor_type || 'individual-angel',
    sectors: (investorProfile?.sectors || []).join(', '),
    stages: (investorProfile?.stages || []).join(', '),
    geographies: (investorProfile?.geographies || []).join(', '),
    instruments: (investorProfile?.instruments || []).join(', '),
    chequeMin: investorProfile?.cheque_min || '',
    chequeMax: investorProfile?.cheque_max || '',
    chequeCurrency: investorProfile?.cheque_currency || '',
    followOn: investorProfile?.follow_on_preference || 'not-specified',
    visibility: investorProfile?.visibility || profile?.visibility || 'private',
  }));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const list = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

  const save = async (event) => {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try {
      await onSave({
        ...form,
        sectors: list(form.sectors), stages: list(form.stages),
        geographies: list(form.geographies), instruments: list(form.instruments),
      });
      setMessage('Your thesis is saved. Public visibility is explicitly marked investor-reported.');
    } catch (saveError) {
      setError(messageOf(saveError));
    } finally {
      setBusy(false);
    }
  };
  return <section className="workspace-panel">
    <div className="workspace-page-heading"><div><span className="eyebrow">INVESTOR-REPORTED PREFERENCES</span><h1>Investment thesis</h1><p>Published preferences help others understand your stated mandate; they are not independently verified.</p></div></div>
    <form className="workspace-form" onSubmit={save}>
      {error && <WorkspaceNotice kind="error">{error}</WorkspaceNotice>}
      {message && <WorkspaceNotice>{message}</WorkspaceNotice>}
      <div className="workspace-form-grid">
        <label>Display name<input required maxLength={120} value={form.displayName} onChange={(event) => update('displayName', event.target.value)}/></label>
        <label>Investor type<select value={form.investorType} onChange={(event) => update('investorType', event.target.value)}><option value="individual-angel">Individual angel</option><option value="venture-capital">Venture capital</option><option value="family-office">Family office</option><option value="corporate">Corporate investor</option><option value="other">Other</option></select></label>
        <label>Organization<input value={form.organization} onChange={(event) => update('organization', event.target.value)}/></label>
        <label>Website or professional profile<input type="url" value={form.website} onChange={(event) => update('website', event.target.value)} placeholder="https://"/></label>
        <label>Sectors<input value={form.sectors} onChange={(event) => update('sectors', event.target.value)} placeholder="Comma-separated"/></label>
        <label>Stages<input value={form.stages} onChange={(event) => update('stages', event.target.value)} placeholder="Comma-separated"/></label>
        <label>Geographies<input value={form.geographies} onChange={(event) => update('geographies', event.target.value)} placeholder="Comma-separated"/></label>
        <label>Instruments<input value={form.instruments} onChange={(event) => update('instruments', event.target.value)} placeholder="Comma-separated"/></label>
        <label>Typical cheque minimum<input type="number" min="0" value={form.chequeMin} onChange={(event) => update('chequeMin', event.target.value)}/></label>
        <label>Typical cheque maximum<input type="number" min="0" value={form.chequeMax} onChange={(event) => update('chequeMax', event.target.value)}/></label>
        <label>Currency<input maxLength={3} value={form.chequeCurrency} onChange={(event) => update('chequeCurrency', event.target.value.toUpperCase())} placeholder="INR"/></label>
        <label>Follow-on preference<select value={form.followOn} onChange={(event) => update('followOn', event.target.value)}><option value="not-specified">Not specified</option><option value="yes">Yes</option><option value="no">No</option></select></label>
        <label className="workspace-form-wide">Short bio<textarea rows="4" maxLength={2000} value={form.bio} onChange={(event) => update('bio', event.target.value)}/></label>
        <label>Profile visibility<select value={form.visibility} onChange={(event) => update('visibility', event.target.value)}><option value="private">Private</option><option value="public">Public · investor-reported</option></select></label>
      </div>
      <p className="workspace-form-note">Do not enter sensitive identity, banking or financial information. Cheque ranges and mandates are your own reports, not a verified investment commitment.</p>
      <button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save thesis'}</button>
    </form>
  </section>;
}

function CompanyDiscovery({ records, allRecords, search, setSearch, industry, setIndustry, stage, setStage, industries, stages, savedIds, onToggleSaved, pipeline, onAddPipeline, compareIds, setCompareIds }) {
  return <>
    <div className="workspace-discovery-controls">
      <label><Search size={16}/><input aria-label="Search startups" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company, sector or city"/></label>
      <select aria-label="Filter by industry" value={industry} onChange={(event) => setIndustry(event.target.value)}><option value="all">All industries</option>{industries.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by stage" value={stage} onChange={(event) => setStage(event.target.value)}><option value="all">All stages</option>{stages.map((item) => <option key={item}>{item}</option>)}</select>
      <button type="button" onClick={() => { setSearch(''); setIndustry('all'); setStage('all'); }}>Clear filters</button>
      <span>{records.length} matching records</span>
    </div>
    <p className="workspace-coverage">Only public India-scope records are included. Current coverage: {allRecords.length} sourced company record{allRecords.length === 1 ? '' : 's'}; no market-size or fundraising count is inferred.</p>
    <CompanyCards records={records} savedIds={savedIds} onToggleSaved={onToggleSaved} pipeline={pipeline} onAddPipeline={onAddPipeline} compareIds={compareIds} setCompareIds={setCompareIds}/>
  </>;
}

function CompanyCards({ records, savedIds = [], onToggleSaved, pipeline = [], onAddPipeline, compareIds, setCompareIds }) {
  if (!records.length) return <WorkspaceNotice>No public company records match. Seed verified records through the Supabase admin process; none are invented to fill this list.</WorkspaceNotice>;
  return <div className="workspace-record-grid">{records.map((item) => {
    const saved = savedIds.includes(item.id);
    const inPipeline = pipeline.some((entry) => entry.company_id === item.id);
    return <article className="workspace-record-card" key={item.id}>
      <div className="workspace-record-top"><span className="eyebrow">{item.industry || 'INDUSTRY NOT PROVIDED'}</span><button aria-label={saved ? `Unsave ${item.name}` : `Save ${item.name}`} onClick={() => onToggleSaved(item.id)}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/></button></div>
      {hasSourcedMediaRights({url:item.logo_url,sourceUrl:item.logo_source_url,license:item.logo_license,permission:item.logo_permission,reviewedAt:item.logo_reviewed_at})&&<div className="workspace-record-logo"><SourcedImage src={item.logo_url} alt={`${item.name} logo`} sourceUrl={item.logo_source_url} license={item.logo_license} permission={item.logo_permission} reviewedAt={item.logo_reviewed_at}/><a href={item.logo_source_url} target="_blank" rel="noreferrer">Logo source · {item.logo_license}</a></div>}
      <h2>{item.name}</h2><p>{item.description || 'No company description has been supplied.'}</p>
      <dl><div><dt>Stage</dt><dd>{item.stage || 'Not reported'}</dd></div><div><dt>Location</dt><dd>{[item.city, item.state].filter(Boolean).join(', ') || 'Not reported'}</dd></div><div><dt>Record</dt><dd>Founder-published · {item.updated_at ? new Date(item.updated_at).toLocaleDateString() : 'date unavailable'}</dd></div></dl>
      <div className="workspace-card-actions">
        {onAddPipeline && <button type="button" disabled={inPipeline} onClick={() => onAddPipeline(item.id)}>{inPipeline ? <><Check size={14}/> In pipeline</> : <><Plus size={14}/> Add to pipeline</>}</button>}
        {compareIds && <button type="button" disabled={!compareIds.includes(item.id) && compareIds.length >= 3} onClick={() => setCompareIds((selected) => selected.includes(item.id) ? selected.filter((id) => id !== item.id) : [...selected, item.id])}>{compareIds.includes(item.id) ? <><Check size={14}/> Added to compare</> : 'Compare'}</button>}
      </div>
    </article>;
  })}</div>;
}

function InvestorDiscovery({ records, company }) {
  const [query, setQuery] = useState('');
  const filtered = records.filter((record) => `${record.organization} ${record.investor_type} ${(record.sectors || []).join(' ')} ${(record.stages || []).join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <div className="workspace-discovery-controls"><label><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search published investor profiles"/></label><span>{filtered.length} matching profiles</span></div>
    {company && <WorkspaceNotice>Thesis overlap is descriptive only. No funding likelihood or guaranteed introduction is calculated.</WorkspaceNotice>}
    {filtered.length ? <div className="workspace-record-grid">{filtered.map((record) => {
      const sectorMatch = company?.industry && (record.sectors || []).some((sector) => sector.toLowerCase() === company.industry.toLowerCase());
      const stageMatch = company?.stage && (record.stages || []).some((stage) => stage.toLowerCase() === company.stage.toLowerCase());
      return <article className="workspace-record-card" key={record.user_id}>
        <span className="eyebrow">INVESTOR-REPORTED · {record.investor_type.replaceAll('-', ' ')}</span><h2>{record.organization || 'Independent investor'}</h2>
        <p>Published preferences are self-reported and may not indicate current fundraising interest or availability.</p>
        <dl><div><dt>Sectors</dt><dd>{record.sectors?.join(', ') || 'Not stated'}</dd></div><div><dt>Stages</dt><dd>{record.stages?.join(', ') || 'Not stated'}</dd></div><div><dt>Cheques</dt><dd>{record.cheque_min && record.cheque_max ? `${record.cheque_currency || ''} ${record.cheque_min}–${record.cheque_max}` : 'Not publicly stated'}</dd></div></dl>
        {company && <p className="workspace-match-reason">{sectorMatch ? 'Sector preference overlaps your company profile.' : 'Sector overlap is not established.'} {stageMatch ? 'Stage preference overlaps your company profile.' : 'Stage overlap is not established.'}</p>}
      </article>;
    })}</div> : <WorkspaceNotice>No public investor profiles are available for this search.</WorkspaceNotice>}
  </>;
}

function IntroductionInbox({ records, onRespond }) {
  const [busyRequest, setBusyRequest] = useState('');
  const respond = async (request, status) => {
    setBusyRequest(request.id);
    await onRespond(request.id, status);
    setBusyRequest('');
  };
  return <section className="workspace-panel">
    <div className="workspace-page-heading"><div><span className="eyebrow">FOUNDER-CONTROLLED INTRODUCTIONS</span><h1>Introduction requests</h1><p>Requests are private to the founder and requester. Accepting or declining changes only the request status.</p></div></div>
    {records.length ? <div className="workspace-request-list">{records.map((request) => {
      const companyName = Array.isArray(request.companies) ? request.companies[0]?.name : request.companies?.name;
      return <article key={request.id}>
        <div className="workspace-request-heading"><div><span className="eyebrow">{request.status.toUpperCase()} · {new Date(request.created_at).toLocaleDateString()}</span><h2>{companyName || 'Company profile'}</h2></div><small>Account {request.investor_user_id.slice(0, 8)}…</small></div>
        <p>{request.message}</p>
        {request.status === 'pending' && <div className="workspace-card-actions"><button type="button" disabled={busyRequest === request.id} onClick={() => respond(request, 'accepted')}>Accept request</button><button type="button" disabled={busyRequest === request.id} onClick={() => respond(request, 'declined')}>Decline</button></div>}
      </article>;
    })}</div> : <WorkspaceNotice>No introduction requests yet. A request appears here only when an authenticated account contacts a public company profile.</WorkspaceNotice>}
  </section>;
}

function DealPipeline({ records, items, onStatusChange }) {
  const companies = new Map(records.map((record) => [record.id, record]));
  if (!items.length) return <section className="workspace-panel"><div className="workspace-page-heading"><div><span className="eyebrow">PRIVATE TO YOUR ACCOUNT</span><h1>Deal pipeline</h1></div></div><WorkspaceNotice>Add a public company to your pipeline from startup discovery. Your notes and status remain private.</WorkspaceNotice></section>;
  return <section className="workspace-panel"><div className="workspace-page-heading"><div><span className="eyebrow">PRIVATE TO YOUR ACCOUNT</span><h1>Deal pipeline</h1><p>Stages are your private workflow labels, not claims about a founder's fundraising activity.</p></div></div><div className="workspace-pipeline">{items.map((item) => <article key={item.id}><div><h2>{companies.get(item.company_id)?.name || 'Company record unavailable'}</h2><span>Updated {new Date(item.updated_at).toLocaleDateString()}</span></div><label>Status<select value={item.status} onChange={(event) => onStatusChange(item.company_id, event.target.value)}>{pipelineStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label></article>)}</div></section>;
}

function CompanyComparison({ records, onRemove }) {
  if (!records.length) return <section className="workspace-panel"><div className="workspace-page-heading"><div><span className="eyebrow">SIDE-BY-SIDE · UP TO THREE</span><h1>Compare companies</h1></div></div><WorkspaceNotice>Select up to three records from startup discovery. Comparisons are limited to data actually present in those records.</WorkspaceNotice></section>;
  const rows = [['Industry', (item) => item.industry], ['Stage', (item) => item.stage], ['Location', (item) => [item.city, item.state].filter(Boolean).join(', ')], ['Founded', (item) => item.founded_year], ['Business model', (item) => item.business_model], ['Website', (item) => item.website]];
  return <section className="workspace-panel"><div className="workspace-page-heading"><div><span className="eyebrow">SIDE-BY-SIDE · UP TO THREE</span><h1>Compare companies</h1></div></div><div className="workspace-compare" style={{ '--compare-columns': records.length }}><div className="workspace-compare-row"><b>Company</b>{records.map((record) => <div key={record.id}><b>{record.name}</b><button onClick={() => onRemove(record.id)} aria-label={`Remove ${record.name} from comparison`}><X size={14}/></button></div>)}</div>{rows.map(([label, getter]) => <div className="workspace-compare-row" key={label}><span>{label}</span>{records.map((record) => <span key={record.id}>{getter(record) || 'Not reported'}</span>)}</div>)}</div><p className="workspace-form-note">No score, investment recommendation or missing-data estimate is generated.</p></section>;
}

function OpportunityDirectory({ records }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const filtered = records.filter((item) => `${item.name} ${item.organizer} ${item.category} ${item.eligibility} ${(item.sectors || []).join(' ')}`.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || item.status === status));
  return <section className="workspace-panel">
    <div className="workspace-page-heading"><div><span className="eyebrow">OFFICIAL-SOURCE OPPORTUNITIES</span><h1>Opportunities</h1><p>Listings remain empty until dated source records are curated and loaded. Closed programs are never labeled open.</p></div></div>
    <div className="workspace-discovery-controls"><label><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search programs, eligibility or sector"/></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{['open', 'opening-soon', 'ongoing', 'closed', 'unknown'].map((item) => <option value={item} key={item}>{item.replaceAll('-', ' ')}</option>)}</select><span>{filtered.length} records</span></div>
    {filtered.length ? <div className="workspace-record-grid">{filtered.map((item) => <article className="workspace-record-card" key={item.id}><span className="eyebrow">{item.organizer} · {item.status.toUpperCase()}</span><h2>{item.name}</h2><p>{item.eligibility}</p><dl><div><dt>Benefit</dt><dd>{item.benefit || 'Not published'}</dd></div><div><dt>Deadline</dt><dd>{item.closes_at || (item.status === 'ongoing' ? 'Ongoing' : 'Not stated')}</dd></div><div><dt>Last verified</dt><dd>{item.last_verified_at}</dd></div></dl><a href={item.application_url} target="_blank" rel="noreferrer">Official application <ArrowRight size={14}/></a><a href={item.source_url} target="_blank" rel="noreferrer">Source evidence <ArrowRight size={14}/></a></article>)}</div> : <WorkspaceNotice>No sourced opportunities match. This directory does not substitute stale articles for current official deadlines.</WorkspaceNotice>}
  </section>;
}

function DataRoom({ user, company, onError }) {
  const [documents, setDocuments] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [accessLogs, setAccessLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [selectedDocument, setSelectedDocument] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!company) return;
      setLoading(true);
      setError('');
      const [documentResult, permissionResult, logResult] = await Promise.all([
        supabase.from('data_room_documents').select('id,company_id,owner_user_id,object_path,file_name,content_type,file_size,created_at').eq('company_id', company.id).order('created_at', { ascending: false }),
        supabase.from('document_permissions').select('id,document_id,user_id,expires_at,revoked_at,created_at'),
        supabase.from('document_access_logs').select('id,document_id,actor_user_id,action,created_at').order('created_at', { ascending: false }).limit(100),
      ]);
      if (!active) return;
      if (documentResult.error || permissionResult.error || logResult.error) setError([documentResult.error, permissionResult.error, logResult.error].filter(Boolean).map((item) => item.message).join(' · '));
      setDocuments(documentResult.data || []);
      setPermissions(permissionResult.data || []);
      setAccessLogs(logResult.data || []);
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, [company?.id]);

  const upload = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const file = formElement.elements.namedItem('private-file')?.files?.[0];
    if (!company || !file) return;
    if (file.size > 50 * 1024 * 1024) { setError('Files must be 50 MB or smaller.'); return; }
    const supported = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    if (!supported.includes(file.type)) { setError('Upload a PDF, DOCX, XLSX or PPTX file.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const objectPath = `${user.id}/${company.id}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from('studlyf-private').upload(objectPath, file, { contentType: file.type, upsert: false });
      if (uploadError) { setError(uploadError.message); return; }
      const { error: metadataError } = await supabase.from('data_room_documents').insert({
        company_id: company.id,
        owner_user_id: user.id,
        object_path: objectPath,
        file_name: file.name,
        content_type: file.type,
        file_size: file.size,
      });
      if (metadataError) {
        const { error: cleanupError } = await supabase.storage.from('studlyf-private').remove([objectPath]);
        setError(cleanupError ? `${metadataError.message} File cleanup also failed: ${cleanupError.message}` : metadataError.message);
        return;
      }
      formElement.reset();
      setNotice('Private file uploaded. Only you can access it until you explicitly grant access.');
      const { data, error: listError } = await supabase.from('data_room_documents').select('id,company_id,owner_user_id,object_path,file_name,content_type,file_size,created_at').eq('company_id', company.id).order('created_at', { ascending: false });
      if (listError) setError(listError.message);
      else setDocuments(data || []);
    } catch (uploadError) {
      setError(messageOf(uploadError));
    } finally {
      setBusy(false);
    }
  };

  const share = async (event) => {
    event.preventDefault();
    if (!selectedDocument || !email.trim()) return;
    setError(''); setNotice('');
    const { error: shareError } = await supabase.rpc('grant_document_access', { target_document: selectedDocument, recipient_email: email.trim() });
    if (shareError) setError(shareError.message);
    else {
      setEmail('');
      setNotice('Access has been updated if that email belongs to a STUDLYF account.');
      const { data, error: listError } = await supabase.from('document_permissions').select('id,document_id,user_id,expires_at,revoked_at,created_at');
      if (listError) setError(listError.message);
      else setPermissions(data || []);
    }
  };

  const revoke = async (documentId, recipientId) => {
    const { error: revokeError } = await supabase.rpc('revoke_document_access', { target_document: documentId, recipient_user: recipientId });
    if (revokeError) setError(revokeError.message);
    else setPermissions((items) => items.map((item) => item.document_id === documentId && item.user_id === recipientId ? { ...item, revoked_at: new Date().toISOString() } : item));
  };

  const download = async (document) => {
    const { data, error: downloadError } = await supabase.storage.from('studlyf-private').download(document.object_path);
    if (downloadError) { setError(downloadError.message); return; }
    const { error: logError } = await supabase.rpc('log_document_access', { target_document: document.id, access_action: 'downloaded' });
    if (logError) { setError(logError.message); return; }
    const { data: logs, error: logsError } = await supabase.from('document_access_logs')
      .select('id,document_id,actor_user_id,action,created_at')
      .order('created_at', { ascending: false }).limit(100);
    if (logsError) { setError(logsError.message); return; }
    setAccessLogs(logs || []);
    const url = URL.createObjectURL(data);
    const anchor = window.document.createElement('a');
    anchor.href = url; anchor.download = document.file_name; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const remove = async (document) => {
    const { error: storageError } = await supabase.storage.from('studlyf-private').remove([document.object_path]);
    if (storageError) { setError(storageError.message); return; }
    const { error: deleteError } = await supabase.from('data_room_documents').delete().eq('id', document.id);
    if (deleteError) { setError(deleteError.message); return; }
    setDocuments((items) => items.filter((item) => item.id !== document.id));
    setPermissions((items) => items.filter((item) => item.document_id !== document.id));
  };

  if (!company) return <section className="workspace-panel"><div className="workspace-page-heading"><div><span className="eyebrow">PRIVATE DOCUMENTS</span><h1>Data room</h1></div></div><WorkspaceNotice>Create a company profile first; documents are attached to a company and remain private by default.</WorkspaceNotice></section>;
  return <section className="workspace-panel">
    <div className="workspace-page-heading"><div><span className="eyebrow">PRIVATE · PERMISSION-CONTROLLED</span><h1>Data room</h1><p>Uploads are private by default. Share only with a specific registered account; access can be revoked.</p></div></div>
    {error && <WorkspaceNotice kind="error">{error}</WorkspaceNotice>}
    {notice && <WorkspaceNotice>{notice}</WorkspaceNotice>}
    <form className="workspace-upload" onSubmit={upload}><label>Choose a private document<input type="file" name="private-file" accept=".pdf,.docx,.xlsx,.pptx" required/></label><small>PDF, DOCX, XLSX or PPTX · maximum 50 MB</small><button className="button" disabled={busy}>{busy ? 'Uploading…' : 'Upload privately'} <ArrowDownToLine size={15}/></button></form>
    {documents.length > 0 && <form className="workspace-share-form" onSubmit={share}><label>Share document<select value={selectedDocument} onChange={(event) => setSelectedDocument(event.target.value)} required><option value="">Select a document</option>{documents.filter((item) => item.owner_user_id === user.id).map((item) => <option key={item.id} value={item.id}>{item.file_name}</option>)}</select></label><label>Recipient account email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required/></label><button className="button small">Grant access</button></form>}
    {loading && <WorkspaceNotice>Loading private document metadata…</WorkspaceNotice>}
    {documents.length ? <div className="workspace-document-list">{documents.map((document) => <article key={document.id}><FileText size={18}/><div><b>{document.file_name}</b><small>{Math.ceil(document.file_size / 1024)} KB · {new Date(document.created_at).toLocaleDateString()}</small>
      {permissions.filter((item) => item.document_id === document.id && !item.revoked_at).map((permission) => <span className="workspace-permission" key={permission.id}>Shared with account {permission.user_id.slice(0, 8)}… <button onClick={() => revoke(document.id, permission.user_id)} type="button">Revoke</button></span>)}
      {accessLogs.filter((item) => item.document_id === document.id).map((item) => <span className="workspace-permission" key={item.id}>{item.action} by account {item.actor_user_id.slice(0, 8)}… · {new Date(item.created_at).toLocaleString()}</span>)}
    </div><button type="button" onClick={() => download(document)} aria-label={`Download ${document.file_name}`}><ArrowDownToLine size={16}/></button>{document.owner_user_id === user.id && <button type="button" onClick={() => remove(document)} aria-label={`Delete ${document.file_name}`}><Trash2 size={16}/></button>}</article>)}</div> : !loading && <WorkspaceNotice>No private documents yet.</WorkspaceNotice>}
  </section>;
}
