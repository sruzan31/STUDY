import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const globalLeaders = [
  { name: 'OpenAI', slug: 'openai', domain: 'https://openai.com' },
  { name: 'Google', slug: 'google', domain: 'https://about.google' },
  { name: 'Microsoft', slug: 'microsoft', domain: 'https://www.microsoft.com' },
  { name: 'Airbnb', slug: 'airbnb', domain: 'https://www.airbnb.com' },
  { name: 'Stripe', slug: 'stripe', domain: 'https://stripe.com' },
  { name: 'Coinbase', slug: 'coinbase', domain: 'https://www.coinbase.com' },
  { name: 'DoorDash', slug: 'doordash', domain: 'https://www.doordash.com' },
  { name: 'Scale AI', slug: null, domain: 'https://scale.com' },
  { name: 'Dropbox', slug: 'dropbox', domain: 'https://www.dropbox.com' },
  { name: 'Reddit', slug: 'reddit', domain: 'https://www.reddit.com' },
  { name: 'Instacart', slug: 'instacart', domain: 'https://www.instacart.com' },
  { name: 'GitLab', slug: 'gitlab', domain: 'https://about.gitlab.com' },
  { name: 'Kalshi', slug: null, domain: 'https://kalshi.com' },
  { name: 'Replit', slug: 'replit', domain: 'https://replit.com' },
  { name: 'Twitch', slug: 'twitch', domain: 'https://www.twitch.tv' },
];

function GlobalLogoTile({ item }) {
  const [useFavicon, setUseFavicon] = useState(!item.slug);
  const src = useFavicon
    ? `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(item.domain)}&sz=128`
    : `https://cdn.simpleicons.org/${item.slug}/171A24`;

  return (
    <a
      href={item.domain}
      target="_blank"
      rel="noreferrer"
      className="sl-global-logo-item"
      title={`${item.name} — Global Technology Leader`}
    >
      <img
        src={src}
        alt={`${item.name} logo`}
        loading="lazy"
        onError={() => {
          if (!useFavicon) setUseFavicon(true);
        }}
      />
      <span>{item.name}</span>
    </a>
  );
}

export default function GlobalLogoMarquee() {
  const shouldReduceMotion = useReducedMotion();
  const loop = [...globalLeaders, ...globalLeaders];

  return (
    <section className="sl-global-strip-section" aria-label="Global Technology Leaders Inspiration">
      <div className="sl-container" style={{ marginBottom: 16, textAlign: 'center' }}>
        <span className="sl-mono" style={{ fontSize: 11.5, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.06em' }}>
          Global Technology Leaders · Ecosystem Inspiration (Separate from Indian Startups)
        </span>
      </div>
      <div className="sl-marquee-viewport">
        <div className={`sl-marquee-track ${shouldReduceMotion ? 'static' : ''}`} style={{ animationDuration: '42s' }}>
          {loop.map((item, idx) => (
            <GlobalLogoTile key={`${item.name}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
