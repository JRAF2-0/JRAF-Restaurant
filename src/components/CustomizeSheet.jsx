import { useEffect, useMemo, useState } from 'react';
import { getCustomizationConfig, unitPrice } from '../data/customizations.js';
import { t } from '../i18n.js';
import { sound } from '../sound.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import SmartImage from './SmartImage.jsx';

export default function CustomizeSheet({ product, lang, onClose, onConfirm }) {
  const isCombo = !!product?.isCombo;
  const config = useMemo(
    () =>
      isCombo
        ? { variants: null, addons: [], allowNotes: true }
        : getCustomizationConfig(product.id),
    [product, isCombo]
  );

  const [variant, setVariant] = useState(
    config.variants?.[0] || null
  );
  const [addons, setAddons] = useState([]);
  const [notes, setNotes] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setVariant(config.variants?.[0] || null);
    setAddons([]);
    setNotes('');
    setQty(1);
  }, [product?.id, config]);

  const toggleAddon = (addon) => {
    setAddons((prev) =>
      prev.find((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const unit = unitPrice(product.price, variant, addons);
  const lineTotal = unit * qty;

  const handleConfirm = () => {
    sound.add();
    onConfirm({
      product,
      variant,
      addons,
      notes: notes.trim(),
      quantity: qty,
    });
  };

  const trapRef = useFocusTrap(true, onClose);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/60 backdrop-blur-sm sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
    >
      <div
        ref={trapRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animate-fade-in sm:rounded-3xl"
      >
        {/* Header */}
        <div className="relative flex items-start gap-4 border-b border-ink-100 p-5">
          <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink-50">
            <SmartImage
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain p-2"
            />
          </div>
          <div className="min-w-0 flex-1 pr-8">
            {product.tag && !isCombo && (
              <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 ring-1 ring-amber-200">
                {product.tag}
              </span>
            )}
            <h2
              id="customize-title"
              className="mt-1 font-display text-xl font-extrabold text-ink-900"
            >
              {product.name}
            </h2>
            {product.description && (
              <p className="mt-0.5 text-sm text-ink-400">
                {product.description}
              </p>
            )}
            <p className="tnum mt-2 text-sm font-semibold text-ink-600">
              {t(lang, 'basePrice')}: ₱{product.price}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-ink-50 text-ink-600 transition hover:bg-ink-100"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="m3 3 8 8M11 3l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="scroll-clean flex-1 overflow-y-auto p-5">
          {/* Variants */}
          {config.variants && config.variants.length > 0 && (
            <Section
              title={t(lang, 'chooseSize')}
              required
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.variants.map((v) => {
                  const active = variant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setVariant(v)}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                        active
                          ? 'border-accent bg-accent/5 text-ink-900 ring-1 ring-accent'
                          : 'border-ink-100 bg-white text-ink-600 hover:border-ink-200'
                      }`}
                    >
                      <span>{v.label}</span>
                      <span className="tnum text-xs text-ink-400">
                        {v.priceDiff > 0 ? `+₱${v.priceDiff}` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          {/* Add-ons */}
          {config.addons && config.addons.length > 0 && (
            <Section
              title={t(lang, 'addOns')}
              hint={t(lang, 'optional')}
            >
              <div className="space-y-2">
                {config.addons.map((addon) => {
                  const checked = !!addons.find((a) => a.id === addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                        checked
                          ? 'border-accent bg-accent/5'
                          : 'border-ink-100 bg-white hover:border-ink-200'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
                            checked
                              ? 'border-accent bg-accent text-white'
                              : 'border-ink-200 bg-white'
                          }`}
                        >
                          {checked && (
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              fill="none"
                            >
                              <path
                                d="m3 6 2 2 4-4"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                        <span className="text-sm font-medium text-ink-900">
                          {addon.label}
                        </span>
                      </span>
                      <span className="tnum text-sm font-semibold text-ink-600">
                        {addon.price > 0 ? `+₱${addon.price}` : t(lang, 'optional').toLowerCase()}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon)}
                        className="sr-only"
                      />
                    </label>
                  );
                })}
              </div>
            </Section>
          )}

          {/* Notes */}
          {config.allowNotes && (
            <Section
              title={t(lang, 'specialRequests')}
              hint={t(lang, 'optional')}
            >
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                maxLength={120}
                placeholder={t(lang, 'specialRequestsHint')}
                className="w-full resize-none rounded-xl border border-ink-100 bg-white p-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <p className="mt-1 text-right text-[11px] text-ink-400">
                {notes.length} / 120
              </p>
            </Section>
          )}

          {/* Qty */}
          <Section title={t(lang, 'quantity')}>
            <div className="inline-flex items-center rounded-full bg-ink-50 ring-1 ring-ink-100">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M3 7h8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <span className="tnum w-10 text-center text-base font-bold text-ink-900">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                aria-label="Increase"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink-700 transition hover:bg-white"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M7 3v8M3 7h8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="border-t border-ink-100 bg-white p-4 sm:p-5">
          <button
            onClick={handleConfirm}
            className="flex w-full items-center justify-between rounded-xl bg-ink-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.99]"
          >
            <span>
              {t(lang, 'addToOrder')}{' '}
              <span className="opacity-60">· {qty}</span>
            </span>
            <span className="tnum font-display text-base font-extrabold">
              ₱{lineTotal}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, hint, required, children }) {
  return (
    <div className="mb-5">
      <div className="mb-2.5 flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-ink-900">
          {title}
          {required && <span className="ml-1 text-accent">*</span>}
        </h3>
        {hint && (
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-400">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
