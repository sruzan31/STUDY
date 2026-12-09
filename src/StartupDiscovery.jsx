import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  AppWindow, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, BrainCircuit,
  Building2, CalendarDays, CarFront, ChevronDown, Compass, Cpu, ExternalLink,
  HeartPulse, Headphones, MapPin, Rocket, Search, ShoppingBag, Sparkles, Sprout,
  Utensils, WalletCards, X,
} from 'lucide-react';
import { ecosystemHubs, founderStories, indianStartups, startupCategories } from './startup-directory-data.js';

const approvedLicenses = new Set(['CC BY 2.0', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'GODL-India']);
const firstPortraitIndex = founderStories.findIndex((founder) => Boolean(founder.portrait?.url)
  && founder.portrait.fullColor !== false && approvedLicenses.has(founder.portrait.license));
const initialStoryIndex = founderStories.length + Math.max(0, firstPortraitIndex);
const categoryIcons = {
  'Artificial Intelligence & Machine Learning': BrainCircuit,
  FinTech: WalletCards,
  EdTech: BookOpen,
  HealthTech: HeartPulse,
  'E-commerce': ShoppingBag,
  SaaS: AppWindow,
  FoodTech: Utensils,
  'Mobility & EV': CarFront,
  SpaceTech: Rocket,
  Agritech: Sprout,
  DeepTech: Cpu,
  'Consumer Technology': Headphones,
};

function initials(name) {
  return name.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

function hasVerifiedColorPortrait(startup) {
  return startup.founders.some((founder) => Boolean(founder.portrait?.url) && founder.portrait.fullColor !== false
    && approvedLicenses.has(founder.portrait?.license));
}

function FounderAvatar({ founder, className = '', onUnavailable }) {
  const [unavailable, setUnavailable] = useState(false);
  const portrait = founder.portrait;
  const canShowPhoto = portrait?.url && portrait.fullColor !== false && approvedLicenses.has(portrait.license) && !unavailable;

  return <span className={`discovery-avatar ${className}`} role="img" aria-label={canShowPhoto ? `Verified portrait of ${founder.name}` : `No verified reusable portrait for ${founder.name}`}>
    {canShowPhoto
      ? <img src={portrait.url} alt={founder.name} loading="lazy" decoding="async" draggable="false" onError={() => {
        setUnavailable(true);
        onUnavailable?.();
      }}/>
      : <span className="discovery-portrait-placeholder" aria-hidden="true"><i/><i/><b>Portrait unavailable</b></span>}
  </span>;
}

function CompanyLogo({ startup, compact = false }) {
  const [unavailable, setUnavailable] = useState(false);
  const image = startup.logo && !unavailable
    ? `https://cdn.simpleicons.org/${startup.logo}/3157f6`
    : `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(startup.website)}&sz=128`;

  return <span className={`discovery-company-logo${compact ? ' compact' : ''}`} aria-label={`${startup.name} brand mark`}>
    {!unavailable
      ? <img src={image} alt="" onError={() => setUnavailable(true)}/>
      : <b aria-hidden="true">{initials(startup.name)}</b>}
  </span>;
}

function SourceLinks({ startup }) {
  return <div className="discovery-source-links">
    {startup.sources.map((source) => <a key={source.label} href={source.href} target="_blank" rel="noreferrer">
      {source.label} <ArrowUpRight size={13}/>
    </a>)}
  </div>;
}

function StartupCard({ startup, index, onDetails }) {
  const shouldReduceMotion = useReducedMotion();
  const featuredFounder = startup.founders.find((founder) => Boolean(founder.portrait?.url) && founder.portrait.fullColor !== false
    && approvedLicenses.has(founder.portrait?.license)) || startup.founders[0];

  return <motion.article
    layout="position"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 10, transition: { duration: shouldReduceMotion ? 0 : 0.18 } }}
    transition={{ duration: shouldReduceMotion ? 0 : 0.35, delay: shouldReduceMotion ? 0 : Math.min(index, 8) * 0.035 }}
    whileHover={shouldReduceMotion ? undefined : { y: -7 }}
    className="discovery-startup-card"
  >
    <div className="discovery-card-photo">
      <FounderAvatar founder={featuredFounder} className="cover"/>
      <div className="discovery-card-photo-top"><CompanyLogo startup={startup} compact/><span>{startup.industry}</span></div>
      <div className="discovery-card-photo-caption"><small>FOUNDER SPOTLIGHT</small><b>{featuredFounder.name}</b></div>
      {featuredFounder.portrait && featuredFounder.portrait.fullColor !== false && approvedLicenses.has(featuredFounder.portrait.license)
        ? <a href={featuredFounder.portrait.source} target="_blank" rel="noreferrer" className="discovery-card-photo-credit">
          Photo: {featuredFounder.portrait.credit} · {featuredFounder.portrait.license}
        </a>
        : <span className="discovery-card-photo-credit">Portrait unavailable · no reusable source</span>}
    </div>
    <div className="discovery-card-content">
      <div className="discovery-card-heading">
        <div><span className="discovery-card-industry">{startup.industry}</span><h3>{startup.name}</h3></div>
        <button className="discovery-card-open" type="button" onClick={() => onDetails(startup)} aria-label={`View ${startup.name} details`}>
          <ArrowUpRight size={17}/>
        </button>
      </div>
      <p className="discovery-card-summary">{startup.summary}</p>
      <div className="discovery-card-founders">
        <span>FOUND{startup.founders.length > 1 ? 'ING TEAM' : 'ER'}</span>
        <b>{startup.founders.map((founder) => founder.name).join(', ')}</b>
      </div>
      <div className="discovery-card-facts">
        <span><MapPin size={13}/>{startup.city}</span>
        <span><CalendarDays size={13}/>{startup.founded}</span>
      </div>
      <div className="discovery-card-actions">
        <button type="button" onClick={() => onDetails(startup)}>View details <ArrowRight size={14}/></button>
        <a href={startup.website} target="_blank" rel="noreferrer" aria-label={`Visit ${startup.name} website`}>Visit website <ExternalLink size={12}/></a>
      </div>
      <SourceLinks startup={startup}/>
    </div>
  </motion.article>;
}

function FounderStoryCard({ founder, index, onStory, duplicate = false }) {
  const shouldReduceMotion = useReducedMotion();
  const hasLicensedPortrait = Boolean(founder.portrait?.url) && founder.portrait.fullColor !== false
    && approvedLicenses.has(founder.portrait.license);
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const showPhotoCredit = hasLicensedPortrait && !imageUnavailable;

  return <motion.article
    className="discovery-story-card"
    aria-hidden={duplicate || undefined}
    inert={duplicate || undefined}
    initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    whileHover={shouldReduceMotion ? undefined : { y: -6 }}
    transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : Math.min(index, 7) * 0.06 }}
  >
    <div className="discovery-story-photo">
      <FounderAvatar founder={founder} className="large" onUnavailable={() => setImageUnavailable(true)}/>
      {showPhotoCredit
        ? <a href={founder.portrait.source} target="_blank" rel="noreferrer" className="discovery-photo-credit" aria-label={`Photo source and credit for ${founder.name}`}>
          Photo: {founder.portrait.credit} · {founder.portrait.license} <ArrowUpRight size={11}/>
        </a>
        : <span className="discovery-photo-fallback">PORTRAIT UNAVAILABLE FOR REUSE</span>}
    </div>
    <div className="discovery-story-copy">
      <span>{founder.company} · {founder.role}</span>
      <h3>{founder.name}</h3>
      <p>{founder.bio}</p>
      <button type="button" onClick={() => onStory(founder)}>Read founder story <ArrowRight size={14}/></button>
    </div>
  </motion.article>;
}

function StartupDetails({ startup, founderStory, onClose }) {
  const closeButtonRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previouslyFocused = document.activeElement;
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [onClose]);

  const storyFounder = founderStory;
  const startupForStory = storyFounder
    ? indianStartups.find((item) => item.name === storyFounder.company)
    : startup;

  return <motion.div
    className="discovery-modal-backdrop"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
    onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <motion.section
      className="discovery-modal"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.99 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
      role="dialog" aria-modal="true" aria-labelledby="discovery-modal-title" onKeyDown={(event) => {
      if (event.key !== 'Tab') return;
      const focusable = [...event.currentTarget.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }}>
      <button ref={closeButtonRef} className="discovery-modal-close" type="button" onClick={onClose} aria-label="Close details"><X size={19}/></button>
      {storyFounder
        ? <div className="discovery-modal-story">
          <div className="discovery-modal-founder">
            <FounderAvatar founder={storyFounder} className="large"/>
            {storyFounder.portrait && storyFounder.portrait.fullColor !== false && approvedLicenses.has(storyFounder.portrait.license) && <small>
              Photo: {storyFounder.portrait.credit} · {storyFounder.portrait.license} · <a href={storyFounder.portrait.source} target="_blank" rel="noreferrer">source</a>
            </small>}
          </div>
          <div className="discovery-modal-main">
            <span className="eyebrow">FOUNDER STORY · {storyFounder.company.toUpperCase()}</span>
            <h2 id="discovery-modal-title">{storyFounder.name}</h2>
            <p className="discovery-modal-lede">{storyFounder.role} · {storyFounder.company}</p>
            <p>{storyFounder.bio}</p>
            <h3>The idea and the journey</h3>
            <p>{storyFounder.story}</p>
            <a className="discovery-modal-official" href={storyFounder.source} target="_blank" rel="noreferrer">Open founder/company source <ArrowUpRight size={14}/></a>
            {startupForStory && <StartupCardFacts startup={startupForStory}/>}
          </div>
        </div>
        : <div className="discovery-modal-main">
          <div className="discovery-modal-brand"><CompanyLogo startup={startup}/><span className="eyebrow">{startup.industry} · INDIA</span></div>
          <h2 id="discovery-modal-title">{startup.name}</h2>
          <p className="discovery-modal-lede">{startup.summary}</p>
          <div className="discovery-modal-metrics">
            <span><MapPin size={14}/><b>Headquarters</b>{startup.city}</span>
            <span><CalendarDays size={14}/><b>Founded</b>{startup.founded}</span>
            <span><Building2 size={14}/><b>Funding stage</b>Not verified in this directory</span>
          </div>
          <div className="discovery-modal-section">
            <h3>What they solve</h3><p>{startup.problem}</p>
          </div>
          <div className="discovery-modal-section">
            <h3>Products and services</h3><div className="discovery-product-list">{startup.products.map((product) => <span key={product}>{product}</span>)}</div>
          </div>
          <div className="discovery-modal-section">
            <h3>Mission</h3><p>{startup.mission}</p>
          </div>
          <div className="discovery-modal-section">
            <h3>The company journey</h3><p>{startup.journey}</p>
          </div>
          <div className="discovery-modal-section">
            <h3>Founders</h3>
            <div className="discovery-modal-founders">{startup.founders.map((founder) => <article key={founder.name}>
              <FounderAvatar founder={founder}/>
              <div><b>{founder.name}</b><span>{founder.role}</span><p>{founder.bio}</p>
                {founder.portrait && founder.portrait.fullColor !== false && approvedLicenses.has(founder.portrait.license) && <small>Photo: {founder.portrait.credit} · {founder.portrait.license}</small>}
              </div>
            </article>)}</div>
          </div>
          <div className="discovery-modal-section">
            <h3>Company sources</h3><SourceLinks startup={startup}/>
            <a className="discovery-modal-official" href={startup.website} target="_blank" rel="noreferrer">Visit official website <ArrowUpRight size={14}/></a>
          </div>
          <div className="discovery-modal-section">
            <h3>Official social profiles</h3>
            {startup.socials.length
              ? <div className="discovery-source-links">{startup.socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label} <ArrowUpRight size={13}/></a>)}</div>
              : <p>No official social profiles are attached to this record; use the company website to find current channels.</p>}
          </div>
        </div>}
    </motion.section>
  </motion.div>;
}

function StartupCardFacts({ startup }) {
  return <div className="discovery-modal-journey-fact"><span>COMPANY JOURNEY</span><p>{startup.journey}</p></div>;
}

function AnimatedStat({ value, label, active }) {
  const count = useMotionValue(0);
  const roundedCount = useTransform(count, (current) => Math.round(current));
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!active) return undefined;
    if (shouldReduceMotion) {
      count.set(value);
      return undefined;
    }
    const controls = animate(count, value, { duration: 1.15, ease: 'easeOut' });
    return () => controls.stop();
  }, [active, count, shouldReduceMotion, value]);

  return <div><motion.b>{roundedCount}</motion.b><span>{label}</span></div>;
}

export default function StartupDiscoveryPage() {
  const shouldReduceMotion = useReducedMotion();
  const heroPhotoRef = useRef(null);
  const storyRailRef = useRef(null);
  const storyTrackRef = useRef(null);
  const storyDragRef = useRef(null);
  const didStoryDragRef = useRef(false);
  const pendingStoryResetRef = useRef(null);
  const instantStoryResetRef = useRef(false);
  const storyPositionInitializedRef = useRef(false);
  const statsRef = useRef(null);
  const storyTrackX = useMotionValue(0);
  const statsInView = useInView(statsRef, { once: true, amount: 0.3 });
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroPhotoRef,
    offset: ['start end', 'end start'],
  });
  const heroParallaxY = useTransform(heroScrollProgress, [0, 1], [16, -16]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All Startups');
  const [city, setCity] = useState('all');
  const [year, setYear] = useState('all');
  const [funding, setFunding] = useState('all');
  const [sort, setSort] = useState('portraits');
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [selectedStory, setSelectedStory] = useState(null);
  const [storyRailStep, setStoryRailStep] = useState(0);
  const [storyIndex, setStoryIndex] = useState(initialStoryIndex);
  const [storyPaused, setStoryPaused] = useState(false);
  const modalTrigger = useRef(null);

  const repeatedFounderStories = useMemo(
    () => [...founderStories, ...founderStories, ...founderStories],
    [],
  );
  const cities = useMemo(() => [...new Set(indianStartups.map((startup) => startup.city))].sort(), []);
  const years = useMemo(() => [...new Set(indianStartups.map((startup) => startup.founded))].sort((a, b) => b - a), []);
  const representedIndustries = useMemo(() => new Set(indianStartups.map((startup) => startup.industry)), []);
  const representedCities = useMemo(() => new Set(indianStartups.map((startup) => startup.city)), []);
  const heroFounders = useMemo(() => indianStartups.flatMap((startup) => startup.founders.map((founder) => ({
    ...founder,
    company: startup.name,
    startup,
  }))).filter((founder) => Boolean(founder.portrait?.url) && founder.portrait.fullColor !== false
    && approvedLicenses.has(founder.portrait?.license)).slice(0, 4), []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const result = indianStartups.filter((startup) => {
      const searchable = [
        startup.name, startup.industry, startup.city, startup.summary, startup.problem,
        ...startup.founders.map((founder) => founder.name),
      ].join(' ').toLowerCase();
      return (!needle || searchable.includes(needle))
        && (category === 'All Startups' || startup.industry === category)
        && (city === 'all' || (city === 'Delhi NCR' ? ['Delhi', 'Gurugram', 'Noida'].includes(startup.city) : startup.city === city))
        && (year === 'all' || startup.founded === Number(year))
        && (funding === 'all' || funding === 'unverified');
    });
    if (sort === 'portraits') result.sort((a, b) => Number(hasVerifiedColorPortrait(b)) - Number(hasVerifiedColorPortrait(a))
      || b.founded - a.founded || a.name.localeCompare(b.name));
    if (sort === 'newest') result.sort((a, b) => b.founded - a.founded || a.name.localeCompare(b.name));
    if (sort === 'oldest') result.sort((a, b) => a.founded - b.founded || a.name.localeCompare(b.name));
    if (sort === 'alphabetical') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [category, city, funding, query, sort, year]);

  useEffect(() => {
    const rail = storyRailRef.current;
    const track = storyTrackRef.current;
    const firstCard = track?.querySelector('.discovery-story-card');
    if (!rail || !track || !firstCard) return undefined;

    const measure = () => {
      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
      const step = firstCard.getBoundingClientRect().width + gap;
      if (step <= 0) return;
      if (!storyPositionInitializedRef.current) {
        storyTrackX.set(-initialStoryIndex * step);
        storyPositionInitializedRef.current = true;
      }
      setStoryRailStep(step);
    };

    measure();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(measure);
      observer.observe(rail);
      observer.observe(firstCard);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [storyTrackX]);

  useEffect(() => {
    if (!storyRailStep) return undefined;
    const resetTo = pendingStoryResetRef.current;
    const instantReset = instantStoryResetRef.current;
    instantStoryResetRef.current = false;
    const controls = animate(storyTrackX, -storyIndex * storyRailStep, {
      duration: shouldReduceMotion || instantReset ? 0 : 0.68,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        if (resetTo !== null) {
          pendingStoryResetRef.current = null;
          instantStoryResetRef.current = true;
          setStoryIndex(resetTo);
        }
      },
    });
    return () => controls.stop();
  }, [shouldReduceMotion, storyIndex, storyRailStep, storyTrackX]);

  const moveFounderStory = (direction) => {
    const count = founderStories.length;
    if (direction > 0 && storyIndex >= 2 * count - 1) {
      pendingStoryResetRef.current = count;
      setStoryIndex(2 * count);
      return;
    }
    if (direction < 0 && storyIndex <= count) {
      pendingStoryResetRef.current = 2 * count - 1;
      setStoryIndex(count - 1);
      return;
    }
    setStoryIndex(storyIndex + direction);
  };

  const autoAdvanceStoryRef = useRef(() => {});
  autoAdvanceStoryRef.current = () => moveFounderStory(1);
  useEffect(() => {
    if (shouldReduceMotion || storyPaused || selectedStory || selectedStartup) return undefined;
    const interval = window.setInterval(() => autoAdvanceStoryRef.current(), 4000);
    return () => window.clearInterval(interval);
  }, [selectedStartup, selectedStory, shouldReduceMotion, storyPaused]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All Startups');
    setCity('all');
    setYear('all');
    setFunding('all');
    setSort('portraits');
  };

  const openDetails = (startup) => {
    modalTrigger.current = document.activeElement;
    setSelectedStartup(startup);
  };

  const openStory = (founder) => {
    modalTrigger.current = document.activeElement;
    setSelectedStory(founder);
  };

  const startStoryDrag = (event) => {
    if ((event.pointerType === 'mouse' && event.button !== 0)
      || (event.target instanceof Element && event.target.closest('button, a'))) return;
    storyDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: storyTrackX.get(),
      active: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveStoryDrag = (event) => {
    const drag = storyDragRef.current;
    if (!drag) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.active && Math.abs(deltaX) > 7 && Math.abs(deltaX) > Math.abs(deltaY)) drag.active = true;
    if (!drag.active || !storyRailStep) return;
    const maxOffset = -(founderStories.length * 3 * storyRailStep - event.currentTarget.clientWidth);
    storyTrackX.set(Math.max(maxOffset, Math.min(0, drag.startOffset + deltaX)));
  };

  const endStoryDrag = (event) => {
    const drag = storyDragRef.current;
    if (!drag) return;
    if (event.currentTarget.hasPointerCapture(drag.pointerId)) event.currentTarget.releasePointerCapture(drag.pointerId);
    storyDragRef.current = null;
    if (!drag.active) return;
    didStoryDragRef.current = true;
    window.setTimeout(() => {
      didStoryDragRef.current = false;
    }, 0);
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 48) {
      moveFounderStory(delta < 0 ? 1 : -1);
    } else {
      animate(storyTrackX, -storyIndex * storyRailStep, {
        duration: shouldReduceMotion ? 0 : 0.35,
        ease: [0.22, 1, 0.36, 1],
      });
    }
  };

  const closeDetails = useCallback(() => {
    setSelectedStartup(null);
    setSelectedStory(null);
    requestAnimationFrame(() => modalTrigger.current?.focus?.());
  }, []);

  return <motion.div
    className="startup-discovery-page"
    initial={shouldReduceMotion ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
  >
    <motion.section
      className="discovery-hero"
      aria-labelledby="discovery-title"
      initial={shouldReduceMotion ? false : undefined}
    >
      <div className="discovery-hero-copy">
        <motion.span className="eyebrow" initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.35, delay: shouldReduceMotion ? 0 : 0.1 }}><span className="discovery-status-dot"/> INDIA · FOUNDERS · COMPANY STORIES</motion.span>
        <motion.h1 id="discovery-title" initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.65, delay: shouldReduceMotion ? 0 : 0.12 }}>Discover the Startups<br/>Shaping <em>India's Future.</em></motion.h1>
        <motion.p initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.24 }}>Explore India's most innovative startups, meet the founders behind them, understand their ideas, and discover the companies building tomorrow.</motion.p>
        <form className="discovery-hero-search" onSubmit={(event) => {
          event.preventDefault();
          document.getElementById('startup-directory')?.scrollIntoView({ behavior: 'smooth' });
        }}>
          <Search size={19}/>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a startup, founder, industry or city" aria-label="Search startups, founders, industries or cities"/>
          <button type="submit" aria-label="Search startups"><ArrowRight size={17}/></button>
        </form>
        <div className="discovery-hero-actions">
          <a className="discovery-primary-action" href="#startup-directory">Explore startups <ArrowRight size={15}/></a>
          <a className="discovery-secondary-action" href="#startup-categories">Browse categories <ArrowDown size={14}/></a>
        </div>
        <div className="discovery-stats" ref={statsRef} aria-label="Directory statistics">
          <AnimatedStat value={indianStartups.length} label="STARTUPS INDEXED" active={statsInView}/>
          <AnimatedStat value={representedIndustries.size} label="INDUSTRIES REPRESENTED" active={statsInView}/>
          <AnimatedStat value={representedCities.size} label="HEADQUARTER CITIES" active={statsInView}/>
          <AnimatedStat value={founderStories.length} label="FOUNDER STORIES" active={statsInView}/>
        </div>
      </div>
      <motion.div className="discovery-hero-visual" ref={heroPhotoRef} style={{ y: shouldReduceMotion ? 0 : heroParallaxY }}>
        <div className="discovery-hero-orbit discovery-orbit-one"/>
        <div className="discovery-hero-orbit discovery-orbit-two"/>
        {heroFounders.slice(0, 3).map((founder, index) => <motion.figure
          key={founder.name}
          className={`discovery-hero-person discovery-hero-person-${index + 1}`}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: shouldReduceMotion ? 0 : 0.16 + index * 0.13 }}
        >
          <FounderAvatar founder={founder} className="hero-portrait"/>
          <figcaption><b>{founder.name}</b><span>{founder.company}</span><a href={founder.portrait.source} target="_blank" rel="noreferrer">Photo: {founder.portrait.credit} · {founder.portrait.license}</a></figcaption>
        </motion.figure>)}
        <motion.div className="discovery-hero-note" animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}><Sparkles size={16}/><span>IDEAS BUILT HERE.<br/><b>BUSINESSES FOR EVERYWHERE.</b></span></motion.div>
        <motion.div className="discovery-hero-stamp" animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}><span>{indianStartups.length}</span><small>INDIAN<br/>COMPANIES</small></motion.div>
        <motion.div className="discovery-hero-orbit-logo" animate={shouldReduceMotion ? undefined : { y: [0, -8, 0], rotate: [0, 3, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}><CompanyLogo startup={heroFounders[0]?.startup || indianStartups[0]} compact/><span>{heroFounders[0]?.company || 'Indian founders'}</span></motion.div>
      </motion.div>
    </motion.section>

    <motion.div className="discovery-editorial-ribbon" initial={shouldReduceMotion ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}>
      <span>01 — COMPANY INDEX</span>
      <p>From first principles to products used at scale, explore the people and ideas behind India's startup landscape.</p>
      <a href="#startup-directory">Browse the directory <ArrowRight size={14}/></a>
    </motion.div>

    <motion.section className="discovery-directory section" id="startup-directory" aria-labelledby="directory-title" initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: shouldReduceMotion ? 0 : 0.55 }}>
      <div className="discovery-section-heading">
        <div><span className="eyebrow">THE STARTUP DIRECTORY · SOURCE-LINKED</span><h2 id="directory-title">Ideas into<br/><em>institutions.</em></h2></div>
        <p>Explore companies by sector, location and founding year. Company profiles include source links; funding stages are not shown unless verified.</p>
      </div>
      <div className="discovery-categories" id="startup-categories" aria-label="Filter by industry">
        <button type="button" className={category === 'All Startups' ? 'active' : ''} onClick={() => setCategory('All Startups')}><Compass size={14}/>All Startups</button>
        {startupCategories.map((item) => {
          const Icon = categoryIcons[item];
          return <button type="button" key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}><Icon size={14}/>{item}</button>;
        })}
      </div>
      <div className="discovery-filter-panel">
        <label className="discovery-search-control"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by startup, founder, industry or location" aria-label="Search directory"/></label>
        <label><span>HEADQUARTERS</span><select value={city} onChange={(event) => setCity(event.target.value)}><option value="all">All cities</option><option value="Delhi NCR">Delhi NCR</option>{cities.map((item) => <option value={item} key={item}>{item}</option>)}</select><ChevronDown size={13}/></label>
        <label><span>FOUNDING YEAR</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">Any year</option>{years.map((item) => <option value={item} key={item}>{item}</option>)}</select><ChevronDown size={13}/></label>
        <label><span>FUNDING STAGE</span><select value={funding} onChange={(event) => setFunding(event.target.value)}><option value="all">Any stage</option><option value="unverified">Not verified in directory</option></select><ChevronDown size={13}/></label>
        <label><span>SORT</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="portraits">Verified portraits first</option><option value="newest">Recently founded</option><option value="alphabetical">Alphabetical</option><option value="oldest">Oldest startups</option></select><ChevronDown size={13}/></label>
        <button type="button" className="discovery-clear-filters" onClick={clearFilters}>Clear filters <X size={13}/></button>
      </div>
      <div className="discovery-results-bar"><span><b>{filtered.length}</b> {filtered.length === 1 ? 'company' : 'companies'} in this view</span><span>Funding details shown only when supported by a source</span></div>
      {filtered.length
        ? <motion.div layout className="discovery-startup-grid" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {filtered.map((startup, index) => <StartupCard key={startup.slug} startup={startup} index={index} onDetails={openDetails}/>)}
          </AnimatePresence>
        </motion.div>
        : <div className="discovery-empty-state"><Search size={20}/><h3>No matching startups</h3><p>Try a different search or broaden your filters. Categories without a company in this index are left empty rather than filled with unrelated listings.</p><button type="button" onClick={clearFilters}>Reset search and filters <ArrowRight size={14}/></button></div>}
      <p className="discovery-provenance-note">This curated index is a starting point, not a complete census. Founding years, headquarters and founder relationships are linked to company and reference sources; unverified funding data is intentionally omitted.</p>
    </motion.section>

    <motion.section className="discovery-founder-stories" aria-labelledby="founder-stories-title" initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: shouldReduceMotion ? 0 : 0.55 }}>
      <div className="discovery-founder-stories-inner">
        <div className="discovery-section-heading">
          <div><span className="eyebrow">02 — PEOPLE BEHIND THE PROGRESS</span><h2 id="founder-stories-title">Meet the Minds Behind<br/><em>India's Biggest Ideas.</em></h2></div>
          <p>Behind every breakthrough is a founder with a vision. Explore the people turning ambitious ideas into India's next big businesses.</p>
        </div>
        <div className="discovery-story-rail-controls" aria-label="Founder story navigation">
          <button type="button" onClick={() => moveFounderStory(-1)} aria-label="Previous founder story"><ArrowRight size={16} className="reverse-arrow"/></button>
          <button type="button" onClick={() => moveFounderStory(1)} aria-label="Next founder story"><ArrowRight size={16}/></button>
        </div>
        <div
          className="discovery-story-grid"
          ref={storyRailRef}
          onPointerDown={startStoryDrag}
          onPointerMove={moveStoryDrag}
          onPointerUp={endStoryDrag}
          onPointerCancel={endStoryDrag}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setStoryPaused(true);
          }}
          onPointerLeave={() => setStoryPaused(false)}
          onFocusCapture={() => setStoryPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setStoryPaused(false);
          }}
          onClickCapture={(event) => {
            if (didStoryDragRef.current) {
              event.preventDefault();
              event.stopPropagation();
              didStoryDragRef.current = false;
            }
          }}
          role="region"
          aria-roledescription="carousel"
          aria-label="Founder stories"
          aria-live="off"
        >
          <motion.div className="discovery-story-track" ref={storyTrackRef} style={{ x: storyTrackX }}>
            {repeatedFounderStories.map((founder, index) => {
              const copy = Math.floor(index / founderStories.length);
              return <FounderStoryCard
                key={`${copy}-${founder.name}`}
                founder={founder}
                index={index % founderStories.length}
                duplicate={copy !== 1}
                onStory={openStory}
              />;
            })}
          </motion.div>
        </div>
      </div>
    </motion.section>

    <motion.section className="discovery-ecosystem section" aria-labelledby="ecosystem-title" initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: shouldReduceMotion ? 0 : 0.55 }}>
      <div className="discovery-section-heading">
        <div><span className="eyebrow">03 — INDIA'S STARTUP GEOGRAPHY</span><h2 id="ecosystem-title">Built across<br/><em>many Indias.</em></h2></div>
        <p>Explore the startup hubs shaping India's ecosystem. Counts below reflect only headquarters present in this 20-company index, not the size of each city's ecosystem.</p>
      </div>
      <div className="discovery-hub-panel">
        <div className="discovery-hub-intro"><span className="eyebrow">CITY INDEX · DIRECTORY COVERAGE</span><h3>Where this index<br/>is building its map.</h3><p>Choose a hub to see matching company profiles. An empty city means none of the listed companies report headquarters there in this index.</p></div>
        <div className="discovery-hub-list">{ecosystemHubs.map((hub) => {
          const matches = indianStartups.filter((startup) => hub.matches.includes(startup.city));
          return <button type="button" key={hub.name} onClick={() => {
            setCity(matches.length ? hub.name : 'all');
            document.getElementById('startup-directory')?.scrollIntoView({ behavior: 'smooth' });
            setCategory('All Startups');
            setYear('all');
            setFunding('all');
            setQuery(matches.length ? '' : hub.name);
          }}>
            <span><b>{hub.name}</b><small>{hub.region}</small></span><i>{matches.length.toString().padStart(2, '0')} {matches.length === 1 ? 'company' : 'companies'}</i><ArrowUpRight size={15}/>
          </button>;
        })}</div>
      </div>
      <div className="discovery-ecosystem-foot"><span>HEADQUARTERS ONLY · NOT AN ECOSYSTEM RANKING</span><a href="#startup-directory">Explore all companies <ArrowRight size={14}/></a></div>
    </motion.section>

    <motion.section className="discovery-bottom-cta" initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: shouldReduceMotion ? 0 : 0.55 }}>
      <span className="eyebrow">THE NEXT IDEA COULD BE YOURS</span>
      <h2>Start with a question.<br/><em>Build what comes next.</em></h2>
      <p>Explore the founders, ideas and practical resources that make India's startup ecosystem move.</p>
      <a href="#startup-directory">Return to the startup directory <ArrowRight size={15}/></a>
    </motion.section>

    <AnimatePresence mode="wait">
      {(selectedStartup || selectedStory) && <StartupDetails key={selectedStartup?.slug || selectedStory?.name} startup={selectedStartup} founderStory={selectedStory} onClose={closeDetails}/>}
    </AnimatePresence>
  </motion.div>;
}
