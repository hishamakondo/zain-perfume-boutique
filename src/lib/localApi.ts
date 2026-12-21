/**
 * localApi.ts — Client-side API shim for the Zain Perfume boutique.
 *
 * The original AI Studio build relied on an Express backend (server.ts).
 * This module re-implements every /api/* endpoint in the browser:
 *   - Catalog is embedded (8 signature fragrances)
 *   - Users, orders and reviews persist in localStorage
 *   - The Scent Quiz uses the same smart heuristic matcher the server
 *     used as its fallback (no external API key needed)
 *
 * It installs a fetch interceptor, so App.tsx and all components keep
 * their original fetch("/api/...") calls untouched.
 */

import { Perfume, User, Order, Review } from "../types";

/* ------------------------------------------------------------------ */
/* Catalog                                                             */
/* ------------------------------------------------------------------ */

export const perfumeCatalog: Perfume[] = [
  {
    id: "royal-oud",
    name: "Royal Oud",
    collection: "Oud Collection",
    vibe: "Deep, smoky, majestic, regal and authoritative",
    lasting: "⭐⭐⭐⭐ 12–24 Hours",
    lastingText: "12–24 Hours (Guaranteed)",
    notes: {
      top: "Cambodian Oud, Saffron, Nutmeg",
      middle: "Taif Rose, Patchouli, Cashmere Wood",
      Base: "Sandalwood, Rich Amber, Leather, White Musk",
    },
    suitableFor: "Unisex",
    occasion: "Royal events, wedding banquets, evening wear, and cold climate",
    season: "Winter & Autumn",
    projection: "Strong & Majestic",
    sizes: [
      { size: "3ml", price: 45, type: "Pure Oil Attar" },
      { size: "6ml", price: 80, type: "Pure Oil Attar" },
      { size: "12ml", price: 150, type: "Pure Oil Attar" },
      { size: "24ml", price: 280, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 350, type: "Eau de Parfum" },
    ],
  },
  {
    id: "amiri-oud",
    name: "Dehn El Oud Amiri",
    collection: "Arabic Collection",
    vibe: "Authentic, dark, highly warm and woody, traditional Arabic royalty",
    lasting: "⭐⭐⭐⭐ 12–24 Hours",
    lastingText: "12–24 Hours (Guaranteed)",
    notes: {
      top: "Traditional Agarwood, Incense, Frankincense",
      middle: "Warm Myrrh, Honey Blossom, Saffron Spice",
      Base: "Civet Wood, Oakmoss, Leather Accord, Dark Amber",
    },
    suitableFor: "Unisex",
    occasion: "Heritage events, traditional celebrations, Friday prayers, high-profile business meetings",
    season: "All-year round, best in evenings",
    projection: "Extremely Heavy & Luxurious",
    sizes: [
      { size: "3ml", price: 60, type: "Premium Attar" },
      { size: "6ml", price: 110, type: "Premium Attar" },
      { size: "12ml", price: 200, type: "Premium Attar" },
      { size: "24ml", price: 380, type: "Premium Attar" },
      { size: "Premium Edition (50ml Spray)", price: 450, type: "Eau de Parfum" },
    ],
  },
  {
    id: "imperial-rose",
    name: "Imperial Rose",
    collection: "Floral Collection",
    vibe: "Radiant, elegant, deeply romantic, fresh luxury bloom",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Damask Rose, Pink Pepper, Lychee",
      middle: "Turkish Rose, Sambac Jasmine, Peony",
      Base: "White Musk, Vanilla Absolute, Powdery Honey, Cedarwood",
    },
    suitableFor: "Women",
    occasion: "Romantic dates, exclusive daytime events, afternoon high teas",
    season: "Spring & Summer",
    projection: "Moderate & Elegant",
    sizes: [
      { size: "3ml", price: 35, type: "Pure Oil Attar" },
      { size: "6ml", price: 60, type: "Pure Oil Attar" },
      { size: "12ml", price: 110, type: "Pure Oil Attar" },
      { size: "24ml", price: 200, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 250, type: "Eau de Parfum" },
    ],
  },
  {
    id: "golden-saffron",
    name: "Golden Saffron",
    collection: "Arabic Collection",
    vibe: "Warm, exotic spice, mysterious golden sand, aromatic warmth",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Persian Saffron, Cardamom, Bergamot",
      middle: "Marigold, Nutmeg, Warm Cloves",
      Base: "Cedarwood, Rich Labdanum, Patchouli, Incense Smoke",
    },
    suitableFor: "Unisex",
    occasion: "Aromatic dinners, high-end travel, evening social gatherings",
    season: "Autumn & Winter",
    projection: "Intimate & Captivating",
    sizes: [
      { size: "3ml", price: 40, type: "Pure Oil Attar" },
      { size: "6ml", price: 70, type: "Pure Oil Attar" },
      { size: "12ml", price: 130, type: "Pure Oil Attar" },
      { size: "24ml", price: 240, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 290, type: "Eau de Parfum" },
    ],
  },
  {
    id: "midnight-musk",
    name: "Midnight Musk",
    collection: "Premium Collection",
    vibe: "Velvety, sensual, exceptionally clean, mysterious and powdery",
    lasting: "⭐⭐⭐⭐ 12–24 Hours",
    lastingText: "12–24 Hours (Guaranteed)",
    notes: {
      top: "White Bergamot, Pear Blossom, Aldehydes",
      middle: "Royal Black Musk, Violet Petals, Heliotrope",
      Base: "Warm Patchouli, Madagascar Vanilla Orchid, Vetiver, Sandalwood",
    },
    suitableFor: "Unisex",
    occasion: "Formal gala dinners, elite evening outings, luxury night clubs",
    season: "All seasons, best for night",
    projection: "Alluring & Silky",
    sizes: [
      { size: "3ml", price: 50, type: "Pure Oil Attar" },
      { size: "6ml", price: 90, type: "Pure Oil Attar" },
      { size: "12ml", price: 170, type: "Pure Oil Attar" },
      { size: "24ml", price: 320, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 390, type: "Eau de Parfum" },
    ],
  },
  {
    id: "majestic-sandal",
    name: "Majestic Sandalwood",
    collection: "Woody Collection",
    vibe: "Creamy, serene, exceptionally smooth, grounding earthy luxury",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Guatemalan Cardamom, Violet Accord, Iris",
      middle: "Mysore Sandalwood, Papyrus Reed, Leather Touch",
      Base: "Virginian Cedarwood, Warm Amber, Musk Shavings",
    },
    suitableFor: "Unisex",
    occasion: "Bespoke executive boardroom sessions, professional elite settings, luxurious leisure days",
    season: "Spring, Autumn & Winter",
    projection: "Polished & Close",
    sizes: [
      { size: "3ml", price: 38, type: "Pure Oil Attar" },
      { size: "6ml", price: 65, type: "Pure Oil Attar" },
      { size: "12ml", price: 120, type: "Pure Oil Attar" },
      { size: "24ml", price: 220, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 270, type: "Eau de Parfum" },
    ],
  },
  {
    id: "ocean-fresh",
    name: "Blue Ocean Fresh",
    collection: "Fresh Collection",
    vibe: "Crisp, ocean marine, invigorating cold air, pure sparkling water",
    lasting: "⭐⭐ 6–8 Hours",
    lastingText: "6–8 Hours (Guaranteed)",
    notes: {
      top: "Calabrian Grapefruit, Sea Salt Mist, Amalfi Lemon",
      middle: "Ocean Seaweed, Clary Sage, Juniper Berry",
      Base: "Precious Ambergris, Cedarwood Bark, Musk Mallow",
    },
    suitableFor: "Men",
    occasion: "Yacht parties, luxury beach clubs, summer mornings, high-end athletic clubs",
    season: "Summer & Spring",
    projection: "Fresh, Radiating & Crisp",
    sizes: [
      { size: "3ml", price: 32, type: "Pure Oil Attar" },
      { size: "6ml", price: 55, type: "Pure Oil Attar" },
      { size: "12ml", price: 100, type: "Pure Oil Attar" },
      { size: "24ml", price: 180, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 220, type: "Eau de Parfum" },
    ],
  },
  {
    id: "jasmine-velvet",
    name: "Jasmine Velvet",
    collection: "Floral Collection",
    vibe: "Intoxicating, seductive white floral, velvet touch, pure prestige",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Italian Jasmine, Orange Blossom, Sweet Peach",
      middle: "Ylang-Ylang, Royal Tuberose, Gardenia",
      Base: "Precious Tonka Bean, Golden Amber, Creamy Vanilla, Powdery Musk",
    },
    suitableFor: "Women",
    occasion: "Bespoke opera nights, romantic candlelight dining, grand anniversaries",
    season: "Spring, Summer & Autumn",
    projection: "Captivating & Deeply Seductive",
    sizes: [
      { size: "3ml", price: 35, type: "Pure Oil Attar" },
      { size: "6ml", price: 60, type: "Pure Oil Attar" },
      { size: "12ml", price: 110, type: "Pure Oil Attar" },
      { size: "24ml", price: 200, type: "Pure Oil Attar" },
      { size: "Premium Edition (50ml Spray)", price: 250, type: "Eau de Parfum" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* localStorage database                                               */
/* ------------------------------------------------------------------ */

const DB_KEY = "zain_perfume_db_v1";

interface DB {
  users: Record<string, User>;
  orders: Order[];
  reviews: Review[];
}

const defaultDB: DB = {
  users: {
    admin: {
      username: "admin",
      fullName: "Luxury Connoisseur",
      email: "concierge@zainperfume.com",
      phone: "+8801329563245",
      address: "Zain Perfume Boutique, House-9, Road-2, Sector-2, Block-D. Aftabnagar",
      loyaltyPoints: 350,
      wishlist: ["royal-oud", "midnight-musk"],
      purchaseHistory: [],
      preferences: {
        scentFamily: "Oud",
        intensity: "Strong",
        genderVibe: "Unisex",
      },
    },
  },
  orders: [
    {
      id: "ZP-84920",
      username: "admin",
      fullName: "Luxury Connoisseur",
      phone: "+8801329563245",
      address: "Zain Perfume Boutique, House-9, Road-2, Sector-2, Block-D. Aftabnagar",
      items: [
        { id: "royal-oud", name: "Royal Oud", size: "12ml", price: 120, quantity: 1, image: "royal-oud" },
      ],
      totalAmount: 120,
      currency: "BDT",
      status: "Shipped",
      trackingNumber: "TRK-ZAIN-98273921",
      paymentMethod: "Online",
      isSubscription: false,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  reviews: [
    {
      id: "r1",
      productId: "royal-oud",
      username: "Arif Rahman",
      rating: 5,
      comment:
        "Absolutely majestic! Royal Oud starts with a crisp hint of cambodian oud and dries down into a beautiful rich saffron-leather scent that lasts easily 24 hours on my coat. World-class luxury, comparable to Creed and Tom Ford.",
      date: "2026-06-28T14:22:10.000Z",
    },
    {
      id: "r2",
      productId: "royal-oud",
      username: "Sabrina S.",
      rating: 5,
      comment:
        "Zain Perfumes does indeed present 'the art of invisible luxury.' Highly long lasting. I got compliments all night. The 12ml oil is extremely rich.",
      date: "2026-07-02T09:15:30.000Z",
    },
    {
      id: "r3",
      productId: "midnight-musk",
      username: "Tariqul Islam",
      rating: 5,
      comment:
        "Super smooth black musk and vetiver. Very sensual and mysterious, perfect for evening banquets. Easily lasts 12+ hours.",
      date: "2026-07-05T20:10:00.000Z",
    },
  ],
};

function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.users && parsed.orders && parsed.reviews) {
        return parsed as DB;
      }
    }
  } catch (e) {
    console.error("Error reading local DB, resetting to defaults", e);
  }
  return JSON.parse(JSON.stringify(defaultDB)) as DB;
}

function saveDB(db: DB) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (e) {
    console.error("Error writing local DB", e);
  }
}

let dbStore: DB = loadDB();

/* ------------------------------------------------------------------ */
/* Mock response helper                                                */
/* ------------------------------------------------------------------ */

interface MockResponse {
  ok: boolean;
  status: number;
  statusText: string;
  headers: Headers;
  json: () => Promise<any>;
  text: () => Promise<string>;
}

function jsonResponse(data: any, status = 200): Promise<MockResponse> {
  const body = JSON.stringify(data);
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    statusText: status >= 200 && status < 300 ? "OK" : "Error",
    headers: new Headers({ "Content-Type": "application/json" }),
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(body),
  } as MockResponse);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseBody(init?: RequestInit): any {
  if (!init || !init.body) return {};
  try {
    return JSON.parse(String(init.body));
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------------ */
/* Endpoint handlers                                                   */
/* ------------------------------------------------------------------ */

function handleApi(path: string, init?: RequestInit): Promise<MockResponse> {
  const method = (init?.method || "GET").toUpperCase();

  // GET /api/catalog
  if (method === "GET" && path === "/api/catalog") {
    return delay(120).then(() => jsonResponse({ status: "success", data: perfumeCatalog }));
  }

  // GET /api/reviews/:productId
  const reviewsMatch = path.match(/^\/api\/reviews\/([^/]+)$/);
  if (method === "GET" && reviewsMatch) {
    const productId = decodeURIComponent(reviewsMatch[1]);
    const productReviews = dbStore.reviews.filter((r) => r.productId === productId);
    return delay(120).then(() => jsonResponse({ status: "success", data: productReviews }));
  }

  // POST /api/reviews
  if (method === "POST" && path === "/api/reviews") {
    const { productId, username, rating, comment, photos } = parseBody(init);
    if (!productId || !username || !rating || !comment) {
      return Promise.resolve(jsonResponse({ status: "error", message: "Missing review information" }, 400));
    }
    const newReview: Review = {
      id: `R-${Math.floor(10000 + Math.random() * 90000)}`,
      productId,
      username,
      rating: Number(rating),
      comment,
      date: new Date().toISOString(),
      photos: photos || [],
    };
    dbStore.reviews.unshift(newReview);
    saveDB(dbStore);
    return delay(150).then(() => jsonResponse({ status: "success", review: newReview }));
  }

  // POST /api/auth/login
  if (method === "POST" && path === "/api/auth/login") {
    const { username } = parseBody(init);
    if (!username) {
      return Promise.resolve(
        jsonResponse({ status: "error", message: "Please enter your Username / Registered ID" }, 400),
      );
    }
    const normalizedUser = String(username).toLowerCase().trim();
    const user = dbStore.users[normalizedUser];
    if (!user) {
      return Promise.resolve(
        jsonResponse({ status: "error", message: "User not found. Try 'admin' or register a new one." }, 404),
      );
    }
    return delay(250).then(() => jsonResponse({ status: "success", user }));
  }

  // POST /api/auth/register
  if (method === "POST" && path === "/api/auth/register") {
    const { username, fullName, email, phone, address } = parseBody(init);
    if (!username || !fullName || !email || !phone) {
      return Promise.resolve(
        jsonResponse({ status: "error", message: "Please provide all required fields." }, 400),
      );
    }
    const normalizedUser = String(username).toLowerCase().trim();
    if (dbStore.users[normalizedUser]) {
      return Promise.resolve(
        jsonResponse({ status: "error", message: "Username already exists." }, 400),
      );
    }
    const newUser: User = {
      username: normalizedUser,
      fullName,
      email,
      phone,
      address: address || "",
      loyaltyPoints: 50,
      wishlist: [],
      purchaseHistory: [],
    };
    dbStore.users[normalizedUser] = newUser;
    saveDB(dbStore);
    return delay(250).then(() =>
      jsonResponse({ status: "success", message: "Registration successful!", user: newUser }),
    );
  }

  // POST /api/auth/profile
  if (method === "POST" && path === "/api/auth/profile") {
    const { username, fullName, email, phone, address, preferences } = parseBody(init);
    if (!username) {
      return Promise.resolve(jsonResponse({ status: "error", message: "Username required" }, 400));
    }
    const normalizedUser = String(username).toLowerCase().trim();
    const user = dbStore.users[normalizedUser];
    if (!user) {
      return Promise.resolve(jsonResponse({ status: "error", message: "User not found" }, 404));
    }
    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (preferences) user.preferences = preferences;
    saveDB(dbStore);
    return delay(150).then(() => jsonResponse({ status: "success", user }));
  }

  // POST /api/auth/wishlist
  if (method === "POST" && path === "/api/auth/wishlist") {
    const { username, productId } = parseBody(init);
    if (!username || !productId) {
      return Promise.resolve(jsonResponse({ status: "error", message: "Missing required info" }, 400));
    }
    const normalizedUser = String(username).toLowerCase().trim();
    const user = dbStore.users[normalizedUser];
    if (!user) {
      return Promise.resolve(jsonResponse({ status: "error", message: "User not found" }, 404));
    }
    const idx = user.wishlist.indexOf(productId);
    if (idx > -1) {
      user.wishlist.splice(idx, 1);
    } else {
      user.wishlist.push(productId);
    }
    saveDB(dbStore);
    return delay(150).then(() => jsonResponse({ status: "success", wishlist: user.wishlist }));
  }

  // POST /api/orders
  if (method === "POST" && path === "/api/orders") {
    const { username, fullName, phone, address, items, totalAmount, paymentMethod, isSubscription, subscriptionIntervalMonths } =
      parseBody(init);
    if (!fullName || !phone || !address || !items || !items.length || !totalAmount) {
      return Promise.resolve(jsonResponse({ status: "error", message: "Missing order information" }, 400));
    }
    const orderId = `ZP-${Math.floor(10000 + Math.random() * 90000)}`;
    const trackingNumber = `TRK-ZAIN-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newOrder: Order = {
      id: orderId,
      username: username ? String(username).toLowerCase().trim() : "Guest",
      fullName,
      phone,
      address,
      items,
      totalAmount,
      currency: "BDT",
      status: "Pending",
      trackingNumber,
      paymentMethod: paymentMethod || "COD",
      isSubscription: !!isSubscription,
      subscriptionIntervalMonths: isSubscription ? subscriptionIntervalMonths || 1 : undefined,
      date: new Date().toISOString(),
    };
    dbStore.orders.push(newOrder);
    if (username) {
      const normUser = String(username).toLowerCase().trim();
      const user = dbStore.users[normUser];
      if (user) {
        user.purchaseHistory.push(newOrder);
        user.loyaltyPoints += Math.floor(totalAmount * 0.1);
      }
    }
    saveDB(dbStore);
    return delay(400).then(() =>
      jsonResponse({ status: "success", message: "Order placed successfully!", order: newOrder }),
    );
  }

  // GET /api/orders/user/:username
  const userOrdersMatch = path.match(/^\/api\/orders\/user\/([^/]+)$/);
  if (method === "GET" && userOrdersMatch) {
    const username = decodeURIComponent(userOrdersMatch[1]).toLowerCase().trim();
    const orders = dbStore.orders.filter((o) => o.username.toLowerCase() === username);
    return delay(120).then(() => jsonResponse({ status: "success", data: orders }));
  }

  // GET /api/orders/track/:id
  const trackMatch = path.match(/^\/api\/orders\/track\/([^/]+)$/);
  if (method === "GET" && trackMatch) {
    const id = decodeURIComponent(trackMatch[1]).toUpperCase().trim();
    const order = dbStore.orders.find((o) => o.id === id || o.trackingNumber === id);
    if (!order) {
      return Promise.resolve(
        jsonResponse({ status: "error", message: "Order or Tracking Number not found" }, 404),
      );
    }
    return delay(200).then(() => jsonResponse({ status: "success", data: order }));
  }

  // POST /api/scent-quiz (heuristic matcher — same algorithm as server fallback)
  if (method === "POST" && path === "/api/scent-quiz") {
    const { scentFamily, intensity, genderVibe, occasion, season, notesPreference } = parseBody(init);
    if (!scentFamily || !intensity || !genderVibe) {
      return Promise.resolve(
        jsonResponse({ status: "error", message: "Please answer at least Scent Family, Intensity, and Vibe questions." }, 400),
      );
    }

    const scores = perfumeCatalog.map((perfume) => {
      let score = 0;
      if (
        perfume.collection.toLowerCase().includes(String(scentFamily).toLowerCase()) ||
        perfume.vibe.toLowerCase().includes(String(scentFamily).toLowerCase())
      ) {
        score += 5;
      }
      if (String(genderVibe).toLowerCase() === "unisex" && perfume.suitableFor.toLowerCase() === "unisex") {
        score += 4;
      } else if (String(genderVibe).toLowerCase() === perfume.suitableFor.toLowerCase()) {
        score += 4;
      }
      if (String(intensity).toLowerCase() === "strong" && perfume.lasting.includes("⭐⭐⭐⭐")) score += 3;
      if (String(intensity).toLowerCase() === "moderate" && perfume.lasting.includes("⭐⭐⭐")) score += 3;
      if (String(intensity).toLowerCase() === "subtle" && perfume.lasting.includes("⭐⭐")) score += 3;
      if (season && perfume.season.toLowerCase().includes(String(season).toLowerCase())) score += 2;
      if (occasion && perfume.occasion.toLowerCase().includes(String(occasion).toLowerCase())) score += 2;
      if (
        notesPreference &&
        (perfume.notes.top.toLowerCase().includes(String(notesPreference).toLowerCase()) ||
          perfume.notes.middle.toLowerCase().includes(String(notesPreference).toLowerCase()) ||
          perfume.notes.Base.toLowerCase().includes(String(notesPreference).toLowerCase()))
      ) {
        score += 3;
      }
      return { id: perfume.id, score };
    });

    scores.sort((a, b) => b.score - a.score);

    const recommendedId = scores[0]?.id || "royal-oud";
    const backupId = scores[1]?.id || "midnight-musk";

    const recPerfume = perfumeCatalog.find((p) => p.id === recommendedId) || perfumeCatalog[0];
    const backPerfume = perfumeCatalog.find((p) => p.id === backupId) || perfumeCatalog[4];

    return delay(900).then(() =>
      jsonResponse({
        status: "success",
        aiRecommended: false,
        recommendedId,
        explanation: `Based on your love for ${scentFamily} notes and a ${intensity} presence, our master perfumer recommends ${recPerfume.name}. This majestic formulation perfectly highlights your ${genderVibe} aesthetic, releasing a captivating aura of ${recPerfume.notes.top} at first breath, unfolding into elegant ${recPerfume.notes.middle} notes, and completing your signature with our guaranteed ${recPerfume.lastingText} longevity.`,
        backupId,
        backupExplanation: `Should you desire a secondary olfactory profile, ${backPerfume.name} offers a gorgeous alternative, delivering a ${backPerfume.vibe} character suited wonderfully for ${backPerfume.occasion}.`,
      }),
    );
  }

  // Unknown endpoint → simulate 404 JSON
  return Promise.resolve(
    jsonResponse({ status: "error", message: `Endpoint not found: ${path}` }, 404),
  );
}

/* ------------------------------------------------------------------ */
/* Install: wrap window.fetch                                          */
/* ------------------------------------------------------------------ */

export function installLocalApi() {
  const originalFetch = window.fetch.bind(window);

  // Seed DB defaults on very first visit (guard against restricted storage)
  try {
    if (!localStorage.getItem(DB_KEY)) {
      saveDB(JSON.parse(JSON.stringify(defaultDB)) as DB);
    }
  } catch (e) {
    console.warn("[Zain Perfume] localStorage unavailable, using in-memory demo data", e);
  }

  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    let url: string;
    if (typeof input === "string") {
      url = input;
    } else if (input instanceof URL) {
      url = input.href;
    } else {
      url = input.url;
    }

    // Normalize relative URL (strip origin/hash/query for matching)
    let path = url;
    try {
      path = new URL(url, window.location.origin).pathname;
    } catch {
      /* keep raw */
    }

    if (path.startsWith("/api/")) {
      return handleApi(path, init) as unknown as Promise<Response>;
    }

    return originalFetch(input, init);
  }) as typeof fetch;

  console.info("[Zain Perfume] Local API shim installed — boutique runs fully client-side.");
}

/** Reset demo data (useful for testing). */
export function resetLocalApi() {
  dbStore = JSON.parse(JSON.stringify(defaultDB)) as DB;
  saveDB(dbStore);
}
