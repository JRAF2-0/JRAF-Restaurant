import SmartImage from './SmartImage.jsx';

export default function CartItem({
  line,
  onIncrease,
  onDecrease,
  onRemove,
  removeLabel = 'Remove',
  eachLabel = 'each',
}) {
  const subtotal = line.unitPrice * line.quantity;
  const customSummary = [
    line.variant?.label,
    ...(line.addons || []).map((a) => a.label),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="group flex gap-3 rounded-xl bg-white p-3 ring-1 ring-ink-100 transition hover:ring-ink-200 animate-fade-in">
      <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-50">
        <SmartImage
          src={line.image}
          alt={line.name}
          className="h-full w-full object-contain p-1.5"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="truncate text-sm font-semibold text-ink-900">
            {line.name}
          </h4>
          <span className="tnum text-sm font-bold text-ink-900">
            ₱{subtotal}
          </span>
        </div>

        {customSummary && (
          <p className="line-clamp-2 text-[11px] leading-snug text-ink-600">
            {customSummary}
          </p>
        )}
        {line.notes && (
          <p className="mt-0.5 line-clamp-2 text-[11px] italic text-ink-400">
            "{line.notes}"
          </p>
        )}
        <p className="tnum mt-0.5 text-xs text-ink-400">
          ₱{line.unitPrice} {eachLabel}
        </p>

        <div className="mt-2 flex items-center justify-between">
          <div className="inline-flex items-center rounded-full bg-ink-50 ring-1 ring-ink-100">
            <button
              onClick={() => onDecrease(line.lineId)}
              aria-label="Decrease"
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink-600 transition hover:bg-white hover:text-ink-900 active:scale-90"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 7h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
            <span className="tnum w-6 text-center text-sm font-semibold text-ink-900">
              {line.quantity}
            </span>
            <button
              onClick={() => onIncrease(line.lineId)}
              aria-label="Increase"
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink-600 transition hover:bg-white hover:text-ink-900 active:scale-90"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 3v8M3 7h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <button
            onClick={() => onRemove(line.lineId)}
            className="text-xs font-medium text-ink-400 underline-offset-2 transition hover:text-accent hover:underline"
          >
            {removeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
