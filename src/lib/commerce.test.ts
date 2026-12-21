import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateCartTotals,
  filterAndSortCatalog,
  formatPrice,
  getOrderStepIndex,
  validateCoupon,
  validateShippingInfo,
} from "./commerce";
import { CartItem, Perfume } from "../types";

const sampleCatalog: Perfume[] = [
  {
    id: "royal-oud",
    name: "Royal Oud",
    collection: "Oud Collection",
    vibe: "Smoky, majestic",
    lasting: "⭐⭐⭐⭐ 12–24 Hours",
    lastingText: "12–24 Hours (Guaranteed)",
    notes: { top: "Cambodian Oud, Saffron", middle: "Taif Rose", Base: "Leather, Amber" },
    suitableFor: "Unisex",
    occasion: "Evening",
    season: "Winter",
    projection: "Strong",
    sizes: [
      { size: "3ml", price: 1200, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 6800, type: "Eau de Parfum" },
    ],
  },
  {
    id: "ocean-fresh",
    name: "Blue Ocean Fresh",
    collection: "Fresh Collection",
    vibe: "Crisp marine",
    lasting: "⭐⭐ 6–8 Hours",
    lastingText: "6–8 Hours (Guaranteed)",
    notes: { top: "Grapefruit, Sea Salt", middle: "Sage", Base: "Ambergris" },
    suitableFor: "Men",
    occasion: "Summer mornings",
    season: "Summer",
    projection: "Crisp",
    sizes: [{ size: "3ml", price: 750, type: "Pure Oil Attar" }],
  },
  {
    id: "imperial-rose",
    name: "Imperial Rose",
    collection: "Floral Collection",
    vibe: "Romantic bloom",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: { top: "Damask Rose", middle: "Jasmine", Base: "White Musk" },
    suitableFor: "Women",
    occasion: "Daytime",
    season: "Spring",
    projection: "Moderate",
    sizes: [{ size: "3ml", price: 950, type: "Pure Oil Attar" }],
  },
];

test("formatPrice formats BDT, USD, and EUR accurately", () => {
  assert.equal(formatPrice(1200, "BDT"), "৳1,200");
  assert.equal(formatPrice(1200, "USD"), "$10.00");
  assert.equal(formatPrice(1300, "EUR"), "€10.00");
});

test("validateCoupon handles valid and invalid codes", () => {
  assert.equal(validateCoupon("zain15").coupon?.discountPercent, 15);
  assert.equal(validateCoupon("WELCOME50").coupon?.discountPercent, 50);
  assert.equal(validateCoupon("FREESHIP").coupon?.freeShipping, true);
  assert.equal(validateCoupon("INVALID").coupon, null);
  assert.ok(validateCoupon("INVALID").error);
  assert.ok(validateCoupon("   ").error);
});

test("calculateCartTotals applies subscription discount, coupon, free shipping, and gift wrap", () => {
  const items: CartItem[] = [
    {
      id: "royal-oud",
      name: "Royal Oud",
      collection: "Oud Collection",
      selectedSize: "3ml",
      price: 1200,
      quantity: 2,
      isSubscription: true,
      subscriptionInterval: 1,
      imageType: "royal-oud",
    },
  ];
  // raw = 2400, sub savings = 240, subtotal = 2160
  const noCoupon = calculateCartTotals(items, "dhaka", null, false);
  assert.equal(noCoupon.itemCount, 2);
  assert.equal(noCoupon.subscriptionSavings, 240);
  assert.equal(noCoupon.subtotal, 2160);
  assert.equal(noCoupon.shippingFee, 80); // below 3000 threshold
  assert.equal(noCoupon.amountToFreeShipping, 840);
  assert.equal(noCoupon.total, 2240);

  // Add FREESHIP + gift wrap
  const withFreeShip = calculateCartTotals(
    items,
    "bangladesh",
    { code: "FREESHIP", discountPercent: 0, freeShipping: true, label: "Free domestic shipping" },
    true
  );
  assert.equal(withFreeShip.shippingFee, 0);
  assert.equal(withFreeShip.giftWrapFee, 250);
  assert.equal(withFreeShip.total, 2410);

  // Global shipping never qualifies for free domestic shipping
  const global = calculateCartTotals(items, "global", { code: "FREESHIP", discountPercent: 0, freeShipping: true, label: "Free" }, false);
  assert.equal(global.shippingFee, 2800);
  assert.equal(global.qualifiesForFreeShipping, false);
});

test("filterAndSortCatalog filters by query, collection, gender, longevity, price, and sorts", () => {
  const byQuery = filterAndSortCatalog(sampleCatalog, {
    query: "saffron",
    collection: "All",
    gender: "All",
    lasting: "All",
    format: "All",
    maxPrice: null,
    sortBy: "featured",
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, "royal-oud");

  const byGender = filterAndSortCatalog(sampleCatalog, {
    query: "",
    collection: "All",
    gender: "Women",
    lasting: "All",
    format: "All",
    maxPrice: null,
    sortBy: "price-asc",
  });
  // Includes Women + Unisex
  assert.deepEqual(
    byGender.map((p) => p.id),
    ["imperial-rose", "royal-oud"]
  );

  const byMaxPrice = filterAndSortCatalog(sampleCatalog, {
    query: "",
    collection: "All",
    gender: "All",
    lasting: "All",
    format: "All",
    maxPrice: 1000,
    sortBy: "price-desc",
  });
  assert.deepEqual(
    byMaxPrice.map((p) => p.id),
    ["imperial-rose", "ocean-fresh"]
  );

  const byFormat = filterAndSortCatalog(sampleCatalog, {
    query: "",
    collection: "All",
    gender: "All",
    lasting: "All",
    format: "Spray",
    maxPrice: null,
    sortBy: "featured",
  });
  assert.deepEqual(byFormat.map((p) => p.id), ["royal-oud"]);
});

test("validateShippingInfo rejects incomplete fields and accepts valid data", () => {
  const bad = validateShippingInfo({
    fullName: "",
    phone: "123",
    address: "short",
    city: "",
    region: "dhaka",
    giftWrap: false,
    giftMessage: "",
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.fullName);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.address);
  assert.ok(bad.errors.city);

  const good = validateShippingInfo({
    fullName: "Arif Rahman",
    phone: "+8801329563245",
    address: "House 9, Road 2, Aftabnagar",
    city: "Dhaka",
    region: "dhaka",
    giftWrap: false,
    giftMessage: "",
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test("getOrderStepIndex maps order statuses cleanly", () => {
  assert.equal(getOrderStepIndex("Pending"), 0);
  assert.equal(getOrderStepIndex("Processing"), 1);
  assert.equal(getOrderStepIndex("Shipped"), 2);
  assert.equal(getOrderStepIndex("Delivered"), 3);
});
