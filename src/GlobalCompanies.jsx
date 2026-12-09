import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { globalCompanies } from './global-companies.js';
import { getMediaAsset } from './media-registry.js';

const publicMarketCap = (company) => company.financial?.kind === 'Market capitalization';

function CompanyLogo({ company, compact = false }) {
  const [unavailable, setUnavailable] = useState(false);
  const asset = getMediaAsset(company.logoAssetId);
  const hasVerifiedLogo = !unavailable && asset?.verificationStatus === 'verified';
  return <span className={`global-company-logo${compact ? ' compact' : ''}`} aria-label={hasVerifiedLogo ? `${company.name} logo` : `${company.name} logo not sourced; text placeholder`}>
    {hasVerifiedLogo
      ? <img src={asset.displayUrl} alt="" onError={() => setUnavailable(true)} />
      : <span className="global-logo-placeholder" aria-hidden="true"><b>{company.name.slice(0, 2).toUpperCase()}</b><small>LOGO NOT SOURCED</small></span>}
  </span>;
}

function CompanyCard({ company }) {
  return <article className="global-company-card">
    <Link className="global-company-card-link" to={`/global-companies/${company.slug}`} aria-label={`View ${company.name} company profile`}>
      <div className="global-company-cover">
        <div className={`global-company-cover-art ${company.slug}`} aria-hidden="true"><CompanyLogo company={company}/><span>COMPANY IDENTITY · NO COMPANY PHOTO CLAIMED</span></div>
        <span className="global-company-status">{publicMarketCap(company) ? `PUBLIC · ${company.ticker}` : 'PRIVATE'}</span>
        <span className="global-company-arrow" aria-hidden="true"><ArrowUpRight size={17}/></span>
      </div>
      <div className="global-company-card-copy">
        <div className="global-company-card-title"><h3>{company.name}</h3><span>{company.founded}</span></div>
        <p>{company.industry} <i>·</i> {company.headquarters}</p>
        <div className="global-company-card-meta">
          <span>CEO <b>{company.ceo}</b></span>
          <span>{company.financial.value}</span>
        </div>
        <small>{company.financial.kind} · {company.financial.currency} · snapshot {company.financial.asOf}</small>
      </div>
    </Link>
    {company.financial.source && <a className="global-financial-source" href={company.financial.source} target="_blank" rel="noreferrer">Market-cap source <ArrowUpRight size={11}/></a>}
  </article>
}

function FounderCard({ founder, company }) {
  const initials = founder.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2);
  const portrait = getMediaAsset(founder.portraitAssetId);
  return <article className="global-person-card">
    <div className="global-person-image">
      {portrait?.verificationStatus === 'verified'
        ? <img src={portrait.displayUrl} alt={portrait.altText} loading="lazy" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.nextElementSibling.hidden = false; }} />
        : null}
      <div className="global-person-placeholder" hidden={portrait?.verificationStatus === 'verified'} aria-label={`Verified portrait unavailable for ${founder.name}`}>
        <span>{initials}</span><small>Portrait not sourced</small>
      </div>
    </div>
    <div className="global-person-copy">
      <span className="global-micro">{company.name} · FOUNDER</span>
      <h3>{founder.name}</h3>
      <p>{founder.role}</p>
      <small>{founder.bio}</small>
      {portrait?.verificationStatus === 'verified' && <a className="global-photo-credit" href={portrait.sourcePageUrl} target="_blank" rel="noreferrer">Photo: {portrait.credit} · {portrait.usageRightsStatus}</a>}
      <a href={founder.source} target="_blank" rel="noreferrer">Source <ArrowUpRight size={13}/></a>
    </div>
  </article>
}

function groupInvestors(companies) {
  const grouped = new Map();
  companies.forEach((company) => company.investors.forEach((investor) => {
    const entry = grouped.get(investor.name) || { ...investor, associations: [] };
    entry.associations.push({ name: company.name, slug: company.slug, source: investor.source, position: investor.position });
    grouped.set(investor.name, entry);
  }));
  return [...grouped.values()].sort((a, b) => b.associations.length - a.associations.length || a.name.localeCompare(b.name));
}

function InvestorCard({ investor }) {
  const wordmark = investor.name.startsWith('BlackRock') ? 'BlackRock' : 'Vanguard';
  return <article className="global-investor-card">
    <div className="global-investor-mark" aria-label={`${investor.name} wordmark`}>{wordmark}</div>
    <div className="global-investor-copy">
      <span className="global-micro">INSTITUTIONAL SHAREHOLDER</span>
      <h3>{investor.name}</h3>
      <p>{investor.role} · reported {investor.reported}</p>
      <div className="global-association-list">
        {investor.associations.map((association) => <span key={association.slug}>
          <Link to={`/global-companies/${association.slug}`}>{association.name}</Link>
          <small>{association.position?.shares} shares · {association.position?.percent} reported</small>
          <a href={association.source} target="_blank" rel="noreferrer" aria-label={`${association.name} holding source`}>Source <ArrowUpRight size={11}/></a>
        </span>)}
      </div>
      <div className="global-investor-actions">
        <a href={investor.website} target="_blank" rel="noreferrer">Organization <ArrowUpRight size={13}/></a>
      </div>
    </div>
  </article>
}

function filterCompanies(companies, filters) {
  let result = companies.filter((company) => {
    const text = [
      company.name, company.ticker, company.industry, company.country,
      company.headquarters, company.ceo, ...company.products,
      ...company.founders.map((founder) => founder.name),
      ...company.investors.map((investor) => investor.name),
    ].join(' ').toLowerCase();
    const status = publicMarketCap(company) ? 'public' : 'private';
    const yearMatches = filters.year === 'all'
      || (filters.year === 'before-2000' && company.founded < 2000)
      || (filters.year === '2000-onward' && company.founded >= 2000);
    return text.includes(filters.query.toLowerCase())
      && (filters.industry === 'all' || company.industry === filters.industry)
      && (filters.country === 'all' || company.country === filters.country)
      && (filters.status === 'all' || filters.status === status)
      && yearMatches;
  });
  if (filters.sort === 'market-cap') {
    result = [...result].sort((a, b) => (b.financial.numeric || 0) - (a.financial.numeric || 0));
  } else if (filters.sort === 'oldest') {
    result = [...result].sort((a, b) => a.founded - b.founded);
  } else if (filters.sort === 'newest') {
    result = [...result].sort((a, b) => b.founded - a.founded);
  }
  return result;
}

export function GlobalCompaniesPreview() {
  const featured = globalCompanies.slice(0, 4);
  return <section className="global-preview section">
    <div className="global-preview-heading">
      <div><span className="eyebrow">A WIDER VIEW · GLOBAL COMPANY ARCHIVE</span><h2>Companies shaping<br/><em>the future.</em></h2></div>
      <div><p>Explore the companies, founders and capital behind global industries - separate from STUDLYF's India-first startup discovery.</p><Link className="link-arrow" to="/global-companies">Open the global archive <ArrowRight size={15}/></Link></div>
    </div>
    <div className="global-preview-grid">
      {featured.map((company) => <Link to={`/global-companies/${company.slug}`} className="global-preview-item" key={company.slug}>
        <CompanyLogo company={company} compact/>
        <span>{company.industry}</span><h3>{company.name}</h3><small>{company.founded} · {company.headquarters}</small>
        <ArrowUpRight size={15}/>
      </Link>)}
    </div>
    <p className="global-india-separation"><span>INDIA-FIRST STARTUP DISCOVERY</span><Link to="/discover">Continue exploring Indian startups <ArrowRight size={13}/></Link></p>
  </section>
}

export function GlobalCompaniesPage() {
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('all');
  const [country, setCountry] = useState('all');
  const [status, setStatus] = useState('all');
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState('market-cap');
  const [mode, setMode] = useState('companies');
  const filtered = filterCompanies(globalCompanies, { query, industry, country, status, year, sort });
  const founders = filtered.flatMap((company) => company.founders.map((founder) => ({ founder, company })));
  const investors = groupInvestors(filtered);
  const industries = [...new Set(globalCompanies.map((company) => company.industry))].sort();
  const countries = [...new Set(globalCompanies.map((company) => company.country))].sort();

  return <div className="global-directory">
    <header className="global-page-hero">
      <span className="eyebrow">GLOBAL COMPANIES & LEADERS · SOURCE-LINKED</span>
      <h1>Companies shaping<br/><em>the future.</em></h1>
      <p>Explore the world's leading companies, their founders, current leadership and reported institutional ownership.</p>
      <div className="global-hero-foot"><span>01 - COMPANY INTELLIGENCE</span><span>08 COMPANIES · UPDATED 08 DEC 2026</span></div>
    </header>

    <section className="global-directory-section">
      <div className="global-directory-heading">
        <div><span className="eyebrow">A SOURCE-LINKED COMPANY INDEX</span><h2>Leadership, origins<br/>and ownership.</h2></div>
        <p>Market capitalization is distinct from revenue, enterprise value and private valuation. SpaceX is treated as privately held; no public market capitalization is displayed for it. Financial figures are dated snapshots, not a live feed.</p>
      </div>
      <div className="global-discovery-controls">
        <label className="global-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search companies, founders or investors" aria-label="Search companies, founders or investors"/></label>
        <label><span>INDUSTRY</span><select value={industry} onChange={(event) => setIndustry(event.target.value)}><option value="all">All industries</option>{industries.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label><span>COUNTRY</span><select value={country} onChange={(event) => setCountry(event.target.value)}><option value="all">All countries</option>{countries.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label><span>OWNERSHIP</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Public + private</option><option value="public">Public</option><option value="private">Private</option></select></label>
        <label><span>FOUNDING YEAR</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">Any year</option><option value="before-2000">Before 2000</option><option value="2000-onward">2000 onward</option></select></label>
        <label><span>SORT</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="market-cap">Market cap · high to low</option><option value="oldest">Founding year · oldest</option><option value="newest">Founding year · newest</option></select></label>
      </div>
      <div className="global-results-bar">
        <div className="global-mode-tabs" role="tablist" aria-label="Browse global discovery">
          {[['companies','Companies'],['founders','Founders'],['investors','Investors']].map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={mode === value} onClick={() => setMode(value)}>{label}</button>)}
        </div>
        <span>{mode === 'companies' ? `${filtered.length} companies` : mode === 'founders' ? `${founders.length} founders` : `${investors.length} investor organizations`}</span>
      </div>

      {mode === 'companies' && <div className="global-company-grid">{filtered.map((company) => <CompanyCard company={company} key={company.slug}/>)}</div>}
      {mode === 'founders' && <div className="global-people-grid">{founders.map(({ founder, company }) => <FounderCard founder={founder} company={company} key={`${company.slug}-${founder.name}`}/>)}</div>}
      {mode === 'investors' && <div className="global-investor-grid">{investors.map((investor) => <InvestorCard investor={investor} key={investor.name}/>)}</div>}
      {((mode === 'companies' && !filtered.length) || (mode === 'founders' && !founders.length) || (mode === 'investors' && !investors.length)) &&
        <div className="global-empty-state"><span>NO MATCHING RECORDS</span><p>No sourced records match these filters. Try broadening the search.</p></div>}
      <p className="global-data-note">Financial and ownership details are snapshots, not live feeds. Always open the linked source for the latest record.</p>
    </section>

    <section className="global-investors-section" id="global-investors">
      <div className="global-investors-heading">
        <span className="eyebrow">PUBLIC FILINGS · INSTITUTIONAL OWNERSHIP</span>
        <h2>Investors behind the<br/><em>world's leading companies.</em></h2>
        <p>Institutional shareholders are distinct from founders and executives. The linked holder pages identify reported positions as of 30 September 2026; data can change between filings.</p>
      </div>
      <div className="global-investor-grid">{groupInvestors(globalCompanies).map((investor) => <InvestorCard investor={investor} key={investor.name}/>)}</div>
    </section>
  </div>
}

export function GlobalCompanyDetailPage() {
  const { slug } = useParams();
  const company = globalCompanies.find((item) => item.slug === slug);
  if (!company) return <div className="global-detail global-not-found"><span className="eyebrow">COMPANY PROFILE</span><h1>This record isn't in the archive.</h1><Link to="/global-companies"><ArrowLeft size={15}/> Back to companies</Link></div>;
  const logoAsset = getMediaAsset(company.logoAssetId);
  const investors = company.investors.map((investor) => ({ ...investor, associations: [{ name: company.name, slug: company.slug, source: investor.source, position: investor.position }] }));

  return <div className="global-detail">
    <Link className="global-back-link" to="/global-companies"><ArrowLeft size={14}/> Back to global companies</Link>
    <section className="global-detail-hero">
      <div className="global-detail-brand">
        <CompanyLogo company={company}/>
        <span className="eyebrow">{company.industry} · {company.country}</span>
        <h1>{company.name}</h1>
        <p>{company.description}</p>
        <a className="global-official-link" href={company.website} target="_blank" rel="noreferrer">Visit official website <ArrowUpRight size={14}/></a>
      </div>
      <div className={`global-detail-image global-detail-image-art ${company.slug}`} aria-label={`${company.name} visual identity`}>
        <CompanyLogo company={company}/><span>{company.name}</span><small>COMPANY IDENTITY · NO COMPANY PHOTOGRAPH CLAIMED</small>
      </div>
    </section>

    <section className="global-detail-facts">
      <div><span>HEADQUARTERS</span><b>{company.headquarters}</b></div>
      <div><span>FOUNDED</span><b>{company.founded}</b></div>
      <div><span>CURRENT CEO</span><b>{company.ceo}</b></div>
      <div><span>LISTING</span><b>{publicMarketCap(company) ? `${company.ticker} · Public` : 'Private'}</b></div>
      <div className="global-financial-fact"><span>{company.financial.kind.toUpperCase()}</span><b>{company.financial.value}</b><small>{company.financial.currency} · source snapshot {company.financial.asOf}</small>{company.financial.source&&<a href={company.financial.source} target="_blank" rel="noreferrer">Open financial source <ArrowUpRight size={12}/></a>}</div>
    </section>

    <section className="global-detail-section">
      <div className="global-detail-section-head"><span className="eyebrow">01 · COMPANY PROFILE</span><h2>What they build.</h2></div>
      <div className="global-products"><p>{company.description}</p><div>{company.products.map((product) => <span key={product}>{product}</span>)}</div></div>
    </section>

    <section className="global-detail-section">
      <div className="global-detail-section-head"><span className="eyebrow">02 · LEADERSHIP & ORIGINS</span><h2>People behind<br/>the company.</h2></div>
      <div className="global-leadership-intro"><span>CURRENT CEO</span><b>{company.ceo}</b><a href={company.leadershipSource} target="_blank" rel="noreferrer">Leadership source <ArrowUpRight size={12}/></a></div>
      <div className="global-people-grid">{company.founders.map((founder) => <FounderCard founder={founder} company={company} key={founder.name}/>)}</div>
      {company.historyNote && <p className="global-history-note">{company.historyNote} <a href={company.sources.find((source) => /Founder history/.test(source.label))?.href || company.website} target="_blank" rel="noreferrer">Founder history <ArrowUpRight size={12}/></a> <a href={company.leadershipSource} target="_blank" rel="noreferrer">Company source <ArrowUpRight size={12}/></a></p>}
    </section>

    <section className="global-detail-section">
      <div className="global-detail-section-head"><span className="eyebrow">03 · REPORTED OWNERSHIP</span><h2>Capital, correctly<br/>identified.</h2></div>
      {investors.length
        ? <div className="global-investor-grid">{investors.map((investor) => <InvestorCard investor={investor} key={investor.name}/>)}</div>
        : <p className="global-no-investors">No institutional-holder records are shown for this company in the linked source. This is not a claim that the company has no investors.</p>}
    </section>

    <section className="global-detail-section global-source-section">
      <div className="global-detail-section-head"><span className="eyebrow">04 · SOURCES</span><h2>Follow the record.</h2></div>
      <ul>{company.sources.map((source) => <li key={`${source.label}-${source.href}`}><span>{source.label}</span><a href={source.href} target="_blank" rel="noreferrer">{source.href.replace(/^https?:\/\//, '')} <ArrowUpRight size={13}/></a></li>)}
        {logoAsset && <><li><span>Brand mark · Simple Icons</span><a href={logoAsset.originalSourceUrl} target="_blank" rel="noreferrer">Original SVG <ArrowUpRight size={13}/></a></li><li><span>Logo license · {logoAsset.usageRightsStatus}</span><a href={logoAsset.sourcePageUrl} target="_blank" rel="noreferrer">License source <ArrowUpRight size={13}/></a></li></>}
      </ul>
    </section>
  </div>
}
