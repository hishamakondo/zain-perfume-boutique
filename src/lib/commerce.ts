import {
  AppliedCoupon,
  CartItem,
  CatalogFilters,
  CurrencyCode,
  Order,
  Perfume,
  ShippingFormData,
  ShippingRegion,
} from "../types";

/* ------------------------------------------------------------------ */
/* Currency & Formatting                                               */
/* ------------------------------------------------------------------ */

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; label: string; rateFromBdt: number; decimals: number }
> = {
  BDT: { symbol: "৳", label: "BDT", rateFromBdt: 1, decimals: 0 },
  USD: { symbol: "$", label: "USD", rateFromBdt: 1 / 120, decimals: 2 },
  EUR: { symbol: "€", label: "EUR", rateFromBdt: 1 / 130, decimals: 2 },
};

export function convertPrice(amountBdt: number, currency: CurrencyCode): number {
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.BDT;
  return amountBdt * cfg.rateFromBdt;
}

export function formatPrice(amountBdt: number, currency: CurrencyCode = "BDT"): string {
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.BDT;
  const converted = convertPrice(amountBdt, currency);
  if (cfg.decimals === 0) {
    return `${cfg.symbol}${Math.round(converted).toLocaleString("en-US")}`;
  }
  return `${cfg.symbol}${converted.toLocaleString("en-US", {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  })}`;
}

/* ------------------------------------------------------------------ */
/* Shipping & Cart Calculations                                        */
/* ------------------------------------------------------------------ */

export const FREE_SHIPPING_THRESHOLD_BDT = 3000;
export const GIFT_WRAP_FEE_BDT = 250;
export const SUBSCRIPTION_DISCOUNT_RATE = 0.1;

export const SHIPPING_OPTIONS: Record<
  ShippingRegion,
  { label: string; eta: string; feeBdt: number }
> = {
  dhaka: {
    label: "Dhaka City Express",
    eta: "Next-day courier (24 hrs)",
    feeBdt: 80,
  },
  bangladesh: {
    label: "Outside Dhaka (Nationwide)",
    eta: "2–3 business days",
    feeBdt: 150,
  },
  global: {
    label: "International Express (DHL)",
    eta: "4–6 business days",
    feeBdt: 2800,
  },
};

export function validateCoupon(rawCode: string): {
  coupon: AppliedCoupon | null;
  error: string | null;
} {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { coupon: null, error: "Enter a coupon code to apply." };
  }
  if (code === "ZAIN15" || code === "ZAINGOLD") {
    return {
      coupon: { code, discountPercent: 15, label: "15% boutique privilege" },
      error: null,
    };
  }
  if (code === "WELCOME50") {
    return {
      coupon: { code, discountPercent: 50, label: "50% private vault offer" },
      error: null,
    };
  }
  if (code === "FREESHIP") {
    return {
      coupon: { code, discountPercent: 0, freeShipping: true, label: "Free domestic shipping" },
      error: null,
    };
  }
  return {
    coupon: null,
    error: `Code "${code}" is not valid. Try ZAIN15, WELCOME50, or FREESHIP.`,
  };
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  subscriptionSavings: number;
  couponDiscount: number;
  giftWrapFee: number;
  shippingFee: number;
  qualifiesForFreeShipping: boolean;
  amountToFreeShipping: number;
  total: number;
}

export function calculateCartTotals(
  items: CartItem[],
  region: ShippingRegion,
  appliedCoupon: AppliedCoupon | null,
  giftWrap = false
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const rawSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subscriptionSavings = items.reduce(
    (sum, item) =>
      sum + (item.isSubscription ? item.price * SUBSCRIPTION_DISCOUNT_RATE * item.quantity : 0),
    0
  );
  const subtotal = Math.max(0, rawSubtotal - subscriptionSavings);

  const couponDiscount =
    appliedCoupon && appliedCoupon.discountPercent > 0
      ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
      : 0;

  const afterDiscount = Math.max(0, subtotal - couponDiscount);
  const isDomestic = region !== "global";
  const qualifiesForFreeShipping =
    items.length > 0 &&
    isDomestic &&
    (afterDiscount >= FREE_SHIPPING_THRESHOLD_BDT || Boolean(appliedCoupon?.freeShipping));

  const amountToFreeShipping =
    isDomestic && !qualifiesForFreeShipping
      ? Math.max(0, FREE_SHIPPING_THRESHOLD_BDT - afterDiscount)
      : 0;

  const baseShipping = items.length === 0 ? 0 : SHIPPING_OPTIONS[region].feeBdt;
  const shippingFee = qualifiesForFreeShipping ? 0 : baseShipping;
  const giftWrapFee = items.length > 0 && giftWrap ? GIFT_WRAP_FEE_BDT : 0;
  const total = Math.max(0, afterDiscount + shippingFee + giftWrapFee);

  return {
    itemCount,
    subtotal,
    subscriptionSavings,
    couponDiscount,
    giftWrapFee,
    shippingFee,
    qualifiesForFreeShipping,
    amountToFreeShipping,
    total,
  };
}

/* ------------------------------------------------------------------ */
/* Catalog Filtering & Sorting                                         */
/* ------------------------------------------------------------------ */

export function getLongevityRank(lasting: string): number {
  if (lasting.includes("12–24") || lasting.includes("12-24") || lasting.includes("⭐⭐⭐⭐")) {
    return 3;
  }
  if (lasting.includes("10–12") || lasting.includes("10-12") || lasting.includes("⭐⭐⭐")) {
    return 2;
  }
  return 1;
}

export function getUniqueCollections(catalog: Perfume[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const p of catalog) {
    const clean = p.collection.replace(/\s*Collection$/i, "").trim();
    if (!seen.has(clean)) {
      seen.add(clean);
      list.push(clean);
    }
  }
  return list;
}

export function getStartingPrice(perfume: Perfume): number {
  if (!perfume.sizes.length) return 0;
  return Math.min(...perfume.sizes.map((s) => s.price));
}

export function filterAndSortCatalog(catalog: Perfume[], filters: CatalogFilters): Perfume[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = catalog.filter((product) => {
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.collection.toLowerCase().includes(q) ||
      product.vibe.toLowerCase().includes(q) ||
      product.occasion.toLowerCase().includes(q) ||
      product.notes.top.toLowerCase().includes(q) ||
      product.notes.middle.toLowerCase().includes(q) ||
      product.notes.Base.toLowerCase().includes(q);

    const matchesCollection =
      filters.collection === "All" ||
      product.collection.toLowerCase().includes(filters.collection.toLowerCase());

    const matchesGender =
      filters.gender === "All" ||
      product.suitableFor.toLowerCase() === filters.gender.toLowerCase() ||
      (filters.gender !== "Unisex" && product.suitableFor.toLowerCase() === "unisex");

    let matchesLasting = true;
    if (filters.lasting === "12-24h") matchesLasting = getLongevityRank(product.lasting) === 3;
    if (filters.lasting === "10-12h") matchesLasting = getLongevityRank(product.lasting) === 2;
    if (filters.lasting === "6-8h") matchesLasting = getLongevityRank(product.lasting) === 1;

    let matchesFormat = true;
    if (filters.format === "Attar") {
      matchesFormat = product.sizes.some((s) => s.type.toLowerCase().includes("attar"));
    } else if (filters.format === "Spray") {
      matchesFormat = product.sizes.some((s) => s.type.toLowerCase().includes("parfum"));
    }

    const startPrice = getStartingPrice(product);
    const matchesPrice = filters.maxPrice === null || startPrice <= filters.maxPrice;

    return (
      matchesQuery &&
      matchesCollection &&
      matchesGender &&
      matchesLasting &&
      matchesFormat &&
      matchesPrice
    );
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case "price-asc":
      sorted.sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
      break;
    case "price-desc":
      sorted.sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
      break;
    case "longevity":
      sorted.sort((a, b) => getLongevityRank(b.lasting) - getLongevityRank(a.lasting));
      break;
    case "name-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "featured":
    default:
      break;
  }

  return sorted;
}

/* ------------------------------------------------------------------ */
/* Checkout Validation                                                 */
/* ------------------------------------------------------------------ */

export interface ShippingErrors {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
}

export function validateShippingInfo(data: ShippingFormData): {
  valid: boolean;
  errors: ShippingErrors;
} {
  const errors: ShippingErrors = {};
  if (!data.fullName.trim() || data.fullName.trim().length < 2) {
    errors.fullName = "Please enter the recipient's full name.";
  }
  const phoneDigits = data.phone.replace(/[^\d]/g, "");
  if (phoneDigits.length < 8) {
    errors.phone = "Enter a valid phone or WhatsApp number (at least 8 digits).";
  }
  if (!data.address.trim() || data.address.trim().length < 8) {
    errors.address = "Enter a complete street address for delivery.";
  }
  if (!data.city.trim()) {
    errors.city = "Please specify your city or district.";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/* ------------------------------------------------------------------ */
/* Order Status Helper                                                 */
/* ------------------------------------------------------------------ */

export const ORDER_STEPS: Order["status"][] = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
];

export function getOrderStepIndex(status: Order["status"]): number {
  const idx = ORDER_STEPS.indexOf(status);
  return idx === -1 ? 0 : idx;
}

/* ------------------------------------------------------------------ */
/* Featured / Display Helpers                                          */
/* ------------------------------------------------------------------ */

export function getCleanLongevityLabel(lastingText: string): string {
  return lastingText.replace(/\s*\(Guaranteed\)\s*/i, "").trim();
}

export function getProductKicker(perfume: Perfume): string {
  const col = perfume.collection.replace(/\s*Collection$/i, "").trim();
  const hrs = getCleanLongevityLabel(perfume.lastingText);
  return `${col} · ${hrs}`;
}

export function getDiscountPercent(perfumeId: string): number {
  if (perfumeId === "royal-oud" || perfumeId === "amiri-oud") return 15;
  return 0;
}
