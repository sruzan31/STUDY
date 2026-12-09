import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, BriefcaseBusiness, Building2, Compass, Search, UserCheck, Users, WalletCards, X,
} from 'lucide-react';
import { startups } from '../data/startups.js';
import { investors } from '../data/investors.js';
import { founders } from '../data/founders.js';
import { experts } from '../data/experts.js';
import { opportunities } from '../data/opportunities.js';
import { insights } from '../data/insights.js';

const entityTypes = [
  { id: 'all', label: 'All' },
  { id: 'startup', label: 'Startups' },
  { id: 'investor', label: 'Investors' },
  { id: 'founder', label: 'Founders' },
  { id: 'expert', label: 'Mentors' },
  { id: 'opportunity', label: 'Opportunities' },
  { id: 'insight', label: 'Insights' },
];

export default function GlobalSearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setTypeFilter('all');
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
        else window.dispatchEvent(new CustomEvent('studlyf:open-search'));
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const index = useMemo(() => {
    const items = [];
    startups.forEach((s) => items.push({
      id: `st-${s.id}`,
      type: 'startup',
      title: s.name,
      subtitle: `${s.industry} · ${s.headquarters || s.city || 'India'} · ${s.stage}`,
      keywords: `${s.name} ${s.industry} ${s.description} ${s.headquarters} ${(s.categories || []).join(' ')}`,
      to: `/startups/${s.slug || s.id}`,
      icon: Building2,
    }));
    investors.forEach((inv) => items.push({
      id: `inv-${inv.id}`,
      type: 'investor',
      title: inv.name,
      subtitle: `${inv.firm || inv.type} · ${inv.location} · ${(inv.stages || []).join(', ')}`,
      keywords: `${inv.name} ${inv.firm} ${inv.type} ${inv.thesis} ${inv.location} ${(inv.sectors || []).join(' ')}`,
      to: `/investors/${inv.slug || inv.id}`,
      icon: WalletCards,
    }));
    founders.forEach((f) => items.push({
      id: `fnd-${f.id}`,
      type: 'founder',
      title: f.name,
      subtitle: `${f.role} at ${f.company} · ${f.location}`,
      keywords: `${f.name} ${f.company} ${f.role} ${f.sector} ${f.location}`,
      to: `/founders/${f.slug || f.id}`,
      icon: Users,
    }));
    experts.forEach((ex) => items.push({
      id: `exp-${ex.id}`,
      type: 'expert',
      title: ex.name,
      subtitle: `${ex.role} · ${ex.domain} · ${ex.location}`,
      keywords: `${ex.name} ${ex.role} ${ex.domain} ${ex.location}`,
      to: `/experts/${ex.slug || ex.id}`,
      icon: UserCheck,
    }));
    opportunities.forEach((op) => items.push({
      id: `opp-${op.id}`,
      type: 'opportunity',
      title: op.title,
      subtitle: `${op.organisation} · ${op.category} · ${op.location}`,
      keywords: `${op.title} ${op.organisation} ${op.category} ${op.description} ${op.location}`,
      to: op.category === 'Grants' || op.category === 'Funding' ? '/funding' : '/opportunities',
      icon: BriefcaseBusiness,
    }));
    insights.forEach((ins) => items.push({
      id: `ins-${ins.id}`,
      type: 'insight',
      title: ins.title,
      subtitle: `${ins.category} · ${ins.readTime}`,
      keywords: `${ins.title} ${ins.category} ${ins.summary}`,
      to: `/insights/${ins.id}`,
      icon: BookOpen,
    }));
    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return index
      .filter((item) => typeFilter === 'all' || item.type === typeFilter)
      .filter((item) => !q || item.keywords.toLowerCase().includes(q))
      .slice(0, 14);
  }, [index, query, typeFilter]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global ecosystem search"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(15, 23, 42, 0.48)',
        backdropFilter: 'blur(4px)',
        display: 'grid',
        placeItems: 'start center',
        padding: '72px 16px 24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(720px, 100%)',
          background: 'var(--bg-primary)',
          borderRadius: 16,
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-md)',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <Search size={18} color="var(--text-secondary)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search startups, investors, founders, funding programs, jobs, or case studies…"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 15,
              color: 'var(--navy)',
              background: 'transparent',
            }}
          />
          <button
            type="button"
            className="sl-icon-btn"
            style={{ width: 32, height: 32 }}
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '10px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          {entityTypes.map((et) => (
            <button
              key={et.id}
              type="button"
              className={`sl-filter-pill ${typeFilter === et.id ? 'active' : ''}`}
              style={{ padding: '4px 11px', fontSize: 12 }}
              onClick={() => setTypeFilter(et.id)}
            >
              {et.label}
            </button>
          ))}
        </div>

        <div style={{ maxHeight: '55vh', overflowY: 'auto', padding: 8 }}>
          {results.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
              No matching records found for “{query}”. Try searching by industry, city, or company name.
            </div>
          ) : (
            results.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(item.to);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    border: 'none',
                    borderRadius: 10,
                    background: 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--soft-blue)', color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={16} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>{item.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.subtitle}
                    </div>
                  </div>
                  <span className="sl-tag" style={{ fontSize: 11, textTransform: 'capitalize' }}>{item.type}</span>
                  <ArrowRight size={14} color="var(--text-secondary)" />
                </button>
              );
            })
          )}
        </div>

        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
          <span>Press Esc to close · Cmd/Ctrl+K anytime</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(query.trim() ? `/discover?q=${encodeURIComponent(query.trim())}` : '/discover');
            }}
            style={{ border: 'none', background: 'none', color: 'var(--blue)', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
          >
            <Compass size={13} /> Open full Discover directory
          </button>
        </div>
      </div>
    </div>
  );
}
