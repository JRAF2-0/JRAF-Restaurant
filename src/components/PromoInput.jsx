import { useState } from 'react';
import { validatePromo, promoCodes } from '../data/customizations.js';
import { t } from '../i18n.js';
import { sound } from '../sound.js';

export default function PromoInput({ subtotal, applied, onApply, onRemove, lang }) {
  const [open, setOpen] = useState(!!applied);
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);

  const handleApply = (e) => {
    e?.preventDefault();
    const result = validatePromo(code, subtotal);
    if (!result.ok) {
      sound.warn();
      if (result.error === 'min') {
        setError(t(lang, 'promoMin', { n: result.minSubtotal }));
      } else {
        setError(t(lang, 'promoInvalid'));
      }
      return;
    }
    sound.tick();
    setError(null);
    onApply(result);
    setCode('');
  };

  if (applied) {
    return (
      <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 ring-1 ring-emerald-200">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path
                d="M3 7l3 3 5-6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {applied.code}
          </p>
          <p className="truncate text-[11px] text-emerald-800">
            {applied.label}
          </p>
        </div>
        <button
          onClick={() => {
            sound.tick();
            onRemove();
          }}
          className="text-[11px] font-semibold text-emerald-700 underline-offset-2 hover:underline"
        >
          {t(lang, 'promoRemove')}
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => {
          sound.tick();
          setOpen(true);
        }}
        className="flex w-full items-center justify-between rounded-lg bg-ink-50 px-3 py-2 text-xs font-semibold text-ink-600 transition hover:bg-ink-100"
      >
        <span className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M5.5 1.5h-3a1 1 0 0 0-1 1v3l8 8a1 1 0 0 0 1.4 0L13.5 11a1 1 0 0 0 0-1.4l-8-8Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="4.5" cy="4.5" r=".75" fill="currentColor" />
          </svg>
          {t(lang, 'promoTitle')}
        </span>
        <span className="text-ink-400">+</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleApply} className="space-y-1.5">
      <div className="flex gap-1.5">
        <input
          type="text"
          autoFocus
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          placeholder={t(lang, 'promoPlaceholder')}
          aria-label={t(lang, 'promoTitle')}
          className="flex-1 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink-900 placeholder:text-ink-400 placeholder:font-normal placeholder:tracking-normal focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={!code}
          className="rounded-lg bg-ink-900 px-3 text-xs font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-400"
        >
          {t(lang, 'promoApply')}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-accent">
          {error}
        </p>
      )}
      <p className="text-[10px] text-ink-400">
        Try:{' '}
        {Object.keys(promoCodes)
          .map((c) => c)
          .join(' · ')}
      </p>
    </form>
  );
}
