export type CurrencyCode = "BDT" | "USD" | "EUR";

export type ShippingRegion = "dhaka" | "bangladesh" | "global";

export type PaymentMethod = "COD" | "bKash" | "Online";

export type AppView =
  | "home"
  | "shop"
  | "collections"
  | "offers"
  | "reviews"
  | "wishlist"
  | "about"
  | "contact"
  | "profile";

export type PolicyKey = "privacy" | "returns" | "shipping" | null;

export interface PerfumeSize {
  size: string;
  price: number; // Base price in BDT
  type: string;
}

export interface PerfumeNotes {
  top: string;
  middle: string;
  Base: string;
}

export interface Perfume {
  id: string;
  name: string;
  collection: string;
  vibe: string;
  lasting: string;
  lastingText: string;
  notes: PerfumeNotes;
  suitableFor: string;
  occasion: string;
  season: string;
  projection: string;
  sizes: PerfumeSize[];
}

export interface CartItem {
  id: string;
  name: string;
  collection: string;
  selectedSize: string;
  price: number; // Base unit price in BDT
  quantity: number;
  isSubscription: boolean;
  subscriptionInterval: number; // in months
  imageType: string;
}

export interface User {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  loyaltyPoints: number;
  wishlist: string[];
  purchaseHistory: any[];
  preferences?: {
    scentFamily?: string;
    intensity?: string;
    genderVibe?: string;
  };
}

export interface Order {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  address: string;
  items: any[];
  totalAmount: number; // BDT
  currency: string;
  status: "Pending" | "Processing" | "Shipped" | "Delivered";
  trackingNumber: string;
  paymentMethod: PaymentMethod;
  isSubscription: boolean;
  subscriptionIntervalMonths?: number;
  giftWrap?: boolean;
  giftMessage?: string;
  date: string;
}

export interface Review {
  id: string;
  productId: string;
  username: string;
  rating: number;
  comment: string;
  date: string;
  photos?: string[];
}

export interface AppliedCoupon {
  code: string;
  discountPercent: number;
  freeShipping?: boolean;
  label: string;
}

export type SortOption = "featured" | "price-asc" | "price-desc" | "longevity" | "name-asc";

export interface CatalogFilters {
  query: string;
  collection: string;
  gender: string;
  lasting: string;
  format: string; // "All" | "Attar" | "Spray"
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface ShippingFormData {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  region: ShippingRegion;
  giftWrap: boolean;
  giftMessage: string;
}
