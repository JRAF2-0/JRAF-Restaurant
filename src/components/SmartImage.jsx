import { useState } from 'react';

// Renders a <picture> with WebP + PNG fallback + graceful onError state.
// Pass a /images/foo.png path; this derives /images/foo.webp automatically.
export default function SmartImage({
  src,
  alt = '',
  className = '',
  loading = 'lazy',
  onLoad,
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-ink-100 text-ink-400 ${className}`}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="2" />
          <path d="m3 18 5-5 4 4 4-4 5 5" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  // Strip query string before deriving .webp path
  const [pathOnly, query = ''] = src.split('?');
  const webpSrc = pathOnly.replace(/\.png$/i, '.webp') + (query ? `?${query}` : '');

  return (
    <picture>
      <source srcSet={webpSrc} type="image/webp" />
      <img
        src={src}
        alt={alt}
        loading={loading}
        onError={() => setErrored(true)}
        onLoad={onLoad}
        className={className}
      />
    </picture>
  );
}
