import { t } from '../i18n.js';
import SmartImage from './SmartImage.jsx';

export default function SuggestionStrip({ suggestions, onAdd, lang }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="rounded-xl border border-dashed border-ink-200 bg-gradient-to-br from-amber-50/60 to-white p-3">
      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-600">
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="text-gold-dark">
          <path
            d="M7 1.5 8.5 5l3.5.5-2.5 2.5L10 11 7 9.5 4 11l.5-3L2 5.5 5.5 5 7 1.5Z"
            fill="currentColor"
          />
        </svg>
        {t(lang, 'suggested')}
      </p>
      <div className="space-y-1.5">
        {suggestions.map((s) => (
          <button
            key={s.id}
            onClick={() => onAdd(s)}
            className="flex w-full items-center gap-2.5 rounded-lg bg-white px-2.5 py-2 text-left ring-1 ring-ink-100 transition hover:ring-accent"
          >
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-md bg-ink-50">
              <SmartImage
                src={s.image}
                alt=""
                className="h-full w-full object-contain p-1"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink-900">
                {s.name}
              </p>
              <p className="tnum text-[11px] text-ink-400">+₱{s.price}</p>
            </div>
            <span className="flex h-7 items-center rounded-full bg-ink-900 px-3 text-[11px] font-bold text-white transition group-hover:bg-accent">
              {t(lang, 'addSuggestion')}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
