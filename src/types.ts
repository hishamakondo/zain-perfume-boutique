export interface PerfumeSize {
  size: string;
  price: number;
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
  price: number;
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
  totalAmount: number;
  currency: string;
  status: "Pending" | "Processing" | "Shipped" | "Delivered";
  trackingNumber: string;
  paymentMethod: "COD" | "Online" | "bKash";
  isSubscription: boolean;
  subscriptionIntervalMonths?: number;
  date: string;
}

export interface Review {
  id: string;
  productId: string;
  username: string;
  rating: number;
  comment: string;
  date: string;
  photos?: string[]; // base64 images
}
