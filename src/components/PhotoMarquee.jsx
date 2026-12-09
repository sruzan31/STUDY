import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

const trackOne = [
  { src: '/images/founders/nithin-kamath.jpg', name: 'Nithin Kamath', company: 'Zerodha', meta: 'FinTech · Bengaluru', href: '/founders/nithin-kamath', wide: false },
  { src: '/images/founders/postman-founders.jpg', name: 'Abhinav Asthana & Team', company: 'Postman', meta: 'SaaS · Bengaluru', href: '/startups/postman', wide: true },
  { src: '/images/founders/shashank-kumar.png', name: 'Shashank Kumar', company: 'Razorpay', meta: 'FinTech · Bengaluru', href: '/founders/shashank-kumar', wide: false },
  { src: '/images/offices/zoho-chennai-hq.jpg', name: 'Zoho Campus', company: 'Zoho Corporation', meta: 'Enterprise SaaS · Chennai', href: '/startups/zoho', wide: true },
  { src: '/images/founders/vidit-aatrey.webp', name: 'Vidit Aatrey', company: 'Meesho', meta: 'E-commerce · Bengaluru', href: '/founders/vidit-aatrey', wide: false },
  { src: '/images/founders/tarun-mehta.jpg', name: 'Tarun Mehta', company: 'Ather Energy', meta: 'Mobility & EV · Bengaluru', href: '/founders/tarun-mehta', wide: false },
  { src: '/images/startup-products/ather-450.webp', name: 'Ather 450 Series', company: 'Ather Energy', meta: 'Electric Vehicles · Bengaluru', href: '/startups/ather-energy', wide: true },
  { src: '/images/founders/kunal-shah.jpg', name: 'Kunal Shah', company: 'CRED', meta: 'FinTech · Bengaluru', href: '/founders/kunal-shah', wide: false },
];

const trackTwo = [
  { src: '/images/offices/razorpay-office.jpg', name: 'Razorpay Workspace', company: 'Razorpay', meta: 'FinTech · Bengaluru', href: '/startups/razorpay', wide: true },
  { src: '/images/founders/srinath-ravichandran.webp', name: 'Srinath Ravichandran', company: 'Agnikul Cosmos', meta: 'SpaceTech · Chennai', href: '/founders/srinath-ravichandran', wide: false },
  { src: '/images/founders/peyush-bansal.jpg', name: 'Peyush Bansal', company: 'Lenskart', meta: 'Omnichannel · Gurugram', href: '/founders/peyush-bansal', wide: false },
  { src: '/images/homepage/startup-conclave.jpg', name: 'Startup Conclave', company: 'Ecosystem Event', meta: 'Innovation · Hyderabad', href: '/opportunities', wide: true },
  { src: '/images/founders/aman-gupta.jpg', name: 'Aman Gupta', company: 'boAt', meta: 'Consumer Tech · New Delhi', href: '/founders/aman-gupta', wide: false },
  { src: '/images/founders/alakh-pandey.webp', name: 'Alakh Pandey', company: 'Physics Wallah', meta: 'EdTech · Noida', href: '/founders/alakh-pandey', wide: false },
  { src: '/images/startup-teams/razorpay-leadership.png', name: 'Razorpay Leadership', company: 'Razorpay', meta: 'Founding Team · Bengaluru', href: '/startups/razorpay', wide: true },
  { src: '/images/founders/sachin-bansal.jpg', name: 'Sachin Bansal', company: 'Flipkart', meta: 'E-commerce · Bengaluru', href: '/founders/sachin-bansal', wide: false },
];

function MarqueeTrack({ items, reverse = false, reduced = false }) {
  const loop = [...items, ...items];
  return (
    <div className="sl-marquee-viewport">
      <div className={`sl-marquee-track ${reverse ? 'reverse' : ''} ${reduced ? 'static' : ''}`}>
        {loop.map((item, idx) => (
          <Link
            key={`${item.name}-${idx}`}
            to={item.href}
            className={`sl-marquee-card ${item.wide ? 'wide' : ''}`}
            aria-hidden={idx >= items.length || undefined}
            tabIndex={idx < items.length ? 0 : -1}
          >
            <img src={item.src} alt={`${item.name} — ${item.company}`} loading="lazy" decoding="async" />
            <div className="sl-marquee-caption">
              <b>{item.name}</b>
              <span>{item.company} · {item.meta}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function PhotoMarquee() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="sl-marquee-section" aria-label="Indian Founders and Startup Environments">
      <div className="sl-container" style={{ marginBottom: 28 }}>
        <div className="sl-section-head" style={{ marginBottom: 0 }}>
          <div>
            <span className="sl-eyebrow">Visual Ecosystem</span>
            <h2>Founders, Teams & Innovation Spaces Across India</h2>
            <p>
              Authentic photography of the entrepreneurs, engineering teams, offices, and events driving India’s startup momentum.
            </p>
          </div>
          <Link className="sl-btn sl-btn-secondary" to="/founders">
            Explore Founder Directory
          </Link>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <MarqueeTrack items={trackOne} reduced={shouldReduceMotion} />
        <MarqueeTrack items={trackTwo} reverse reduced={shouldReduceMotion} />
      </div>
    </section>
  );
}
