import { t } from '../i18n.js';
import { sound } from '../sound.js';
import SmartImage from './SmartImage.jsx';

const tagStyles = {
  Bestseller: 'bg-amber-100 text-amber-800 ring-amber-200',
  Popular: 'bg-rose-100 text-rose-800 ring-rose-200',
  New: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
};

export default function ProductCard({
  product,
  onTap,
  quantityInCart = 0,
  lang = 'en',
}) {
  const isSoldOut = product.stock === 'soldout';
  const isLow = product.stock === 'low';

  const handleTap = () => {
    if (isSoldOut) {
      sound.warn();
      return;
    }
    onTap(product);
  };

  const ariaLabel = isSoldOut
    ? `${product.name} — ${t(lang, 'soldOut')}`
    : `${product.name} · ₱${product.price} · ${t(lang, 'customize')}`;

  return (
    <button
      onClick={handleTap}
      disabled={isSoldOut}
      aria-label={ariaLabel}
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white text-left shadow-card ring-1 ring-ink-100 transition duration-200 ${
        isSoldOut
          ? 'cursor-not-allowed opacity-60'
          : 'hover:-translate-y-0.5 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'
      }`}
    >
      {quantityInCart > 0 && !isSoldOut && (
        <span className="absolute right-3 top-3 z-10 flex h-7 min-w-[28px] items-center justify-center rounded-full bg-accent px-2 text-xs font-bold text-white shadow-pop">
          {quantityInCart}
        </span>
      )}

      {product.tag && !isSoldOut && (
        <span
          className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1 ${tagStyles[product.tag] || tagStyles.New}`}
        >
          {product.tag}
        </span>
      )}

      {isLow && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-orange-800 ring-1 ring-orange-200">
          {product.stockLeft
            ? t(lang, 'onlyXLeft', { n: product.stockLeft })
            : t(lang, 'almostOut')}
        </span>
      )}

      <div className="relative aspect-square overflow-hidden bg-ink-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(0,0,0,0.06),transparent_60%)]" />
        <SmartImage
          src={product.image}
          alt={product.name}
          className={`absolute inset-0 h-full w-full object-contain p-6 transition-transform duration-300 ${
            isSoldOut ? 'grayscale' : 'group-hover:scale-105'
          }`}
        />
        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink-900 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
              {t(lang, 'soldOut')}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-display text-base font-bold leading-tight text-ink-900">
          {product.name}
        </h3>
        <p className="line-clamp-1 text-xs text-ink-400">
          {product.description}
        </p>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="tnum text-lg font-bold text-ink-900">
            ₱{product.price}
          </span>
          {!isSoldOut && (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-base font-semibold text-white transition group-hover:bg-accent">
              +
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
