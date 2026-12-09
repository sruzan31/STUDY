import { useState } from 'react';
import { hasSourcedMediaRights } from './media-registry.js';

export default function SourcedImage({
  src,
  alt,
  sourceUrl,
  license,
  permission,
  reviewedAt,
  fallback = null,
  className = '',
  loading = 'lazy',
}) {
  const [unavailable, setUnavailable] = useState(false);
  if (unavailable || !hasSourcedMediaRights({ url: src, sourceUrl, license, permission, reviewedAt })) {
    return fallback;
  }
  return <img
    className={className}
    src={src}
    alt={alt}
    loading={loading}
    onError={() => setUnavailable(true)}
  />;
}
