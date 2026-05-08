import { paymentMethods } from '../data/customizations.js';
import { t } from '../i18n.js';
import JrafLogo from './JrafLogo.jsx';

export default function Receipt({
  cart,
  totals,
  orderNumber,
  orderType,
  paymentId,
  promo,
  lang,
  onDone,
}) {
  const paymentLabel =
    paymentMethods.find((p) => p.id === paymentId)?.label || 'Cash';
  const now = new Date();
  const date = now.toLocaleDateString();
  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="flex h-screen flex-col bg-ink-50">
      <div className="scroll-clean flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        <div className="mx-auto w-full max-w-md">
          {/* Hero */}
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="text-emerald-600"
                strokeWidth="2.5"
              >
                <path
                  d="m5 12 4 4 10-10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-ink-900">
              {t(lang, 'thankYou')}
            </h1>
            <p className="mt-1 text-sm text-ink-600">
              {t(lang, 'receiptSub')}
            </p>
          </div>

          {/* Ticket */}
          <div className="relative mt-7 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-ink-100">
            {/* Top */}
            <div className="bg-ink-900 px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <JrafLogo size={36} className="ring-2 ring-accent/40" />
                <div>
                  <p className="font-display text-sm font-extrabold">JRAF</p>
                  <p className="text-[11px] text-ink-400">{t(lang, 'branch')}</p>
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-400">
                    {t(lang, 'orderNumber')}
                  </p>
                  <p className="font-display tnum text-5xl font-extrabold leading-none text-white">
                    #{orderNumber}
                  </p>
                </div>
                <div className="text-right text-[11px] text-ink-200">
                  <p>
                    {date} · {time}
                  </p>
                  <p className="mt-0.5 font-semibold uppercase tracking-wider text-gold">
                    {orderType === 'dine-in'
                      ? t(lang, 'dineIn')
                      : t(lang, 'takeOut')}
                  </p>
                </div>
              </div>
            </div>

            {/* Perforation */}
            <div
              aria-hidden
              className="relative flex h-3 items-center bg-ink-900"
            >
              <span className="absolute -left-1.5 h-3 w-3 rounded-full bg-ink-50" />
              <span className="absolute -right-1.5 h-3 w-3 rounded-full bg-ink-50" />
              <span className="mx-auto block w-full border-t border-dashed border-white/20" />
            </div>

            {/* Items */}
            <ul className="divide-y divide-ink-100 px-6 py-4">
              {cart.map((line) => {
                const customSummary = [
                  line.variant?.label,
                  ...(line.addons || []).map((a) => a.label),
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <li key={line.lineId} className="py-2.5 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-ink-900">
                          <span className="tnum mr-1.5 text-ink-400">
                            ×{line.quantity}
                          </span>
                          {line.name}
                        </p>
                        {customSummary && (
                          <p className="text-[11px] leading-snug text-ink-600">
                            {customSummary}
                          </p>
                        )}
                        {line.notes && (
                          <p className="text-[11px] italic text-ink-400">
                            "{line.notes}"
                          </p>
                        )}
                      </div>
                      <span className="tnum text-sm font-semibold text-ink-900">
                        ₱{line.unitPrice * line.quantity}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Totals */}
            <div className="border-t border-dashed border-ink-200 px-6 py-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-600">
                  <dt>{t(lang, 'subtotal')}</dt>
                  <dd className="tnum">₱{totals.subtotal}</dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>
                      {t(lang, 'discount')}
                      {promo?.code && (
                        <span className="ml-1 text-[10px] font-bold uppercase tracking-wider opacity-70">
                          {promo.code}
                        </span>
                      )}
                    </dt>
                    <dd className="tnum">−₱{totals.discount}</dd>
                  </div>
                )}
                <div className="flex justify-between text-ink-600">
                  <dt>{t(lang, 'vat')}</dt>
                  <dd className="tnum">₱{totals.tax}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-dashed border-ink-200 pt-2">
                  <dt className="font-semibold text-ink-900">
                    {t(lang, 'total')}
                  </dt>
                  <dd className="tnum font-display text-xl font-extrabold text-ink-900">
                    ₱{totals.total}
                  </dd>
                </div>
              </dl>
              <div className="mt-3 flex items-center justify-between rounded-lg bg-ink-50 px-3 py-2 text-xs">
                <span className="text-ink-600">{t(lang, 'paidWith')}</span>
                <span className="font-semibold text-ink-900">
                  {paymentLabel}
                </span>
              </div>
            </div>

            {/* Wait time */}
            <div className="border-t border-ink-100 bg-gradient-to-br from-amber-50/70 to-white px-6 py-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-400">
                {t(lang, 'estWait')}
              </p>
              <p className="font-display text-2xl font-extrabold text-ink-900">
                8–10 <span className="text-base font-bold text-ink-600">{t(lang, 'minsShort')}</span>
              </p>
              <p className="mt-1 text-[11px] text-ink-600">
                {t(lang, 'pickupNote')}
              </p>
            </div>
          </div>

          <button
            onClick={onDone}
            className="mt-6 w-full rounded-xl bg-ink-900 py-4 text-sm font-bold text-white transition hover:bg-accent active:scale-[0.99]"
          >
            {t(lang, 'newOrder')}
          </button>
        </div>
      </div>
    </div>
  );
}
