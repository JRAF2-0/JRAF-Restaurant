import { useState } from 'react';

export default function JrafLogo({ size = 40, className = '' }) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <span
        className={`flex items-center justify-center rounded-full bg-accent text-white shadow-pop ring-2 ring-accent-deep ${className}`}
        style={{ width: size, height: size }}
        aria-label="JRAF"
      >
        <span
          className="font-display font-extrabold text-gold"
          style={{ fontSize: size * 0.42 }}
        >
          J
        </span>
      </span>
    );
  }

  return (
    <picture>
      <source srcSet="/images/jraf-logo.webp" type="image/webp" />
      <img
        src="/images/jraf-logo.png"
        alt="JRAF"
        onError={() => setErrored(true)}
        className={`rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    </picture>
  );
}
