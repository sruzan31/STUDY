import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const cylinderPanels = [
  { id: 'zerodha', src: '/images/founders/nithin-kamath.jpg', title: 'Nithin Kamath', subtitle: 'Zerodha · Bengaluru', href: '/startups/zerodha' },
  { id: 'razorpay', src: '/images/founders/shashank-kumar.png', title: 'Shashank Kumar', subtitle: 'Razorpay · FinTech', href: '/startups/razorpay' },
  { id: 'postman', src: '/images/founders/postman-founders.jpg', title: 'Postman Founders', subtitle: 'API Platform · Bengaluru', href: '/startups/postman' },
  { id: 'zoho-hq', src: '/images/offices/zoho-chennai-hq.jpg', title: 'Zoho Campus', subtitle: 'Global SaaS · Chennai', href: '/startups/zoho' },
  { id: 'meesho', src: '/images/founders/vidit-aatrey.webp', title: 'Vidit Aatrey', subtitle: 'Meesho · Bengaluru', href: '/startups/meesho' },
  { id: 'agnikul', src: '/images/founders/srinath-ravichandran.webp', title: 'Srinath Ravichandran', subtitle: 'Agnikul Cosmos · SpaceTech', href: '/startups/agnikul-cosmos' },
  { id: 'razorpay-office', src: '/images/offices/razorpay-office.jpg', title: 'Razorpay Workspace', subtitle: 'Startup Office · Bengaluru', href: '/startups/razorpay' },
  { id: 'cred', src: '/images/founders/kunal-shah.jpg', title: 'Kunal Shah', subtitle: 'CRED · FinTech', href: '/startups/cred' },
  { id: 'ather', src: '/images/founders/tarun-mehta.jpg', title: 'Tarun Mehta', subtitle: 'Ather Energy · EV Mobility', href: '/startups/ather-energy' },
  { id: 'conclave', src: '/images/homepage/startup-conclave.jpg', title: 'Startup Conclave', subtitle: 'Indian Innovation Event', href: '/discover' },
];

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

export default function OrbitGallery3D() {
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef(null);
  const cylinderRef = useRef(null);
  const panelRefs = useRef([]);
  const angleRef = useRef(0);
  const pausedRef = useRef(false);
  const snapDeltaRef = useRef(0);
  const dragRef = useRef(null);
  const [radius, setRadius] = useState(340);
  const [activeItem, setActiveItem] = useState(cylinderPanels[0]);

  // Responsive cylinder radius without turning mobile into a 2D strip
  useEffect(() => {
    const updateRadius = () => {
      const w = stageRef.current?.clientWidth || window.innerWidth;
      if (w < 640) setRadius(165);
      else if (w < 1024) setRadius(250);
      else setRadius(340);
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  // Single 60 FPS requestAnimationFrame loop rotating the entire 3D cylinder
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastFrontIdx = 0;
    const count = cylinderPanels.length;
    const stepAngle = 360 / count;

    const tick = (now) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!document.hidden) {
        if (Math.abs(snapDeltaRef.current) > 0.08) {
          const step = snapDeltaRef.current * Math.min(1, dt * 0.0085);
          angleRef.current += step;
          snapDeltaRef.current -= step;
        } else {
          snapDeltaRef.current = 0;
          if (!shouldReduceMotion && !pausedRef.current && !dragRef.current) {
            angleRef.current += dt * 0.009; // Smooth, slow cinematic rotation (~9 deg/s)
          }
        }
      }

      if (cylinderRef.current) {
        cylinderRef.current.style.transform = `rotateX(-9deg) rotateY(${angleRef.current.toFixed(2)}deg)`;
      }

      // Subtle depth-based opacity & front-item tracking
      let bestCos = -2;
      let frontIdx = 0;
      for (let i = 0; i < count; i++) {
        const rad = ((angleRef.current + i * stepAngle) * Math.PI) / 180;
        const cos = Math.cos(rad);
        const depth = (cos + 1) / 2; // 1 = front, 0 = rear
        const el = panelRefs.current[i];
        if (el) {
          el.style.opacity = (0.35 + depth * 0.65).toFixed(3);
        }
        if (cos > bestCos) {
          bestCos = cos;
          frontIdx = i;
        }
      }

      if (frontIdx !== lastFrontIdx) {
        lastFrontIdx = frontIdx;
        setActiveItem(cylinderPanels[frontIdx]);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldReduceMotion]);

  const bringToFront = (idx) => {
    const stepAngle = 360 / cylinderPanels.length;
    const currentTheta = angleRef.current + idx * stepAngle;
    snapDeltaRef.current = -normalizeAngle(currentTheta);
  };

  const onPointerDown = (e) => {
    dragRef.current = {
      startX: e.clientX,
      startAngle: angleRef.current,
      moved: false,
    };
    snapDeltaRef.current = 0;
  };

  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 5) dragRef.current.moved = true;
    angleRef.current = dragRef.current.startAngle + dx * 0.3;
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const stepAngle = 360 / cylinderPanels.length;

  return (
    <section
      className="sl-orbit-section"
      aria-label="Inside India's Innovation Orbit"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; dragRef.current = null; }}
    >
      <div className="sl-container">
        <div style={{ textAlign: 'center', maxWidth: 660, marginInline: 'auto', marginBottom: 24 }}>
          <span className="sl-eyebrow">INDIA STARTUP ECOSYSTEM</span>
          <h2 style={{ fontSize: 'clamp(30px, 3.6vw, 44px)', lineHeight: 1.1 }}>
            Inside India’s Innovation Orbit
          </h2>
          <p style={{ marginTop: 10, fontSize: 15.5 }}>
            Explore the founders, innovators, and workspaces shaping India’s startup ecosystem.
          </p>
        </div>

        <div
          ref={stageRef}
          className="sl-orbit-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div ref={cylinderRef} className="sl-orbit-cylinder">
            {cylinderPanels.map((item, idx) => (
              <button
                key={item.id}
                ref={(el) => { panelRefs.current[idx] = el; }}
                type="button"
                className="sl-orbit-panel"
                style={{
                  transform: `rotateY(${idx * stepAngle}deg) translateZ(${radius}px)`,
                }}
                aria-label={`Focus ${item.title} — ${item.subtitle}`}
                onClick={() => {
                  if (!dragRef.current?.moved) bringToFront(idx);
                }}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading={idx < 4 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                />
                <span className="sl-orbit-panel-label">
                  <b>{item.title}</b>
                  <small>{item.subtitle}</small>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
          <Link to={activeItem.href} className="sl-orbit-active-pill">
            <span className="sl-mono" style={{ color: 'var(--blue)', fontWeight: 600 }}>{activeItem.title}</span>
            <span style={{ color: 'var(--text-secondary)' }}>· {activeItem.subtitle}</span>
            <ArrowRight size={14} color="var(--blue)" />
          </Link>
        </div>
      </div>
    </section>
  );
}
