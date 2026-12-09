const variants = new Set(['map', 'founder', 'investor', 'workspace', 'product', 'research', 'journey']);

export default function EcosystemArtwork({ variant = 'map', label = 'India startup ecosystem' }) {
  const safeVariant = variants.has(variant) ? variant : 'map';
  return <div
    className={`ecosystem-art ecosystem-art--${safeVariant}`}
    role="img"
    aria-label={`Abstract STUDY LIFE illustration for ${label}; not a photograph or depiction of a specific person or company.`}
  >
    <span className="ecosystem-art-kicker">STUDY LIFE <i>/</i> ECOSYSTEM</span>
    <span className="ecosystem-art-index" aria-hidden="true">01</span>
    <span className="ecosystem-art-orbit ecosystem-art-orbit-one" aria-hidden="true" />
    <span className="ecosystem-art-orbit ecosystem-art-orbit-two" aria-hidden="true" />
    <span className="ecosystem-art-node ecosystem-art-node-one" aria-hidden="true" />
    <span className="ecosystem-art-node ecosystem-art-node-two" aria-hidden="true" />
    <strong>{label}</strong>
    <span className="ecosystem-art-caption">ORIGINAL ABSTRACT ILLUSTRATION · NOT PHOTOGRAPHY</span>
  </div>;
}
