/**
 * localApi.ts — Client-side API shim for the Zain Perfume boutique.
 *
 * Re-implements every /api/* endpoint in the browser:
 *   - Catalog is embedded (8 signature fragrances with realistic BDT pricing)
 *   - Users, orders and reviews persist in localStorage
 *   - The Scent Quiz uses a smart heuristic matcher (no external API key needed)
 */

import { Perfume, User, Order, Review } from "../types";

/* ------------------------------------------------------------------ */
/* Catalog (Base prices in BDT ৳)                                      */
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
      { size: "3ml", price: 1200, type: "Pure Oil Attar" },
      { size: "6ml", price: 2150, type: "Pure Oil Attar" },
      { size: "12ml", price: 3900, type: "Pure Oil Attar" },
      { size: "24ml", price: 7200, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 6800, type: "Eau de Parfum" },
    ],
  },
  {
    id: "amiri-oud",
    name: "Dehn El Oud Amiri",
    collection: "Arabic Collection",
    vibe: "Authentic, dark, warmly woody, traditional Arabic royalty",
    lasting: "⭐⭐⭐⭐ 12–24 Hours",
    lastingText: "12–24 Hours (Guaranteed)",
    notes: {
      top: "Traditional Agarwood, Incense, Frankincense",
      middle: "Warm Myrrh, Honey Blossom, Saffron Spice",
      Base: "Civet Wood, Oakmoss, Leather Accord, Dark Amber",
    },
    suitableFor: "Unisex",
    occasion: "Heritage events, traditional celebrations, Friday prayers, executive meetings",
    season: "All-year round, best in evenings",
    projection: "Heavy & Luxurious",
    sizes: [
      { size: "3ml", price: 1650, type: "Premium Attar" },
      { size: "6ml", price: 2950, type: "Premium Attar" },
      { size: "12ml", price: 5400, type: "Premium Attar" },
      { size: "24ml", price: 9800, type: "Premium Attar" },
      { size: "50ml Spray", price: 8900, type: "Eau de Parfum" },
    ],
  },
  {
    id: "imperial-rose",
    name: "Imperial Rose",
    collection: "Floral Collection",
    vibe: "Radiant, elegant, deeply romantic, luminous fresh bloom",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Damask Rose, Pink Pepper, Lychee",
      middle: "Turkish Rose, Sambac Jasmine, Peony",
      Base: "White Musk, Vanilla Absolute, Powdery Honey, Cedarwood",
    },
    suitableFor: "Women",
    occasion: "Romantic dates, exclusive daytime events, afternoon gatherings",
    season: "Spring & Summer",
    projection: "Moderate & Elegant",
    sizes: [
      { size: "3ml", price: 950, type: "Pure Oil Attar" },
      { size: "6ml", price: 1650, type: "Pure Oil Attar" },
      { size: "12ml", price: 2950, type: "Pure Oil Attar" },
      { size: "24ml", price: 5400, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 5200, type: "Eau de Parfum" },
    ],
  },
  {
    id: "ocean-fresh",
    name: "Blue Ocean Fresh",
    collection: "Fresh Collection",
    vibe: "Crisp marine air, bergamot zest, cool sparkling vetiver",
    lasting: "⭐⭐ 6–8 Hours",
    lastingText: "6–8 Hours (Guaranteed)",
    notes: {
      top: "Calabrian Grapefruit, Sea Salt Mist, Amalfi Lemon",
      middle: "Ocean Seaweed, Clary Sage, Juniper Berry",
      Base: "Precious Ambergris, Cedarwood Bark, Musk Mallow",
    },
    suitableFor: "Men",
    occasion: "Summer mornings, coastal travel, daytime casual wear",
    season: "Summer & Spring",
    projection: "Fresh, Radiating & Crisp",
    sizes: [
      { size: "3ml", price: 750, type: "Pure Oil Attar" },
      { size: "6ml", price: 1350, type: "Pure Oil Attar" },
      { size: "12ml", price: 2450, type: "Pure Oil Attar" },
      { size: "24ml", price: 4500, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 4600, type: "Eau de Parfum" },
    ],
  },
  {
    id: "golden-saffron",
    name: "Golden Saffron",
    collection: "Arabic Collection",
    vibe: "Warm exotic spice, golden sand, aromatic amber glow",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Persian Saffron, Cardamom, Bergamot",
      middle: "Marigold, Nutmeg, Warm Cloves",
      Base: "Cedarwood, Rich Labdanum, Patchouli, Incense Smoke",
    },
    suitableFor: "Unisex",
    occasion: "Evening dinners, autumn travel, intimate social gatherings",
    season: "Autumn & Winter",
    projection: "Intimate & Captivating",
    sizes: [
      { size: "3ml", price: 1050, type: "Pure Oil Attar" },
      { size: "6ml", price: 1850, type: "Pure Oil Attar" },
      { size: "12ml", price: 3400, type: "Pure Oil Attar" },
      { size: "24ml", price: 6200, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 5900, type: "Eau de Parfum" },
    ],
  },
  {
    id: "midnight-musk",
    name: "Midnight Musk",
    collection: "Premium Collection",
    vibe: "Velvety, sensual, clean, mysterious powdery musk",
    lasting: "⭐⭐⭐⭐ 12–24 Hours",
    lastingText: "12–24 Hours (Guaranteed)",
    notes: {
      top: "White Bergamot, Pear Blossom, Aldehydes",
      middle: "Royal Black Musk, Violet Petals, Heliotrope",
      Base: "Warm Patchouli, Madagascar Vanilla Orchid, Vetiver, Sandalwood",
    },
    suitableFor: "Unisex",
    occasion: "Formal gala dinners, evening outings, winter celebrations",
    season: "All seasons, best for night",
    projection: "Alluring & Silky",
    sizes: [
      { size: "3ml", price: 1350, type: "Pure Oil Attar" },
      { size: "6ml", price: 2400, type: "Pure Oil Attar" },
      { size: "12ml", price: 4400, type: "Pure Oil Attar" },
      { size: "24ml", price: 8200, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 7600, type: "Eau de Parfum" },
    ],
  },
  {
    id: "majestic-sandal",
    name: "Majestic Sandalwood",
    collection: "Woody Collection",
    vibe: "Creamy, serene, smooth, grounding earthy luxury",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Guatemalan Cardamom, Violet Accord, Iris",
      middle: "Mysore Sandalwood, Papyrus Reed, Leather Touch",
      Base: "Virginian Cedarwood, Warm Amber, Musk Shavings",
    },
    suitableFor: "Unisex",
    occasion: "Executive boardrooms, daily signature wear, quiet leisure days",
    season: "Spring, Autumn & Winter",
    projection: "Polished & Close",
    sizes: [
      { size: "3ml", price: 990, type: "Pure Oil Attar" },
      { size: "6ml", price: 1750, type: "Pure Oil Attar" },
      { size: "12ml", price: 3150, type: "Pure Oil Attar" },
      { size: "24ml", price: 5800, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 5500, type: "Eau de Parfum" },
    ],
  },
  {
    id: "jasmine-velvet",
    name: "Jasmine Velvet",
    collection: "Floral Collection",
    vibe: "Intoxicating white floral, velvet skin scent, pure grace",
    lasting: "⭐⭐⭐ 10–12 Hours",
    lastingText: "10–12 Hours (Guaranteed)",
    notes: {
      top: "Italian Jasmine, Orange Blossom, Sweet Peach",
      middle: "Ylang-Ylang, Royal Tuberose, Gardenia",
      Base: "Precious Tonka Bean, Golden Amber, Creamy Vanilla, Powdery Musk",
    },
    suitableFor: "Women",
    occasion: "Evening receptions, candlelight dining, grand anniversaries",
    season: "Spring, Summer & Autumn",
    projection: "Captivating & Soft",
    sizes: [
      { size: "3ml", price: 950, type: "Pure Oil Attar" },
      { size: "6ml", price: 1650, type: "Pure Oil Attar" },
      { size: "12ml", price: 2950, type: "Pure Oil Attar" },
      { size: "24ml", price: 5400, type: "Pure Oil Attar" },
      { size: "50ml Spray", price: 5200, type: "Eau de Parfum" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* localStorage database                                               */
/* ------------------------------------------------------------------ */

const DB_KEY = "zain_perfume_db_v2";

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
      address: "House-9, Road-2, Sector-2, Block-D, Aftabnagar, Dhaka",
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
      address: "House-9, Road-2, Sector-2, Block-D, Aftabnagar, Dhaka",
      items: [
        {
          id: "royal-oud",
          name: "Royal Oud",
          selectedSize: "12ml",
          size: "12ml",
          price: 3900,
          quantity: 1,
          image: "royal-oud",
        },
      ],
      totalAmount: 3900,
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
        "Royal Oud opens with crisp Cambodian oud and settles into a refined saffron-leather trail that stays on my coat for a full day. Remarkable depth for the price.",
      date: "2026-06-28T14:22:10.000Z",
    },
    {
      id: "r2",
      productId: "royal-oud",
      username: "Sabrina S.",
      rating: 5,
      comment:
        "Truly invisible luxury. I received compliments throughout the entire evening reception, and the 12ml pure oil lasts months with just a single swipe.",
      date: "2026-07-02T09:15:30.000Z",
    },
    {
      id: "r3",
      productId: "midnight-musk",
      username: "Tariqul Islam",
      rating: 5,
      comment:
        "Smooth black musk blended cleanly with vetiver and vanilla orchid. Quiet, refined, and lasts comfortably past 12 hours.",
      date: "2026-07-05T20:10:00.000Z",
    },
    {
      id: "r4",
      productId: "imperial-rose",
      username: "Dr. Farah Ahmed",
      rating: 5,
      comment:
        "My daily signature. Pink pepper and Damascus rose feel luminous without ever turning overly sweet.",
      date: "2026-07-10T11:30:00.000Z",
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
    return delay(60).then(() => jsonResponse({ status: "success", data: perfumeCatalog }));
  }

  // GET /api/reviews/:productId
  const reviewsMatch = path.match(/^\/api\/reviews\/([^/]+)$/);
  if (method === "GET" && reviewsMatch) {
    const productId = decodeURIComponent(reviewsMatch[1]);
    const productReviews =
      productId === "all"
        ? dbStore.reviews
        : dbStore.reviews.filter((r) => r.productId === productId);
    return delay(60).then(() => jsonResponse({ status: "success", data: productReviews }));
  }

  // POST /api/reviews
  if (method === "POST" && path === "/api/reviews") {
    const { productId, username, rating, comment, photos } = parseBody(init);
    if (!productId || !username || !rating || !comment) {
      return jsonResponse({ status: "error", message: "Missing review information" }, 400);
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
    return delay(100).then(() => jsonResponse({ status: "success", review: newReview }));
  }

  // POST /api/auth/login
  if (method === "POST" && path === "/api/auth/login") {
    const { username } = parseBody(init);
    if (!username) {
      return jsonResponse({ status: "error", message: "Please enter your Username / Registered ID" }, 400);
    }
    const normalizedUser = String(username).toLowerCase().trim();
    const user = dbStore.users[normalizedUser];
    if (!user) {
      return jsonResponse(
        { status: "error", message: "User not found. Try 'admin' or register a new account." },
        404
      );
    }
    return delay(150).then(() => jsonResponse({ status: "success", user }));
  }

  // POST /api/auth/register
  if (method === "POST" && path === "/api/auth/register") {
    const { username, fullName, email, phone, address } = parseBody(init);
    if (!username || !fullName || !email || !phone) {
      return jsonResponse({ status: "error", message: "Please provide all required fields." }, 400);
    }
    const normalizedUser = String(username).toLowerCase().trim();
    if (dbStore.users[normalizedUser]) {
      return jsonResponse({ status: "error", message: "Username already exists." }, 400);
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
    return delay(150).then(() =>
      jsonResponse({ status: "success", message: "Registration successful!", user: newUser })
    );
  }

  // POST /api/auth/profile
  if (method === "POST" && path === "/api/auth/profile") {
    const { username, fullName, email, phone, address, preferences } = parseBody(init);
    if (!username) {
      return jsonResponse({ status: "error", message: "Username required" }, 400);
    }
    const normalizedUser = String(username).toLowerCase().trim();
    const user = dbStore.users[normalizedUser];
    if (!user) {
      return jsonResponse({ status: "error", message: "User not found" }, 404);
    }
    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (preferences) user.preferences = preferences;
    saveDB(dbStore);
    return delay(100).then(() => jsonResponse({ status: "success", user }));
  }

  // POST /api/auth/wishlist
  if (method === "POST" && path === "/api/auth/wishlist") {
    const { username, productId } = parseBody(init);
    if (!username || !productId) {
      return jsonResponse({ status: "error", message: "Missing required info" }, 400);
    }
    const normalizedUser = String(username).toLowerCase().trim();
    const user = dbStore.users[normalizedUser];
    if (!user) {
      return jsonResponse({ status: "error", message: "User not found" }, 404);
    }
    const idx = user.wishlist.indexOf(productId);
    if (idx > -1) {
      user.wishlist.splice(idx, 1);
    } else {
      user.wishlist.push(productId);
    }
    saveDB(dbStore);
    return delay(80).then(() => jsonResponse({ status: "success", wishlist: user.wishlist }));
  }

  // POST /api/orders
  if (method === "POST" && path === "/api/orders") {
    const {
      username,
      fullName,
      phone,
      address,
      items,
      totalAmount,
      paymentMethod,
      isSubscription,
      subscriptionIntervalMonths,
      giftWrap,
      giftMessage,
    } = parseBody(init);
    if (!fullName || !phone || !address || !items || !items.length || totalAmount === undefined) {
      return jsonResponse({ status: "error", message: "Missing order information" }, 400);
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
      giftWrap: Boolean(giftWrap),
      giftMessage: giftMessage || undefined,
      date: new Date().toISOString(),
    };
    dbStore.orders.unshift(newOrder);
    if (username) {
      const normUser = String(username).toLowerCase().trim();
      const user = dbStore.users[normUser];
      if (user) {
        user.purchaseHistory.unshift(newOrder);
        user.loyaltyPoints += Math.floor(totalAmount * 0.01);
      }
    }
    saveDB(dbStore);
    return delay(220).then(() =>
      jsonResponse({ status: "success", message: "Order placed successfully!", order: newOrder })
    );
  }

  // GET /api/orders/user/:username
  const userOrdersMatch = path.match(/^\/api\/orders\/user\/([^/]+)$/);
  if (method === "GET" && userOrdersMatch) {
    const username = decodeURIComponent(userOrdersMatch[1]).toLowerCase().trim();
    const orders = dbStore.orders.filter((o) => o.username.toLowerCase() === username);
    return delay(80).then(() => jsonResponse({ status: "success", data: orders }));
  }

  // GET /api/orders/track/:id
  const trackMatch = path.match(/^\/api\/orders\/track\/([^/]+)$/);
  if (method === "GET" && trackMatch) {
    const id = decodeURIComponent(trackMatch[1]).toUpperCase().trim();
    const order = dbStore.orders.find(
      (o) => o.id.toUpperCase() === id || o.trackingNumber.toUpperCase() === id
    );
    if (!order) {
      return jsonResponse({ status: "error", message: "Order or Tracking Number not found" }, 404);
    }
    return delay(120).then(() => jsonResponse({ status: "success", data: order }));
  }

  // POST /api/scent-quiz
  if (method === "POST" && path === "/api/scent-quiz") {
    const { scentFamily, intensity, genderVibe, occasion, season, notesPreference } = parseBody(init);
    if (!scentFamily || !intensity || !genderVibe) {
      return jsonResponse(
        { status: "error", message: "Please answer at least Scent Family, Intensity, and Vibe questions." },
        400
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
    const backPerfume = perfumeCatalog.find((p) => p.id === backupId) || perfumeCatalog[5];

    return delay(550).then(() =>
      jsonResponse({
        status: "success",
        aiRecommended: false,
        recommendedId,
        explanation: `Based on your preference for ${scentFamily} notes and a ${intensity.toLowerCase()} presence, we recommend ${recPerfume.name}. It balances your ${genderVibe.toLowerCase()} profile with ${recPerfume.notes.top} at the opening, ${recPerfume.notes.middle} through the heart, and ${recPerfume.lastingText.replace(" (Guaranteed)", "")} wear time.`,
        backupId,
        backupExplanation: `As a complementary option, ${backPerfume.name} offers a ${backPerfume.vibe.toLowerCase()} character tailored for ${backPerfume.occasion.toLowerCase()}.`,
      })
    );
  }

  return jsonResponse({ status: "error", message: `Endpoint not found: ${path}` }, 404);
}

/* ------------------------------------------------------------------ */
/* Client-side API helper (never mutates getter-only window.fetch)     */
/* ------------------------------------------------------------------ */

export function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  let url: string;
  if (typeof input === "string") {
    url = input;
  } else if (input instanceof URL) {
    url = input.href;
  } else {
    url = input.url;
  }

  let path = url;
  try {
    path = new URL(url, window.location.origin).pathname;
  } catch {
    /* keep raw */
  }

  if (path.startsWith("/api/")) {
    return handleApi(path, init) as unknown as Promise<Response>;
  }

  return window.fetch(input, init);
}

export function installLocalApi() {
  try {
    if (!localStorage.getItem(DB_KEY)) {
      saveDB(JSON.parse(JSON.stringify(defaultDB)) as DB);
    }
  } catch (e) {
    console.warn("[Zain Perfume] localStorage unavailable, using in-memory demo data", e);
  }
}

export function resetLocalApi() {
  dbStore = JSON.parse(JSON.stringify(defaultDB)) as DB;
  saveDB(dbStore);
}
