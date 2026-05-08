import { useEffect, useMemo, useState } from 'react';
import { items, combos, categories } from './data/products.js';
import { lineKey, unitPrice } from './data/customizations.js';
import { t } from './i18n.js';
import { sound } from './sound.js';
import ProductCard from './components/ProductCard.jsx';
import ComboCard from './components/ComboCard.jsx';
import CartItem from './components/CartItem.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import JrafLogo from './components/JrafLogo.jsx';
import CustomizeSheet from './components/CustomizeSheet.jsx';
import SuggestionStrip from './components/SuggestionStrip.jsx';
import ReviewScreen from './components/ReviewScreen.jsx';
import Receipt from './components/Receipt.jsx';
import PromoInput from './components/PromoInput.jsx';

const TAX_RATE = 0.12;
const IDLE_TIMEOUT_MS = 90_000;

export default function App() {
  // Stages: welcome | ordering | review | receipt
  const [stage, setStage] = useState('welcome');
  const [orderType, setOrderType] = useState('dine-in');
  const [lang, setLang] = useState('en');

  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('combos');
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(new Date());

  const [customizing, setCustomizing] = useState(null);
  const [orderNumber, setOrderNumber] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [promo, setPromo] = useState(null);
  const [muted, setMuted] = useState(sound.isMuted());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  // Idle auto-reset (kiosk behavior) — only on ordering screen
  useEffect(() => {
    if (stage !== 'ordering') return;
    let timer;
    const reset = () => {
      timer = setTimeout(() => {
        if (cart.length === 0) returnToWelcome();
      }, IDLE_TIMEOUT_MS);
    };
    const onActivity = () => {
      clearTimeout(timer);
      reset();
    };
    reset();
    window.addEventListener('pointerdown', onActivity);
    window.addEventListener('keydown', onActivity);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
    };
  }, [stage, cart.length]);

  const handleStart = ({ orderType: type, lang: chosenLang }) => {
    setOrderType(type);
    setLang(chosenLang || 'en');
    setStage('ordering');
    setActiveCategory('combos');
    setCart([]);
    setQuery('');
  };

  const returnToWelcome = () => {
    setStage('welcome');
    setCart([]);
    setQuery('');
    setActiveCategory('combos');
    setCustomizing(null);
    setPromo(null);
    setLang('en');
  };

  const toggleMute = () => {
    const isNowMuted = sound.toggleMute();
    setMuted(isNowMuted);
    if (!isNowMuted) sound.tick();
  };

  const openCustomize = (product) => setCustomizing(product);
  const closeCustomize = () => setCustomizing(null);

  const handleConfirmCustomize = ({ product, variant, addons, notes, quantity }) => {
    const unit = unitPrice(product.price, variant, addons);
    const key = lineKey({
      productId: product.id,
      variant,
      addons,
      notes,
    });

    setCart((prev) => {
      const existing = prev.find((l) => l.lineId === key);
      if (existing) {
        return prev.map((l) =>
          l.lineId === key ? { ...l, quantity: l.quantity + quantity } : l
        );
      }
      return [
        ...prev,
        {
          lineId: key,
          productId: product.id,
          name: product.name,
          image: product.image,
          basePrice: product.price,
          unitPrice: unit,
          variant,
          addons,
          notes,
          quantity,
          isCombo: !!product.isCombo,
        },
      ];
    });
    setCustomizing(null);
  };

  const increaseQty = (lineId) =>
    setCart((prev) =>
      prev.map((l) =>
        l.lineId === lineId ? { ...l, quantity: l.quantity + 1 } : l
      )
    );

  const decreaseQty = (lineId) =>
    setCart((prev) =>
      prev
        .map((l) =>
          l.lineId === lineId ? { ...l, quantity: l.quantity - 1 } : l
        )
        .filter((l) => l.quantity > 0)
    );

  const removeItem = (lineId) =>
    setCart((prev) => prev.filter((l) => l.lineId !== lineId));

  const clearCart = () => setCart([]);

  const allProducts = useMemo(
    () => [...combos.map((c) => ({ ...c, isCombo: true })), ...items],
    []
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter((p) => {
      const matchesCategory = q ? true : p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query, allProducts]);

  const totals = useMemo(() => {
    const itemCount = cart.reduce((s, l) => s + l.quantity, 0);
    const subtotal = cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const discount = promo?.ok ? Math.min(promo.discount, subtotal) : 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * TAX_RATE);
    const total = taxable + tax;
    return { itemCount, subtotal, discount, tax, total };
  }, [cart, promo]);

  // Auto-revoke promo if cart drops below its minimum
  useEffect(() => {
    if (!promo?.minSubtotal) return;
    if (totals.subtotal < promo.minSubtotal) setPromo(null);
  }, [totals.subtotal, promo]);

  // Compute total quantity per product across all lines (for badges on cards)
  const productCounts = useMemo(() => {
    const map = {};
    cart.forEach((l) => {
      map[l.productId] = (map[l.productId] || 0) + l.quantity;
    });
    return map;
  }, [cart]);

  // Suggestive selling: recommend complements based on cart contents
  const suggestions = useMemo(() => {
    if (cart.length === 0) return [];
    const productIds = new Set(cart.map((l) => l.productId));
    const hasMain = cart.some((l) => {
      const p = items.find((i) => i.id === l.productId);
      return p?.category === 'mains';
    });
    const hasDrink = cart.some((l) => {
      const p = items.find((i) => i.id === l.productId);
      return p?.category === 'drinks';
    });
    const hasSide = cart.some((l) => {
      const p = items.find((i) => i.id === l.productId);
      return p?.category === 'sides';
    });

    const suggested = [];
    if (hasMain && !hasSide) {
      const fries = items.find((i) => i.id === 'fries');
      if (fries && fries.stock !== 'soldout' && !productIds.has(fries.id))
        suggested.push(fries);
    }
    if (hasMain && !hasDrink) {
      const coke = items.find((i) => i.id === 'coke');
      if (coke && coke.stock !== 'soldout' && !productIds.has(coke.id))
        suggested.push(coke);
    }
    if (hasMain && suggested.length < 2) {
      const ice = items.find((i) => i.id === 'icecream');
      if (
        ice &&
        ice.stock !== 'soldout' &&
        !productIds.has(ice.id) &&
        suggested.length < 2
      )
        suggested.push(ice);
    }
    return suggested.slice(0, 2);
  }, [cart]);

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    sound.tick();
    setStage('review');
  };

  const handleConfirmPayment = (payment) => {
    setPaymentMethod(payment);
    setOrderNumber(String(Math.floor(100 + Math.random() * 900)));
    sound.success();
    setStage('receipt');
  };

  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Stage routing
  if (stage === 'welcome') {
    return <WelcomeScreen onStart={handleStart} />;
  }

  if (stage === 'review') {
    return (
      <ReviewScreen
        cart={cart}
        totals={totals}
        orderType={orderType}
        promo={promo}
        lang={lang}
        onBack={() => setStage('ordering')}
        onConfirm={handleConfirmPayment}
      />
    );
  }

  if (stage === 'receipt') {
    return (
      <Receipt
        cart={cart}
        totals={totals}
        orderNumber={orderNumber}
        orderType={orderType}
        paymentId={paymentMethod}
        promo={promo}
        lang={lang}
        onDone={returnToWelcome}
      />
    );
  }

  // Ordering stage
  const orderTypeLabel =
    orderType === 'dine-in' ? t(lang, 'dineIn') : t(lang, 'takeOut');

  return (
    <div className="flex h-screen overflow-hidden bg-ink-50">
      {/* Sidebar */}
      <nav className="hidden w-60 flex-col bg-ink-900 px-5 py-7 text-ink-100 lg:flex">
        <div className="mb-8 flex items-center gap-3">
          <JrafLogo size={40} className="ring-2 ring-accent/50" />
          <div>
            <p className="font-display text-base font-extrabold tracking-tight text-white">
              JRAF
            </p>
            <p className="text-[11px] text-ink-400">Self-Order Kiosk</p>
          </div>
        </div>

        <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-widest text-ink-400">
          {t(lang, 'menu')}
        </p>
        <ul className="space-y-1">
          {categories.map((c) => {
            const active = activeCategory === c.id && !query;
            return (
              <li key={c.id}>
                <button
                  onClick={() => {
                    setActiveCategory(c.id);
                    setQuery('');
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-white/10 text-white'
                      : 'text-ink-200 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {c.id === 'combos' && <span className="text-gold">{c.icon}</span>}
                    {t(lang, c.id)}
                  </span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                </button>
              </li>
            );
          })}
        </ul>

        <button
          onClick={returnToWelcome}
          className="mt-auto flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-xs font-semibold text-ink-200 transition hover:border-accent hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M11 7H3m0 0 4-4m-4 4 4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {t(lang, 'cancelOrder')}
        </button>
      </nav>

      {/* Main */}
      <main className="scroll-clean flex-1 overflow-y-auto">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-ink-100 bg-white/85 px-6 py-4 backdrop-blur-md">
          <div className="lg:hidden">
            <JrafLogo size={36} />
          </div>

          <div className="relative max-w-md flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
            >
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m11 11 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full rounded-full bg-ink-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-400 ring-1 ring-transparent transition focus:bg-white focus:outline-none focus:ring-ink-200"
            />
          </div>

          <div className="ml-auto hidden items-center gap-3 text-xs text-ink-400 sm:flex">
            <button
              onClick={toggleMute}
              aria-label={muted ? t(lang, 'soundOff') : t(lang, 'soundOn')}
              aria-pressed={!muted}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-50 text-ink-600 transition hover:bg-ink-100"
            >
              {muted ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M11 5 6 9H3v6h3l5 4V5Z" strokeLinejoin="round" />
                  <path d="m17 9 4 6m0-6-4 6" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M11 5 6 9H3v6h3l5 4V5Z" strokeLinejoin="round" />
                  <path d="M16 8a5 5 0 0 1 0 8" strokeLinecap="round" />
                </svg>
              )}
            </button>
            <span className="rounded-full bg-ink-50 px-3 py-1.5 font-semibold text-ink-600">
              {orderTypeLabel}
            </span>
            <span className="tnum">{time}</span>
          </div>
        </header>

        <section className="px-6 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-ink-400">
                {query ? t(lang, 'searchResults') : t(lang, 'browseMenu')}
              </p>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                {query
                  ? `${t(lang, 'showing')} "${query}"`
                  : activeCategory === 'combos'
                    ? t(lang, 'headlineCombos')
                    : t(lang, 'headlineDefault')}
              </h1>
            </div>
          </div>

          <div className="mt-5 -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 lg:hidden">
            {categories.map((c) => {
              const active = activeCategory === c.id && !query;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveCategory(c.id);
                    setQuery('');
                  }}
                  className={`flex-shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-ink-900 text-white'
                      : 'bg-white text-ink-600 ring-1 ring-ink-100 hover:text-ink-900'
                  }`}
                >
                  {t(lang, c.id)}
                </button>
              );
            })}
          </div>
        </section>

        <section className="px-6 py-6">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 text-center ring-1 ring-ink-100">
              <p className="font-display text-lg font-bold text-ink-900">
                {t(lang, 'noItems')}
              </p>
              <p className="mt-1 text-sm text-ink-400">
                {t(lang, 'noItemsSub')}
              </p>
            </div>
          ) : (
            <div
              className={
                activeCategory === 'combos' && !query
                  ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2'
                  : 'grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4'
              }
            >
              {filteredProducts.map((p) => {
                const qty = productCounts[p.id] || 0;
                if (p.isCombo) {
                  return (
                    <ComboCard
                      key={p.id}
                      combo={p}
                      onTap={openCustomize}
                      quantityInCart={qty}
                      addLabel={t(lang, 'add')}
                      lang={lang}
                    />
                  );
                }
                return (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onTap={openCustomize}
                    quantityInCart={qty}
                    lang={lang}
                  />
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Order panel */}
      <aside className="hidden w-[380px] flex-col border-l border-ink-100 bg-white md:flex">
        <div className="flex items-center justify-between border-b border-ink-100 px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-bold text-ink-900">
              {t(lang, 'yourOrder')}
            </h2>
            <p className="text-xs text-ink-400">
              {totals.itemCount}{' '}
              {totals.itemCount === 1 ? t(lang, 'item') : t(lang, 'items')} ·{' '}
              {orderTypeLabel}
            </p>
          </div>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-semibold text-ink-400 transition hover:text-accent"
            >
              {t(lang, 'clearAll')}
            </button>
          )}
        </div>

        <div className="scroll-clean flex-1 overflow-y-auto px-4 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ink-50">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className="text-ink-400"
                  strokeWidth="1.5"
                >
                  <path
                    d="M6 6h15l-1.5 9h-12L6 6zm0 0L5 3H2m4 16a1 1 0 100 2 1 1 0 000-2zm12 0a1 1 0 100 2 1 1 0 000-2z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="font-semibold text-ink-900">{t(lang, 'cartEmpty')}</p>
              <p className="mt-1 text-xs text-ink-400">
                {t(lang, 'cartEmptySub')}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cart.map((line) => (
                <CartItem
                  key={line.lineId}
                  line={line}
                  onIncrease={increaseQty}
                  onDecrease={decreaseQty}
                  onRemove={removeItem}
                  removeLabel={t(lang, 'remove')}
                  eachLabel={t(lang, 'each')}
                />
              ))}
              <SuggestionStrip
                suggestions={suggestions}
                onAdd={openCustomize}
                lang={lang}
              />
            </div>
          )}
        </div>

        <div className="border-t border-ink-100 px-6 py-5">
          {cart.length > 0 && (
            <div className="mb-4">
              <PromoInput
                subtotal={totals.subtotal}
                applied={promo}
                onApply={setPromo}
                onRemove={() => setPromo(null)}
                lang={lang}
              />
            </div>
          )}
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
            <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-ink-200 pt-3">
              <dt className="font-semibold text-ink-900">{t(lang, 'total')}</dt>
              <dd className="tnum font-display text-2xl font-extrabold text-ink-900">
                ₱{totals.total}
              </dd>
            </div>
          </dl>

          <button
            onClick={handlePlaceOrder}
            disabled={cart.length === 0}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 py-3.5 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-400"
          >
            {cart.length === 0 ? (
              t(lang, 'addToCheckout')
            ) : (
              <>
                {t(lang, 'placeOrder')}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M3 7h8m0 0L7 3m4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </>
            )}
          </button>
          <p className="mt-2.5 text-center text-[11px] text-ink-400">
            {t(lang, 'payAtCounter')}
          </p>
        </div>
      </aside>

      {/* Mobile floating checkout */}
      {cart.length > 0 && (
        <button
          onClick={handlePlaceOrder}
          className="fixed bottom-5 left-1/2 z-30 -translate-x-1/2 rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white shadow-pop md:hidden"
        >
          {totals.itemCount} {t(lang, 'items')} · ₱{totals.total} ·{' '}
          {t(lang, 'checkout')}
        </button>
      )}

      {/* Customize sheet */}
      {customizing && (
        <CustomizeSheet
          product={customizing}
          lang={lang}
          onClose={closeCustomize}
          onConfirm={handleConfirmCustomize}
        />
      )}
    </div>
  );
}
