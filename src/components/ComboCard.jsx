import { t } from '../i18n.js';
import { sound } from '../sound.js';
import SmartImage from './SmartImage.jsx';

export default function ComboCard({
  combo,
  onTap,
  quantityInCart = 0,
  addLabel = 'Add',
  lang = 'en',
}) {
  const isSoldOut = combo.stock === 'soldout';

  const handleTap = () => {
    if (isSoldOut) {
      sound.warn();
      return;
    }
    onTap(combo);
  };

  const ariaLabel = isSoldOut
    ? `${combo.name} — ${combo.subtitle} — ${t(lang, 'soldOut')}`
    : `${combo.name} — ${combo.subtitle} · ₱${combo.price}`;

  return (
    <button
      onClick={handleTap}
      disabled={isSoldOut}
      aria-label={ariaLabel}
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-ink-900 to-ink-800 p-5 text-left text-white shadow-card-hover ring-1 ring-white/10 transition duration-200 ${
        isSoldOut
          ? 'cursor-not-allowed opacity-50'
          : 'hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'
      }`}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/30 blur-3xl" />

      <div className="relative flex items-start justify-between">
        <div className="flex flex-col gap-2">
          {!isSoldOut && (
            <span className="inline-flex w-fit rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {combo.tag}
            </span>
          )}
          {isSoldOut && (
            <span className="inline-flex w-fit rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-200">
              {t(lang, 'soldOut')}
            </span>
          )}
          <p className="text-xs font-medium uppercase tracking-widest text-ink-400">
            {combo.subtitle}
          </p>
          <h3 className="font-display text-2xl font-extrabold leading-tight">
            {combo.name}
          </h3>
        </div>
        {quantityInCart > 0 && !isSoldOut && (
          <span className="flex h-7 min-w-[28px] items-center justify-center rounded-full bg-accent px-2 text-xs font-bold text-white">
            {quantityInCart}
          </span>
        )}
      </div>

      <div className="relative mt-4 flex items-center gap-2">
        {combo.itemImages.map((src, i) => (
          <div
            key={i}
            className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/95 ring-1 ring-white/10"
          >
            <SmartImage
              src={src}
              alt=""
              className={`h-full w-full object-contain p-1.5 ${isSoldOut ? 'grayscale' : ''}`}
            />
          </div>
        ))}
      </div>

      <ul className="relative mt-4 space-y-1 text-sm text-ink-200">
        {combo.items.map((label) => (
          <li key={label} className="flex items-center gap-2">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              className="flex-shrink-0 text-emerald-400"
            >
              <path
                d="m3 7 3 3 5-6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {label}
          </li>
        ))}
      </ul>

      <div className="relative mt-5 flex items-end justify-between">
        <div>
          <p className="text-[11px] text-ink-400 line-through tnum">
            ₱{combo.originalPrice}
          </p>
          <p className="font-display tnum text-2xl font-extrabold text-white">
            ₱{combo.price}
          </p>
        </div>
        {!isSoldOut && (
          <span className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-ink-900 transition group-hover:bg-accent group-hover:text-white">
            {addLabel}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 3v8M3 7h8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
        )}
      </div>
    </button>
  );
}
