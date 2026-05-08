// Per-product customization configuration.
// variants: list of size/version options (single-select). priceDiff added to base price.
// addons: optional extras (multi-select). price added per addon.
// allowNotes: show special-requests textarea.

export const customizations = {
  burger: {
    variants: null,
    addons: [
      { id: 'extra-cheese', label: 'Extra Cheese', price: 10 },
      { id: 'extra-patty', label: 'Extra Patty', price: 25 },
      { id: 'bacon', label: 'Add Bacon', price: 20 },
      { id: 'no-onions', label: 'No Onions', price: 0 },
      { id: 'no-pickles', label: 'No Pickles', price: 0 },
    ],
    allowNotes: true,
  },
  chicken: {
    variants: [
      { id: 'reg', label: '2-piece', priceDiff: 0 },
      { id: 'big', label: '3-piece', priceDiff: 30 },
    ],
    addons: [
      { id: 'gravy', label: 'Extra Gravy', price: 10 },
      { id: 'spicy', label: 'Make it Spicy', price: 0 },
    ],
    allowNotes: true,
  },
  pizza: {
    variants: [
      { id: 'slice', label: 'Slice', priceDiff: 0 },
      { id: 'half', label: 'Half', priceDiff: 80 },
      { id: 'whole', label: 'Whole', priceDiff: 200 },
    ],
    addons: [
      { id: 'extra-cheese', label: 'Extra Cheese', price: 15 },
      { id: 'mushrooms', label: 'Add Mushrooms', price: 15 },
      { id: 'olives', label: 'Add Olives', price: 10 },
    ],
    allowNotes: true,
  },
  hotdog: {
    variants: null,
    addons: [
      { id: 'cheese', label: 'Add Cheese', price: 10 },
      { id: 'chili', label: 'Add Chili', price: 15 },
      { id: 'no-mustard', label: 'No Mustard', price: 0 },
    ],
    allowNotes: true,
  },
  spaghetti: {
    variants: [
      { id: 'reg', label: 'Regular', priceDiff: 0 },
      { id: 'big', label: 'Large', priceDiff: 25 },
    ],
    addons: [
      { id: 'extra-cheese', label: 'Extra Cheese', price: 10 },
      { id: 'extra-meat', label: 'Extra Meat Sauce', price: 20 },
    ],
    allowNotes: true,
  },
  fries: {
    variants: [
      { id: 'reg', label: 'Regular', priceDiff: 0 },
      { id: 'big', label: 'Large', priceDiff: 15 },
    ],
    addons: [
      { id: 'cheese-dip', label: 'Cheese Dip', price: 10 },
      { id: 'gravy-dip', label: 'Gravy Dip', price: 8 },
    ],
    allowNotes: true,
  },
  coke: {
    variants: [
      { id: 'reg', label: 'Regular (330ml)', priceDiff: 0 },
      { id: 'big', label: 'Large (500ml)', priceDiff: 10 },
    ],
    addons: [
      { id: 'no-ice', label: 'No Ice', price: 0 },
      { id: 'less-ice', label: 'Less Ice', price: 0 },
    ],
    allowNotes: false,
  },
  coffee: {
    variants: [
      { id: 'reg', label: 'Regular', priceDiff: 0 },
      { id: 'big', label: 'Large', priceDiff: 10 },
    ],
    addons: [
      { id: 'extra-shot', label: 'Extra Shot', price: 15 },
      { id: 'milk', label: 'Add Milk', price: 5 },
      { id: 'sugar', label: 'Extra Sugar', price: 0 },
    ],
    allowNotes: false,
  },
  icecream: {
    variants: null,
    addons: [
      { id: 'choco-syrup', label: 'Chocolate Syrup', price: 10 },
      { id: 'sprinkles', label: 'Sprinkles', price: 5 },
    ],
    allowNotes: false,
  },
};

// Combos get a simpler customize sheet — just qty + special instructions.
export function getCustomizationConfig(productId) {
  return (
    customizations[productId] || {
      variants: null,
      addons: [],
      allowNotes: true,
    }
  );
}

// Build a unique key for a cart line based on customization fingerprint.
export function lineKey({ productId, variant, addons, notes }) {
  const variantPart = variant?.id || '';
  const addonPart = (addons || [])
    .map((a) => a.id)
    .sort()
    .join(',');
  const notesPart = (notes || '').trim().toLowerCase();
  return `${productId}|${variantPart}|${addonPart}|${notesPart}`;
}

// Compute unit price = base + variant.priceDiff + sum(addons.price)
export function unitPrice(basePrice, variant, addons) {
  const v = variant?.priceDiff || 0;
  const a = (addons || []).reduce((s, ad) => s + (ad.price || 0), 0);
  return basePrice + v + a;
}

// Promo codes — applied as discount on subtotal (before VAT)
// Returns { ok, discount, message } from validate()
export const promoCodes = {
  SAVE10: {
    label: '10% off your order',
    type: 'percent',
    value: 10,
  },
  JRAF50: {
    label: '₱50 off · min ₱500 spend',
    type: 'fixed',
    value: 50,
    minSubtotal: 500,
  },
  STUDENT: {
    label: '5% student discount',
    type: 'percent',
    value: 5,
  },
};

export function validatePromo(code, subtotal) {
  if (!code) return { ok: false };
  const promo = promoCodes[code.trim().toUpperCase()];
  if (!promo) return { ok: false, error: 'invalid' };
  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    return { ok: false, error: 'min', minSubtotal: promo.minSubtotal };
  }
  const discount =
    promo.type === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : promo.value;
  return {
    ok: true,
    code: code.trim().toUpperCase(),
    discount: Math.min(discount, subtotal),
    label: promo.label,
  };
}

// Payment methods (PH-standard kiosk set)
export const paymentMethods = [
  {
    id: 'cash',
    label: 'Cash',
    sub: 'Pay at the counter',
    accent: 'emerald',
  },
  {
    id: 'card',
    label: 'Card',
    sub: 'Visa, Mastercard, JCB',
    accent: 'sky',
  },
  {
    id: 'gcash',
    label: 'GCash',
    sub: 'Scan QR or tap to pay',
    accent: 'blue',
  },
  {
    id: 'maya',
    label: 'Maya',
    sub: 'Scan QR or tap to pay',
    accent: 'green',
  },
];
