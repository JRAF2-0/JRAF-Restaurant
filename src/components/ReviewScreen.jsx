import { useState } from 'react';
import { paymentMethods } from '../data/customizations.js';
import { t } from '../i18n.js';
import { sound } from '../sound.js';
import JrafLogo from './JrafLogo.jsx';
import SmartImage from './SmartImage.jsx';

export default function ReviewScreen({
  cart,
  totals,
  orderType,
  promo,
  lang,
  onBack,
  onConfirm,
}) {
  const [selectedPayment, setSelectedPayment] = useState('cash');

  const handleSelect = (id) => {
    sound.tick();
    setSelectedPayment(id);
  };

  return (
    <div className="flex h-screen flex-col bg-ink-50">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-ink-100 bg-white px-6 py-4">
        <div className="flex items-center gap-3">
          <JrafLogo size={36} className="ring-2 ring-accent/40" />
          <div>
            <p className="font-display text-base font-extrabold tracking-tight text-ink-900">
              JRAF
            </p>
            <p className="text-[11px] text-ink-400">
              {orderType === 'dine-in' ? t(lang, 'dineIn') : t(lang, 'takeOut')}
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="rounded-full bg-ink-50 px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-ink-100"
        >
          {t(lang, 'backToMenu')}
        </button>
      </header>

      {/* Body */}
      <div className="scroll-clean flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-6 py-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-400">
            {t(lang, 'step1').replace('1', '2')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            {t(lang, 'reviewTitle')}
          </h1>
          <p className="mt-2 text-sm text-ink-600">{t(lang, 'reviewSub')}</p>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Left — items */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-ink-900">
                  {t(lang, 'yourItems')}{' '}
                  <span className="text-ink-400">({totals.itemCount})</span>
                </h2>
                <button
                  onClick={onBack}
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  {t(lang, 'edit')}
                </button>
              </div>

              <ul className="divide-y divide-ink-100 rounded-2xl bg-white ring-1 ring-ink-100">
                {cart.map((line) => {
                  const customSummary = [
                    line.variant?.label,
                    ...(line.addons || []).map((a) => a.label),
                  ]
                    .filter(Boolean)
                    .join(' · ');
                  return (
                    <li key={line.lineId} className="flex gap-4 p-4">
                      <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-50">
                        <SmartImage
                          src={line.image}
                          alt=""
                          className="h-full w-full object-contain p-1.5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink-900">
                              <span className="tnum mr-1.5 text-ink-400">
                                ×{line.quantity}
                              </span>
                              {line.name}
                            </p>
                            {customSummary && (
                              <p className="line-clamp-2 text-xs text-ink-600">
                                {customSummary}
                              </p>
                            )}
                            {line.notes && (
                              <p className="mt-0.5 line-clamp-2 text-xs italic text-ink-400">
                                "{line.notes}"
                              </p>
                            )}
                          </div>
                          <span className="tnum text-sm font-bold text-ink-900">
                            ₱{line.unitPrice * line.quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Payment method picker */}
              <div className="mt-8">
                <h2 className="font-display text-base font-bold text-ink-900">
                  {t(lang, 'paymentMethod')}
                </h2>
                <p className="mt-0.5 text-sm text-ink-400">
                  {t(lang, 'paymentMethodSub')}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {paymentMethods.map((p) => {
                    const active = selectedPayment === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleSelect(p.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                          active
                            ? 'border-accent bg-accent/5'
                            : 'border-ink-100 bg-white hover:border-ink-200'
                        }`}
                      >
                        <PaymentIcon id={p.id} active={active} />
                        <div>
                          <p className="font-display text-sm font-extrabold text-ink-900">
                            {p.label}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-ink-400">
                            {p.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Right — totals */}
            <aside>
              <div className="sticky top-6 rounded-2xl bg-white p-5 shadow-card ring-1 ring-ink-100">
                <h3 className="font-display text-base font-bold text-ink-900">
                  {t(lang, 'total')}
                </h3>
                <dl className="mt-4 space-y-2 text-sm">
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
                  <div className="flex items-baseline justify-between border-t border-dashed border-ink-200 pt-3">
                    <dt className="font-semibold text-ink-900">
                      {t(lang, 'total')}
                    </dt>
                    <dd className="tnum font-display text-2xl font-extrabold text-ink-900">
                      ₱{totals.total}
                    </dd>
                  </div>
                </dl>

                <button
                  onClick={() => onConfirm(selectedPayment)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-4 text-sm font-bold text-white shadow-pop transition hover:bg-accent-dark active:scale-[0.99]"
                >
                  {t(lang, 'confirmAndPay')} · ₱{totals.total}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-ink-400">
                  {paymentMethods.find((p) => p.id === selectedPayment)?.sub}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentIcon({ id, active }) {
  const baseClasses = `flex h-10 w-10 items-center justify-center rounded-xl text-white font-extrabold tracking-tight ${active ? 'shadow-pop' : ''}`;
  if (id === 'cash') {
    return (
      <span className={`${baseClasses} bg-emerald-600`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2.5" y="6" width="19" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      </span>
    );
  }
  if (id === 'card') {
    return (
      <span className={`${baseClasses} bg-sky-700`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <path d="M2.5 10h19" />
        </svg>
      </span>
    );
  }
  if (id === 'gcash') {
    return (
      <span className={`${baseClasses} bg-blue-600 text-[10px]`}>GCash</span>
    );
  }
  return (
    <span className={`${baseClasses} bg-emerald-500 text-[11px]`}>Maya</span>
  );
}
