import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, Heart, User as UserIcon, Search, Phone, Sparkles, 
  ChevronRight, X, Plus, Minus, Check, ArrowRight, ShieldCheck, Truck, 
  MapPin, Menu, Clock, MessageSquare, Facebook, Send, ArrowUp, Star, Gift, Moon, Sun, 
  ShieldAlert, Award, Link
} from "lucide-react";

import { Perfume, CartItem, User, Order, Review } from "./types";
import Logo from "./components/Logo";
import ProductCard from "./components/ProductCard";
import InteractiveScentQuiz from "./components/InteractiveScentQuiz";
import AccountPanel from "./components/AccountPanel";
import ReviewsSection from "./components/ReviewsSection";
import PerfumeBottle from "./components/PerfumeBottle";

export default function App() {
  // Global View states
  const [activeTab, setActiveTab] = useState<"home" | "shop" | "collections" | "offers" | "reviews" | "wishlist" | "about" | "contact" | "profile">("home");
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showScentQuiz, setShowScentQuiz] = useState(false);
  const [catalog, setCatalog] = useState<Perfume[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // User Authentication & Session
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Cart and checkout states
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("zain_perfume_cart_v1");
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState<{ productId?: string; name: string; message?: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerToast = (payload: { productId?: string; name: string; message?: string }) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(payload);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem("zain_perfume_cart_v1", JSON.stringify(cart));
    } catch {
      /* ignore storage errors */
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState<{ code: string; discountPercent: number } | null>(null);
  const [shippingRegion, setShippingRegion] = useState("dhaka");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Online" | "bKash">("COD");
  const [orderConfirmation, setOrderConfirmation] = useState<Order | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "shipping" | "payment" | "confirmed">("cart");

  // Advanced Search & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollection, setSelectedCollection] = useState("All");
  const [selectedGender, setSelectedGender] = useState("All");
  const [selectedLasting, setSelectedLasting] = useState("All");

  // Recently Viewed & Frequently Bought
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  
  // Accessibility Onyx dark mode or gold contrast
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: "", email: "", msg: "" });
  const [contactSuccess, setContactSuccess] = useState(false);

  // Tracking query
  const [trackingQuery, setTrackingQuery] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingError, setTrackingError] = useState("");
  const [catalogLoading, setCatalogLoading] = useState(true);

  // Countdown timer for limited-time luxury offer
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

  // Load catalog on mount
  useEffect(() => {
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          setCatalog(data.data);
        }
        setCatalogLoading(false);
      })
      .catch((err) => {
        console.error("Error loading catalogue", err);
        setCatalogLoading(false);
      });

    // Seed/Load database elements from the backend
    fetchReviews("royal-oud");
  }, []);

  // Update order tracking and local purchases on user sign-in
  const fetchReviews = (productId: string) => {
    fetch(`/api/reviews/${productId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          setReviews(data.data);
        }
      });
  };

  // Scroll to top detector
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Countdown timer clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { hours: prev.hours, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 }; // reset
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle Logins
  const handleLogin = async (username: string): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await response.json();
      if (data.status === "success") {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        try {
          const ordersRes = await fetch(`/api/orders/user/${encodeURIComponent(data.user.username)}`);
          const ordersData = await ordersRes.json();
          if (ordersData.status === "success" && Array.isArray(ordersData.data)) {
            setOrders(ordersData.data);
          }
        } catch (err) {
          console.error("Failed loading user orders", err);
        }
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Handle Registers
  const handleRegister = async (userData: any): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      const data = await response.json();
      if (data.status === "success") {
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Handle Logouts
  const handleLogout = () => {
    setCurrentUser(null);
    setOrders([]);
    setCart([]);
    setActiveTab("home");
  };

  // Cart Operations
  const handleAddToCart = (perfume: Perfume, size: string, isSubscription = false, interval = 1, showToast = true) => {
    const selectedSizeSpec = perfume.sizes.find((s) => s.size === size)!;
    const existingIndex = cart.findIndex(
      (item) => item.id === perfume.id && item.selectedSize === size && item.isSubscription === isSubscription
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      const newItem: CartItem = {
        id: perfume.id,
        name: perfume.name,
        collection: perfume.collection,
        selectedSize: size,
        price: selectedSizeSpec.price,
        quantity: 1,
        isSubscription,
        subscriptionInterval: interval,
        imageType: perfume.id,
      };
      setCart((prev) => [...prev, newItem]);
    }
    if (showToast) {
      triggerToast({ productId: perfume.id, name: perfume.name });
    } else {
      setShowCart(true);
    }
  };

  const handleUpdateCartQuantity = (id: string, size: string, isSub: boolean, diff: number) => {
    const updated = cart
      .map((item) => {
        if (item.id === id && item.selectedSize === size && item.isSubscription === isSub) {
          return { ...item, quantity: Math.max(0, item.quantity + diff) };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);
    setCart(updated);
  };

  const handleToggleWishlist = async (productId: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const response = await fetch("/api/auth/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: currentUser.username, productId }),
      });
      const data = await response.json();
      if (data.status === "success") {
        setCurrentUser({ ...currentUser, wishlist: data.wishlist });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBuyNow = (perfume: Perfume, size: string) => {
    handleAddToCart(perfume, size, false, 1, false);
    setCheckoutStep("shipping");
  };

  const handleApplyCoupon = () => {
    const upperCode = couponCode.toUpperCase().trim();
    if (upperCode === "ZAIN15" || upperCode === "ZAINGOLD") {
      setCouponApplied({ code: upperCode, discountPercent: 15 });
    } else if (upperCode === "WELCOME50") {
      setCouponApplied({ code: upperCode, discountPercent: 50 });
    } else {
      alert("Invalid boutique coupon code.");
    }
    setCouponCode("");
  };

  // Compute Cart Calculations
  const cartSubtotal = cart.reduce((acc, item) => {
    const priceWithSubDiscount = item.isSubscription ? item.price * 0.9 : item.price; // 10% off for subscriptions!
    return acc + priceWithSubDiscount * item.quantity;
  }, 0);

  const couponDiscount = couponApplied ? (cartSubtotal * couponApplied.discountPercent) / 100 : 0;
  
  const shippingCost = shippingRegion === "dhaka" ? 2 : shippingRegion === "global" ? 25 : 5; // global vs outside Dhaka
  const cartTotal = Math.max(0, cartSubtotal - couponDiscount + shippingCost);

  // Submit Order Checkout
  const handlePlaceOrder = async () => {
    const nameInput = (document.getElementById("checkout-name") as HTMLInputElement)?.value.trim();
    const phoneInput = (document.getElementById("checkout-phone") as HTMLInputElement)?.value.trim();
    const addressInput = (document.getElementById("checkout-address") as HTMLTextAreaElement)?.value.trim();

    const customerInfo = {
      username: currentUser?.username || "Guest",
      fullName: nameInput || currentUser?.fullName || "",
      phone: phoneInput || currentUser?.phone || "",
      address: addressInput || currentUser?.address || "",
    };

    if (!customerInfo.fullName || !customerInfo.phone || !customerInfo.address) {
      alert("Please enter your complete delivery details (name, phone, and address).");
      return;
    }

    try {
      const orderPayload = {
        username: currentUser?.username || "",
        fullName: customerInfo.fullName,
        phone: customerInfo.phone,
        address: customerInfo.address,
        items: cart,
        totalAmount: parseFloat(cartTotal.toFixed(2)),
        paymentMethod,
        isSubscription: cart.some((c) => c.isSubscription),
        subscriptionIntervalMonths: cart.find((c) => c.isSubscription)?.subscriptionInterval || 1,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await response.json();
      if (data.status === "success") {
        setOrderConfirmation(data.order);
        setOrders((prev) => [...prev, data.order]);
        
        // Award loyalty points locally if signed in
        if (currentUser) {
          const updatedUser = { ...currentUser };
          updatedUser.loyaltyPoints += Math.floor(cartTotal * 0.1);
          updatedUser.purchaseHistory.push(data.order);
          setCurrentUser(updatedUser);
        }

        setCart([]);
        setCouponApplied(null);
        setCheckoutStep("confirmed");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // View individual product and trigger recently viewed caching
  const handleViewProduct = (perfume: Perfume) => {
    setSelectedPerfume(perfume);
    fetchReviews(perfume.id);

    // Recently viewed stack
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== perfume.id);
      return [perfume.id, ...filtered].slice(0, 4); // Limit to 4
    });
  };

  // Reviews integration
  const handleAddReview = async (reviewData: any) => {
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });
      const data = await response.json();
      if (data.status === "success") {
        setReviews((prev) => [data.review, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Track past order manual lookups
  const handleTrackQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingError("");
    setTrackedOrder(null);

    if (!trackingQuery.trim()) return;

    try {
      const response = await fetch(`/api/orders/track/${trackingQuery.trim()}`);
      const data = await response.json();
      if (data.status === "success") {
        setTrackedOrder(data.data);
      } else {
        setTrackingError("Invalid Tracking ID or Order reference number.");
      }
    } catch (err) {
      setTrackingError("Network anomaly. Please try again.");
    }
  };

  // Floating button triggers
  const handleWhatsAppChat = () => {
    window.open("https://wa.me/8801329563245", "_blank");
  };

  const handleFacebookPage = () => {
    window.open("https://www.facebook.com/share/1CqbWxoZba/", "_blank");
  };

  // Filtering catalogue list
  const filteredProducts = catalog.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.notes.top.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.notes.Base.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCollection = selectedCollection === "All" || product.collection.toLowerCase().includes(selectedCollection.toLowerCase());
    const matchesGender = selectedGender === "All" || product.suitableFor.toLowerCase() === selectedGender.toLowerCase() || product.suitableFor.toLowerCase() === "unisex";
    
    let matchesLasting = true;
    if (selectedLasting !== "All") {
      if (selectedLasting === "12-24h") matchesLasting = product.lasting.includes("⭐⭐⭐⭐");
      if (selectedLasting === "10-12h") matchesLasting = product.lasting.includes("⭐⭐⭐");
      if (selectedLasting === "6-8h") matchesLasting = product.lasting.includes("⭐⭐");
    }

    return matchesSearch && matchesCollection && matchesGender && matchesLasting;
  });

  // Products saved to the current user's wishlist vault
  const wishlistProducts = currentUser
    ? catalog.filter((p) => currentUser.wishlist.includes(p.id))
    : [];

  // Related products for "You May Also Like" section
  const getRelatedProducts = (perfume: Perfume, count = 3) =>
    catalog.filter((p) => p.collection === perfume.collection && p.id !== perfume.id).slice(0, count);

  return (
    <div className={`min-h-screen bg-[#FBF6EF] text-stone-500 selection:bg-amber-400 selection:text-black flex flex-col font-sans transition-colors duration-500 ${isHighContrast ? "brightness-110 contrast-115" : ""}`} id="zain-app-root">
      
      {/* Top Elite Promo Ticker Bar */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 border-b border-amber-400/20 py-2 px-4 text-center text-[10px] tracking-[0.2em] uppercase text-amber-400/90 font-mono flex items-center justify-between z-40">
        <span className="hidden md:inline">✨ Official Member: Aftabnagar, Dhaka Boutique</span>
        <div className="mx-auto md:mx-0 flex items-center space-x-2">
          <span>👑 Private Vault Offer: USE CODE <strong className="text-white bg-amber-900/60 px-1.5 py-0.5 rounded font-bold">WELCOME50</strong> FOR 50% BONUS DISCOUNT</span>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          <button onClick={() => setIsHighContrast(!isHighContrast)} className="hover:text-white flex items-center gap-1 transition-colors">
            {isHighContrast ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
            <span>Contrast Settings</span>
          </button>
        </div>
      </div>

      {/* Sticky Premium Header */}
      <header className="sticky top-0 z-30 bg-[#241C18]/90 backdrop-blur-md border-b border-amber-400/10 transition-all" id="boutique-sticky-header">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          
          {/* Logo on Left */}
          <div className="cursor-pointer" onClick={() => setActiveTab("home")} id="header-logo-container">
            <div className="flex items-center space-x-2.5">
              {/* Scaled Mini Inline Logo */}
              <Logo size="sm" />
            </div>
          </div>

          {/* Luxury Mega Navigation links */}
          <nav className="hidden lg:flex items-center space-x-5 xl:space-x-7 text-[11px] uppercase tracking-[0.14em] font-medium text-stone-300" id="main-navigation">
            {[
              { id: "home", label: "Home" },
              { id: "shop", label: "Catalog" },
              { id: "collections", label: "Collections" },
              { id: "offers", label: "Offers" },
              { id: "reviews", label: "Reviews" },
              { id: "about", label: "Our Story" },
              { id: "contact", label: "Contact" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setShowMobileMenu(false);
                }}
                className={`relative py-2 transition-all hover:text-amber-500 whitespace-nowrap ${
                  activeTab === tab.id ? "text-amber-400 font-bold" : ""
                }`}
                id={`nav-link-${tab.id}`}
              >
                <span className="flex items-center gap-1">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#C97B76] to-[#E8B4A6]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Action Row */}
          <div className="flex items-center space-x-4">
            
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 text-stone-400 hover:text-amber-400 transition-colors"
              aria-label="Toggle navigation menu"
              id="mobile-menu-toggle"
            >
              {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Scent Quiz launcher */}
            <button
              onClick={() => setShowScentQuiz(true)}
              className="hidden sm:flex items-center space-x-1.5 px-4 py-2 rounded-full bg-amber-950/40 border border-amber-400/30 text-amber-500 hover:bg-amber-950/70 transition-all text-[10px] uppercase tracking-widest font-semibold"
              id="header-quiz-launcher"
            >
              <Sparkles className="h-3 w-3 text-amber-400 animate-pulse" />
              <span>Scent Quiz</span>
            </button>

            {/* Wishlist trigger */}
            <button
              onClick={() => {
                if (currentUser) {
                  setActiveTab("wishlist");
                } else {
                  setShowAuthModal(true);
                }
              }}
              className="p-2 text-stone-400 hover:text-amber-400 transition-colors relative"
              aria-label="My Wishlist"
              id="header-wishlist-trigger"
            >
              <Heart className="h-5 w-5" />
              {currentUser && currentUser.wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-amber-600 to-amber-300 text-[#2A231B] font-bold text-[9px] h-4 w-4 rounded-full flex items-center justify-center border border-black font-mono">
                  {currentUser.wishlist.length}
                </span>
              )}
            </button>

            {/* Profile trigger */}
            <button
              onClick={() => {
                if (currentUser) {
                  setActiveTab("profile");
                } else {
                  setShowAuthModal(true);
                }
              }}
              className="p-2 text-stone-400 hover:text-amber-400 transition-colors relative"
              aria-label="User Boutique Profile"
              id="header-profile-trigger"
            >
              <UserIcon className="h-5 w-5" />
              {currentUser && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-500" />
              )}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={() => setShowCart(true)}
              className="p-2 text-stone-400 hover:text-amber-400 transition-colors relative"
              aria-label="Shopping Cart"
              id="header-cart-trigger"
            >
              <ShoppingBag className="h-5 w-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-amber-600 to-amber-300 text-[#2A231B] font-bold text-[9px] h-4 w-4 rounded-full flex items-center justify-center border border-black font-mono">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Menu */}
        {showMobileMenu && (
          <div className="lg:hidden border-t border-amber-400/10 bg-[#241C18]/95 backdrop-blur-md px-4 py-4 space-y-1" id="mobile-navigation-menu">
            {[
              { id: "home", label: "Home" },
              { id: "shop", label: "Private Catalog" },
              { id: "collections", label: "Signature Collections" },
              { id: "offers", label: "Vault Offers" },
              { id: "reviews", label: "Client Reviews" },
              { id: "wishlist", label: "Wishlist Vault" },
              { id: "about", label: "Our Story" },
              { id: "contact", label: "Contact Guild" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setShowMobileMenu(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs uppercase tracking-widest transition-colors ${
                  activeTab === tab.id
                    ? "bg-amber-950/40 text-amber-500 border border-amber-400/30"
                    : "text-stone-300 hover:bg-stone-900"
                }`}
                id={`mobile-nav-${tab.id}`}
              >
                {tab.label}
              </button>
            ))}
            <button
              onClick={() => {
                setShowScentQuiz(true);
                setShowMobileMenu(false);
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-xs uppercase tracking-widest text-amber-400 hover:bg-stone-900 flex items-center gap-2"
              id="mobile-nav-quiz"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              <span>Scent Quiz Advisor</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-grow">
        
        {/* VIEW: HOME VIEW */}
        {activeTab === "home" && (
          <div className="space-y-16 pb-20">
            
            {/* HERO BANNER SECTION (Reflecting original visual exactly) */}
            <section className="relative min-h-[500px] lg:min-h-[600px] bg-[#241C18] flex items-center overflow-hidden border-b border-amber-400/15" id="luxury-hero-banner">
              {/* Background Luxury Dark Canvas and lighting elements */}
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(circle at center, rgba(74, 42, 40, 0.6) 0%, #241C18 55%, #1D1613 100%)" }}
              />
              
              {/* Abstract decorative golden line circles */}
              <div className="absolute -left-20 -top-20 h-[500px] w-[500px] rounded-full border border-amber-400/5 pointer-events-none" />
              <div className="absolute right-0 bottom-0 h-[600px] w-[600px] rounded-full border border-amber-400/5 pointer-events-none" />

              <div className="max-w-7xl mx-auto px-4 md:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10 py-12 items-center">
                
                {/* Left Side: Brand presentation */}
                <div className="lg:col-span-6 space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start">
                  
                  {/* The Exact Original Logo representation centered/left aligned */}
                  <div className="mb-4">
                    <Logo size="lg" />
                  </div>

                  <h2 className="text-xs font-mono tracking-[0.3em] text-amber-400/80 uppercase">
                    CRAFTED FOR ELEGANCE &bull; MADE TO LEAVE A LASTING IMPRESSION
                  </h2>

                  <p className="text-stone-400 text-sm md:text-base max-w-xl leading-relaxed font-light">
                    Zain Perfume presents highly-concentrated oil attars and master-blended sprays crafted from genuine Cambodian Oud, luxury Taif Rose, and warm Persian saffron. We guarantee absolute sillage longevity up to 24 hours.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full sm:w-auto">
                    <button
                      onClick={() => setActiveTab("shop")}
                      className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#C97B76] via-[#E8B4A6] to-[#B76E79] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-[0_4px_25px_rgba(201,123,118,0.35)] hover:brightness-110 transition-all flex items-center justify-center gap-2"
                      id="hero-shop-now-btn"
                    >
                      <span>Shop Now</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setShowScentQuiz(true)}
                      className="w-full sm:w-auto px-8 py-3.5 bg-stone-950 border border-amber-400/30 text-amber-500 hover:text-white hover:border-amber-400 font-semibold text-xs uppercase tracking-widest rounded-full transition-all flex items-center justify-center gap-2"
                      id="hero-explore-quiz-btn"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                      <span>Explore Collection</span>
                    </button>
                  </div>

                </div>

                {/* Right Side: Showcase of Three Luxury Black & Gold Bottles (reflecting third uploaded image banner) */}
                <div className="lg:col-span-6 flex justify-center items-center relative mt-8 lg:mt-0">
                  <div className="relative w-full max-w-lg h-[360px] flex justify-center items-end space-x-[-15px] sm:space-x-[-25px]" id="hero-perfume-bottle-stack">
                    
                    {/* Bottle 1: Ocean Fresh (Left) */}
                    <div 
                      onClick={() => handleViewProduct(catalog.find(p => p.id === "ocean-fresh") || { id: "ocean-fresh", name: "Blue Ocean Fresh", collection: "Fresh Collection", vibe: "", lasting: "", lastingText: "", notes: { top: "", middle: "", Base: "" }, suitableFor: "Unisex", occasion: "", season: "", projection: "", sizes: [] })}
                      className="w-[110px] sm:w-[140px] h-[230px] sm:h-[270px] bg-stone-950/80 border border-amber-400/15 rounded-xl p-2.5 flex flex-col justify-between items-center shadow-lg relative transform hover:translate-y-[-12px] hover:border-teal-400/40 cursor-pointer transition-all duration-500 hover:z-20"
                      id="hero-bottle-left"
                    >
                      <div className="w-full flex-grow flex items-center justify-center overflow-hidden">
                        <PerfumeBottle perfumeId="ocean-fresh" name="Blue Ocean Fresh" collection="Fresh Collection" />
                      </div>
                      <div className="text-center w-full mt-1">
                        <span className="text-[10px] font-serif text-teal-300 uppercase tracking-widest font-semibold block">Ocean Fresh</span>
                        <span className="text-[7px] text-stone-500 font-mono tracking-wider block">VETIVER & BERGAMOT</span>
                      </div>
                    </div>

                    {/* Bottle 2: The Master Imperial Black & Gold Bottle (Center - Tallest) */}
                    <div 
                      onClick={() => handleViewProduct(catalog.find(p => p.id === "royal-oud") || { id: "royal-oud", name: "Royal Oud", collection: "Oud Collection", vibe: "", lasting: "", lastingText: "", notes: { top: "", middle: "", Base: "" }, suitableFor: "Unisex", occasion: "", season: "", projection: "", sizes: [] })}
                      className="w-[125px] sm:w-[155px] h-[270px] sm:h-[320px] bg-stone-950/90 border-2 border-amber-400/35 rounded-xl p-3 flex flex-col justify-between items-center shadow-2xl relative z-10 transform hover:translate-y-[-15px] cursor-pointer transition-all duration-500 hover:brightness-110"
                      id="hero-bottle-center"
                    >
                      <div className="w-full flex-grow flex items-center justify-center overflow-hidden">
                        <PerfumeBottle perfumeId="royal-oud" name="Royal Oud" collection="Oud Collection" />
                      </div>
                      <div className="text-center w-full mt-1">
                        <span className="text-[11px] font-serif text-amber-500 uppercase tracking-[0.15em] font-bold block">Royal Oud</span>
                        <span className="text-[8px] text-amber-400/70 font-mono tracking-widest block">CAMBODIAN OUD</span>
                      </div>
                    </div>

                    {/* Bottle 3: Midnight Musk (Right) */}
                    <div 
                      onClick={() => handleViewProduct(catalog.find(p => p.id === "midnight-musk") || { id: "midnight-musk", name: "Midnight Musk", collection: "Premium Collection", vibe: "", lasting: "", lastingText: "", notes: { top: "", middle: "", Base: "" }, suitableFor: "Unisex", occasion: "", season: "", projection: "", sizes: [] })}
                      className="w-[110px] sm:w-[140px] h-[230px] sm:h-[270px] bg-stone-950/80 border border-amber-400/15 rounded-xl p-2.5 flex flex-col justify-between items-center shadow-lg relative transform hover:translate-y-[-12px] hover:border-purple-400/40 cursor-pointer transition-all duration-500 hover:z-20"
                      id="hero-bottle-right"
                    >
                      <div className="w-full flex-grow flex items-center justify-center overflow-hidden">
                        <PerfumeBottle perfumeId="midnight-musk" name="Midnight Musk" collection="Premium Collection" />
                      </div>
                      <div className="text-center w-full mt-1">
                        <span className="text-[10px] font-serif text-purple-300 uppercase tracking-widest font-semibold block">Midnight Musk</span>
                        <span className="text-[7px] text-stone-500 font-mono tracking-wider block">BLACK MUSK & MYRRH</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </section>

            {/* FEATURED TRUST BADGES SECTION (Exactly from original footer elements) */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-2 md:grid-cols-6 gap-4" id="home-trust-badges">
              {[
                { icon: ShieldCheck, title: "100% Original", desc: "No Dilutions" },
                { icon: Clock, title: "Guaranteed Lasting", desc: "Up to 24 Hours" },
                { icon: Award, title: "Premium Quality", desc: "French & Arabic Oils" },
                { icon: Truck, title: "Fast Delivery", desc: "All over Bangladesh" },
                { icon: ShoppingBag, title: "Secure Checkout", desc: "COD Available" },
                { icon: Sparkles, title: "Trusted Brand", desc: "Invisible Luxury" },
              ].map((badge, idx) => (
                <div key={idx} className="bg-stone-900/20 border border-stone-900 rounded-xl p-4 text-center space-y-1.5 flex flex-col items-center hover:border-amber-400/20 transition-all">
                  <div className="h-10 w-10 rounded-full bg-amber-950/30 border border-amber-400/20 flex items-center justify-center text-[#B76E79]">
                    <badge.icon className="h-5 w-5" />
                  </div>
                  <h4 className="font-serif text-xs text-amber-400 font-medium">{badge.title}</h4>
                  <p className="text-[9px] text-stone-500 font-mono uppercase">{badge.desc}</p>
                </div>
              ))}
            </section>

            {/* QUICK EXPLORE STRIP */}
            <section className="max-w-7xl mx-auto px-4 md:px-8" id="home-explore-strip">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  onClick={() => setActiveTab("collections")}
                  className="group bg-stone-900/30 border border-stone-900 hover:border-amber-400/30 rounded-xl p-5 text-left transition-all"
                >
                  <span className="text-[10px] font-mono text-[#B76E79] uppercase tracking-widest">Signature Families</span>
                  <h4 className="font-serif text-lg text-amber-400 mt-2 group-hover:text-amber-100">The Collections</h4>
                  <p className="text-xs text-stone-600 mt-1 font-light">Oud, Arabic, Floral, Woody, Fresh &amp; Premium oil families.</p>
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-amber-400 flex items-center gap-1 mt-3">
                    <span>Explore</span>
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("offers")}
                  className="group bg-stone-900/30 border border-stone-900 hover:border-amber-400/30 rounded-xl p-5 text-left transition-all"
                >
                  <span className="text-[10px] font-mono text-[#B76E79] uppercase tracking-widest">Limited Access</span>
                  <h4 className="font-serif text-lg text-amber-400 mt-2 group-hover:text-amber-100">The Vault Offers</h4>
                  <p className="text-xs text-stone-600 mt-1 font-light">Amiri Oud vault selection, live countdown &amp; subscription perks.</p>
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-amber-400 flex items-center gap-1 mt-3">
                    <span>View</span>
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("reviews")}
                  className="group bg-stone-900/30 border border-stone-900 hover:border-amber-400/30 rounded-xl p-5 text-left transition-all"
                >
                  <span className="text-[10px] font-mono text-[#B76E79] uppercase tracking-widest">Client Voices</span>
                  <h4 className="font-serif text-lg text-amber-400 mt-2 group-hover:text-amber-100">Reviews</h4>
                  <p className="text-xs text-stone-600 mt-1 font-light">Endorsements from connoisseurs in Gulshan, Dhaka and Paris.</p>
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-amber-400 flex items-center gap-1 mt-3">
                    <span>Read</span>
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </button>
              </div>
            </section>

{/* BEST SELLING PRODUCTS (Direct Product cards) */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-8" id="best-sellers-section">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end border-b border-stone-900 pb-4 gap-4">
                <div className="space-y-1">
                  <h3 className="text-2xl font-serif text-amber-400 tracking-wider">The Best-Sellers</h3>
                  <p className="text-xs text-stone-600">Exquisite fragrances ordered most by international scent connoisseurs.</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedCollection("All");
                    setActiveTab("shop");
                  }}
                  className="text-amber-400 text-xs tracking-wider uppercase font-semibold flex items-center gap-1.5 hover:text-amber-500 transition-colors self-start"
                  id="view-all-bestsellers-btn"
                >
                  <span>View All Fragrances</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {catalog.slice(0, 4).map((perfume) => (
                  <ProductCard
                    key={perfume.id}
                    perfume={perfume}
                    currentUser={currentUser}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onToggleWishlist={handleToggleWishlist}
                    onViewDetails={handleViewProduct}
                  />
                ))}
              </div>
            </section>


            {/* RECENTLY VIEWED STRIP */}
            {recentlyViewed.length > 0 && (
              <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-5" id="recently-viewed-strip">
                <div className="border-b border-stone-900 pb-3">
                  <h3 className="text-lg font-serif text-amber-400 tracking-wide">Recently Viewed</h3>
                  <p className="text-[10px] text-stone-600 font-mono uppercase tracking-wider">Your fragrance journey</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {recentlyViewed.map((pid) => {
                    const perfume = catalog.find((p) => p.id === pid);
                    if (!perfume) return null;
                    return (
                      <div
                        key={pid}
                        onClick={() => handleViewProduct(perfume)}
                        className="bg-stone-900/20 border border-stone-800 hover:border-amber-400/30 rounded-xl p-3.5 cursor-pointer transition-all flex items-center gap-3 group"
                        id={`recently-viewed-${pid}`}
                      >
                        <div className="h-10 w-10 rounded-full bg-amber-950/40 border border-amber-400/20 flex items-center justify-center text-[#B76E79] text-xs font-bold font-mono flex-shrink-0">
                          {perfume.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] font-serif text-amber-400 font-medium block truncate group-hover:text-amber-300 transition-colors">{perfume.name}</span>
                          <span className="text-[9px] text-stone-600 font-mono uppercase">{perfume.collection}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            

          </div>
        )}

        {/* VIEW: COLLECTIONS */}
        {activeTab === "collections" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-10" id="collections-view-container">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide">The Signature Collections</h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Explore Zain's magnificent collections, categorized by luxury essential oil families. Select one to browse its masterpieces.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: "Oud Collection", tag: "Oud", desc: "Royal Cambodian and Dehn El Oud oils aged in high-profile dark barrels. Deeply majestic." },
                { name: "Arabic Collection", tag: "Arabic", desc: "Traditional heritage blends of warm Persian saffron, amber, Frankincense and honey." },
                { name: "Floral Collection", tag: "Floral", desc: "Luminous Turkish and Taif roses combined with seductive Italian white jasmine blossoms." },
                { name: "Woody Collection", tag: "Woody", desc: "Creamy Mysore sandalwood, Cedarwood, and dry papyrus formulations for clean boardrooms." },
                { name: "Fresh Collection", tag: "Fresh", desc: "Crisp Calabrian grapefruit, marine sea salts, ocean kelp and precious ambergris accords." },
                { name: "Premium Collection", tag: "Premium", desc: "Velvety aldehydes, black musk orchid, and Madagascar vanilla. Powdery elite statement." },
              ].map((col, idx) => {
                const count = catalog.filter((p) => p.collection.toLowerCase().includes(col.tag.toLowerCase())).length;
                const itemsCount = `${count} ${count === 1 ? "Masterpiece" : "Masterpieces"}`;
                return (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedCollection(col.tag);
                    setActiveTab("shop");
                  }}
                  className="bg-stone-900/30 border border-stone-900 rounded-xl p-6 flex flex-col justify-between h-56 cursor-pointer hover:border-amber-400/30 hover:bg-stone-900/50 transition-all group"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono text-[#B76E79] uppercase tracking-widest">{itemsCount}</span>
                      <Sparkles className="h-3.5 w-3.5 text-stone-700 group-hover:text-amber-400 transition-colors" />
                    </div>
                    <h4 className="font-serif text-lg text-amber-400 mt-3 group-hover:text-amber-100 transition-colors">{col.name}</h4>
                    <p className="text-xs text-stone-600 mt-2 leading-relaxed font-light line-clamp-2">{col.desc}</p>
                  </div>

                  <button className="text-[10px] uppercase tracking-widest font-semibold text-amber-400/90 group-hover:text-[#2A231B] flex items-center gap-1 transition-colors mt-4">
                    <span>Browse Collection</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW: LIMITED OFFERS */}
        {activeTab === "offers" && (
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-14 space-y-10" id="offers-view-container">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide">Private Vault Offers</h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Time-limited access to the Amiri Oud vault selection and exclusive subscription privileges.
              </p>
            </div>

            <div className="bg-gradient-to-r from-stone-950 via-amber-950/40 to-stone-950 border border-amber-400/30 rounded-2xl p-6 md:p-8 text-center space-y-6 relative overflow-hidden" id="limited-offer-section">
              <div className="absolute top-0 right-0 h-24 w-24 bg-amber-400/5 blur-xl rounded-full" />

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold block">
                  ⚡ Limited Private Boutique Access ⚡
                </span>
                <h3 className="font-serif text-2xl text-white">The Amiri Oud Vault Selection</h3>
                <p className="text-xs text-stone-400 max-w-md mx-auto">
                  Subscribe today or secure a 12ml Dehn El Oud Amiri at 20% off. Claim free express shipping Dhaka-wide.
                </p>
              </div>

              {/* Countdown clock visual */}
              <div className="flex justify-center items-center gap-3 md:gap-4 font-mono text-center">
                {[
                  { label: "Hours", val: timeLeft.hours },
                  { label: "Mins", val: timeLeft.minutes },
                  { label: "Secs", val: timeLeft.seconds },
                ].map((unit, uIdx) => (
                  <div key={uIdx} className="bg-stone-900 border border-stone-800 px-4 py-2.5 rounded-lg w-20 shadow-md">
                    <span className="text-2xl font-bold text-amber-500 block leading-none">{unit.val.toString().padStart(2, "0")}</span>
                    <span className="text-[8px] text-stone-500 uppercase tracking-widest block mt-1">{unit.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setSelectedCollection("Arabic");
                    setActiveTab("shop");
                  }}
                  className="px-8 py-2.5 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] text-xs font-bold uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all"
                  id="limited-offer-btn"
                >
                  Secure Vault Selection
                </button>
              </div>
            </div>

            {/* Subscription perks row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: "🛡️", title: "10% Subscription Savings", desc: "Recurring delivery of your signature attar, automatically discounted at checkout." },
                { icon: "🚚", title: "Free Dhaka Express", desc: "Complimentary next-day courier inside Dhaka City on vault offers." },
                { icon: "👑", title: "Early Vault Access", desc: "First dibs on aged reserve barrels and limited editions before public release." },
              ].map((perk, idx) => (
                <div key={idx} className="bg-stone-900/20 border border-stone-900 rounded-xl p-5 text-center space-y-2">
                  <span className="text-2xl block">{perk.icon}</span>
                  <h4 className="font-serif text-sm text-amber-400">{perk.title}</h4>
                  <p className="text-[11px] text-stone-600 leading-relaxed font-light">{perk.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: REVIEWS */}
        {activeTab === "reviews" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-10" id="reviews-view-container">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide">Connoisseur Endorsements</h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Unfiltered reviews left by our private circle of patrons. Share your own impression on any fragrance in the catalog.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="testimonials-section">
              {[
                { name: "S. Mahmud, Gulshan", quote: "The sheer depth of Zain's Royal Oud is spectacular. It dried down into a gorgeous sweet leather that remained prominent on my cuffs for 3 days. Comparable to Creed, but with authentic Arabian raw quality." },
                { name: "Dr. Farah Ahmed, Dhaka", quote: "Imperial Rose is my signature summer attar. Elegant pink peppers paired with Damascus roses. Pure oil attars are so delicate and last all day without being harsh. Five stars." },
                { name: "A. Rahman, Paris", quote: "I ordered Midnight Musk to France. The DHL packaging was pristine and luxurious. Scent is incredibly soft, powdery, and majestic. It builds immediate trust." },
              ].map((t, idx) => (
                <div key={idx} className="bg-stone-900/10 border border-stone-900 rounded-xl p-6 space-y-3 relative">
                  <span className="text-6xl font-serif text-amber-500/10 absolute top-2 left-2 select-none">&ldquo;</span>
                  <p className="text-xs text-stone-600 leading-relaxed italic relative z-10">&ldquo;{t.quote}&rdquo;</p>
                  <div className="h-[0.5px] w-full bg-stone-900/80 my-3" />
                  <span className="text-[10px] font-mono text-amber-400/80 uppercase tracking-widest block">{t.name}</span>
                </div>
              ))}
            </div>

            <div className="text-center pt-4">
              <button
                onClick={() => setActiveTab("shop")}
                className="px-8 py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all"
                id="reviews-cta-btn"
              >
                Explore Fragrances &amp; Leave a Review
              </button>
            </div>
          </div>
        )}

{/* VIEW: SHOP CATALOG VIEW */}
        {activeTab === "shop" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-10" id="shop-view-container">
            
            <div className="space-y-4">
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide text-center">The Private Perfume Catalog</h2>
              <p className="text-xs text-stone-600 text-center max-w-md mx-auto">
                Tailor your search by fragrance collection, gender orientation, and guaranteed longevity strength.
              </p>
            </div>

            {/* Advanced Filters & Search Layout */}
            <div className="bg-stone-900/30 border border-stone-900 rounded-xl p-5 md:p-6 space-y-5" id="catalog-filters-panel">
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                
                {/* Search Bar */}
                <div className="md:col-span-4 space-y-1">
                  <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Search Aroma or Note</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-500">
                      <Search className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g., Saffron, Oud, Rose..."
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg py-2 pl-9 pr-4 text-xs text-stone-300 focus:border-amber-400 focus:outline-none"
                      id="search-catalog-input"
                    />
                  </div>
                </div>

                {/* Collection Filter */}
                <div className="md:col-span-3 space-y-1">
                  <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Collection</label>
                  <select
                    value={selectedCollection}
                    onChange={(e) => setSelectedCollection(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg py-2 px-3 text-xs text-stone-300 focus:border-amber-400 focus:outline-none h-9"
                    id="collection-select"
                  >
                    <option value="All">All Collections</option>
                    <option value="Oud">Oud Collection</option>
                    <option value="Arabic">Arabic Collection</option>
                    <option value="Floral">Floral Collection</option>
                    <option value="Woody">Woody Collection</option>
                    <option value="Fresh">Fresh Collection</option>
                    <option value="Premium">Premium Collection</option>
                  </select>
                </div>

                {/* Gender Filter */}
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Gender Vibe</label>
                  <select
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg py-2 px-3 text-xs text-stone-300 focus:border-amber-400 focus:outline-none h-9"
                    id="gender-select"
                  >
                    <option value="All">All Vibes</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>

                {/* Lasting filter */}
                <div className="md:col-span-3 space-y-1">
                  <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Guaranteed Lasting</label>
                  <select
                    value={selectedLasting}
                    onChange={(e) => setSelectedLasting(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg py-2 px-3 text-xs text-stone-300 focus:border-amber-400 focus:outline-none h-9"
                    id="lasting-select"
                  >
                    <option value="All">All Strengths</option>
                    <option value="12-24h">⭐⭐⭐⭐ 12-24 Hours</option>
                    <option value="10-12h">⭐⭐⭐ 10-12 Hours</option>
                    <option value="6-8h">⭐⭐ 6-8 Hours</option>
                  </select>
                </div>

              </div>

              {/* Advanced Tags / Quick Filters row */}
              <div className="flex flex-wrap gap-2 items-center text-xs">
                <span className="text-[10px] font-mono text-stone-600 uppercase">Quick Selections:</span>
                {["All", "Oud", "Floral", "Arabic", "Fresh"].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedCollection(tag)}
                    className={`px-3 py-1 rounded-full border text-[11px] font-mono transition-all ${
                      selectedCollection === tag
                        ? "bg-amber-950/40 text-amber-400 border-amber-400/50"
                        : "bg-stone-950/20 border-stone-800 text-stone-600 hover:text-[#2A231B] hover:border-amber-400/40"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

            </div>

            {/* Catalogue Grid */}
            {catalogLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-stone-200/40 border border-stone-900/20 rounded-xl p-5 space-y-3 animate-pulse">
                    <div className="h-32 bg-stone-300/40 rounded-lg" />
                    <div className="h-3 bg-stone-300/40 rounded w-1/3" />
                    <div className="h-5 bg-stone-300/40 rounded w-2/3" />
                    <div className="h-3 bg-stone-300/40 rounded w-full" />
                    <div className="flex gap-2 pt-2">
                      <div className="h-8 bg-stone-300/40 rounded flex-1" />
                      <div className="h-8 bg-stone-300/40 rounded w-16" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-stone-800 rounded-2xl space-y-2">
                <ShieldAlert className="h-8 w-8 text-stone-600 mx-auto" />
                <h4 className="font-serif text-base text-stone-700">No matching fragrances found.</h4>
                <p className="text-xs text-stone-600">Try modifying your search or reset the filters above.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="shop-product-grid">
                {filteredProducts.map((perfume) => (
                  <ProductCard
                    key={perfume.id}
                    perfume={perfume}
                    currentUser={currentUser}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onToggleWishlist={handleToggleWishlist}
                    onViewDetails={handleViewProduct}
                  />
                ))}
              </div>
            )}

            {/* RECENTLY VIEWED PRODUCTS BLOCK */}
            {recentlyViewed.length > 0 && (
              <div className="space-y-4 pt-10 border-t border-stone-900" id="recently-viewed-container">
                <h3 className="font-serif text-lg text-amber-400 tracking-wide">Recently Viewed Fragrances</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {recentlyViewed
                    .map((id) => catalog.find((p) => p.id === id))
                    .filter((p): p is Perfume => !!p)
                    .map((perfume) => (
                      <div
                        key={perfume.id}
                        onClick={() => handleViewProduct(perfume)}
                        className="bg-stone-950 border border-stone-900 rounded-xl p-4 flex flex-col justify-between cursor-pointer hover:border-amber-400/20 transition-all text-xs"
                      >
                        <div>
                          <span className="text-[9px] text-stone-500 font-mono uppercase">{perfume.collection}</span>
                          <h4 className="font-serif text-sm text-amber-100 font-medium mt-1">{perfume.name}</h4>
                        </div>
                        <div className="flex justify-between items-center mt-4 border-t border-stone-900 pt-2 text-[10px]">
                          <span className="text-amber-400 font-bold">৳{perfume.sizes[0].price}+</span>
                          <span className="text-stone-500">View Detail →</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* VIEW: ABOUT US */}
        {activeTab === "about" && (
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-16 space-y-12" id="about-view-container">
            
            <div className="text-center space-y-2">
              <Logo size="lg" />
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide mt-4">The Art of Invisible Luxury</h2>
              <p className="text-xs text-stone-600 max-w-lg mx-auto">
                Established as a sanctuary for olfactory mastery, Zain Perfume crafts bespoke, long-lasting attar formulations representing pure regal heritage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-6">
              <div className="space-y-4 text-xs text-stone-600 leading-relaxed font-light">
                <h3 className="font-serif text-lg text-amber-400 font-medium">Our Story</h3>
                <p>
                  At Zain Perfume, we believe that fragrance is not a mere cosmetic addition—it is an invisible outfit, the ultimate signature of one's personal aura and command. We set out to rescue traditional distillation methods, utilizing purely sourced Cambodian Oud, Taif rose absolute, and Persian saffron oils.
                </p>
                <p>
                  Every bottle is a hand-poured masterpiece. We maintain direct, ethical sourcing partnerships with family-owned distilleries in Cambodia, France, and Spain, ensuring our absolute focus on pure, long-lasting essential oils without diluting additives.
                </p>
              </div>

              <div className="bg-gradient-to-br from-stone-900 to-amber-950/20 border border-amber-400/20 rounded-2xl p-6 space-y-4">
                <h4 className="font-serif text-sm text-amber-400 uppercase tracking-widest font-bold text-center">Our Pillars of Trust</h4>
                <div className="space-y-3.5">
                  {[
                    { label: "100% Originality", desc: "No water or chemical synthetic dilutions. We use pure oil attars and highly-concentrated sprays." },
                    { label: "Longevity Assured", desc: "Our formulations are structured on robust base notes like Mysore sandalwood and leather, ensuring 12-24 hours guaranteed." },
                    { label: "Hand-crafted in Dhaka", desc: "Our signature boutique at Aftabnagar, Dhaka hand-pours, corks, and packs each private reserve." }
                  ].map((p, idx) => (
                    <div key={idx} className="space-y-1">
                      <span className="text-xs font-serif text-amber-400 font-semibold block">{p.label}</span>
                      <p className="text-[11px] text-stone-600 leading-normal">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Mission & Vision Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-stone-900 text-xs text-stone-600 leading-relaxed">
              <div className="space-y-2">
                <h4 className="font-serif text-sm text-amber-400 font-semibold uppercase">Our Mission</h4>
                <p className="font-light">
                  To serve the international elite with hand-aged, deeply majestic fragrances that evoke emotion, build deep visual memories, and establish lasting confidence through the invisible elegance of pure scent.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-serif text-sm text-amber-400 font-semibold uppercase">Our Vision</h4>
                <p className="font-light">
                  To become Bangladesh's absolute symbol of high-end luxury e-commerce, matching the meticulous aesthetic and secure processing structures of iconic global houses like Arabian Oud, Creed, and Tom Ford.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* VIEW: CONTACT PAGE */}
        {activeTab === "contact" && (
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-16 space-y-12" id="contact-view-container">
            
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide">The Contact Guild</h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Reach out to our senior concierge for bespoke catalog orders, corporate gifting, or private viewing appointments.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Direct contact info */}
              <div className="lg:col-span-5 bg-stone-900/30 border border-stone-900 rounded-xl p-6 space-y-6">
                <h4 className="font-serif text-base text-amber-400">The Aftabnagar Boutique</h4>
                
                <div className="space-y-4 text-xs text-stone-600">
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-stone-600">Boutique Address</span>
                      <p className="text-stone-600 leading-relaxed mt-1">
                        Zain Perfume Boutique, House-9, Road-2, Sector-2, Block-D. Aftabnagar, Dhaka
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Clock className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-stone-600">Boutique Hours</span>
                      <p className="text-stone-600 mt-0.5">Saturday &ndash; Friday: 10:00 AM &ndash; 10:00 PM</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Phone className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-stone-600">WhatsApp Concierge</span>
                      <p className="text-stone-600 mt-0.5">+8801329563245</p>
                      <button
                        onClick={handleWhatsAppChat}
                        className="text-amber-400 text-[11px] underline block mt-1 hover:text-amber-500 font-mono"
                        id="contact-whatsapp-btn"
                      >
                        Launch Direct Chat →
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Facebook className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-stone-600">Official Socials</span>
                      <p className="text-stone-600 mt-0.5">Zain Perfume Bangladesh</p>
                      <button
                        onClick={handleFacebookPage}
                        className="text-amber-400 text-[11px] underline block mt-1 hover:text-amber-500 font-mono"
                        id="contact-facebook-btn"
                      >
                        Visit Official Page →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Google Maps Placeholder */}
                <div className="border border-stone-800 rounded-lg overflow-hidden h-40 bg-stone-950 flex flex-col items-center justify-center text-center p-4">
                  <MapPin className="h-6 w-6 text-stone-400 animate-bounce mb-1" />
                  <span className="text-[10px] uppercase font-mono tracking-wider text-stone-500">Interactive Map Guild</span>
                  <p className="text-[11px] text-stone-600 mt-1">Aftabnagar Location Hub Placeholder for Future Deployment</p>
                </div>

              </div>

              {/* Right Column: Custom Message Form */}
              <div className="lg:col-span-7 bg-stone-900/10 border border-stone-900 rounded-xl p-6 space-y-4">
                <h4 className="font-serif text-base text-amber-400">Send an Inquiry</h4>

                {contactSuccess ? (
                  <div className="p-6 bg-emerald-950/40 border border-emerald-500/30 rounded-lg text-emerald-200 text-center space-y-2" id="contact-success-msg">
                    <Check className="h-8 w-8 text-emerald-400 mx-auto" />
                    <h5 className="font-serif text-sm font-semibold">Inquiry Successfully Vaulted</h5>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      Thank you. Your noble inquiry has been logged. Our concierge will reach back via email or WhatsApp within 2 hours.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (contactForm.name && contactForm.email) {
                        setContactSuccess(true);
                      }
                    }}
                    className="space-y-4"
                    id="contact-form"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Your Name</label>
                        <input
                          type="text"
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="e.g., Arif Rahman"
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-xs text-stone-300 focus:border-amber-400 focus:outline-none"
                          required
                          id="contact-name-input"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Your Email</label>
                        <input
                          type="email"
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="e.g., arif@gmail.com"
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-xs text-stone-300 focus:border-amber-400 focus:outline-none"
                          required
                          id="contact-email-input"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider">Your Message</label>
                      <textarea
                        value={contactForm.msg}
                        onChange={(e) => setContactForm({ ...contactForm, msg: e.target.value })}
                        placeholder="Detail your bespoke ordering preferences or private viewing request..."
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-xs text-stone-300 h-28 focus:border-amber-400 focus:outline-none resize-none leading-relaxed"
                        required
                        id="contact-msg-input"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all"
                      id="contact-submit-btn"
                    >
                      Dispatch Inquiry
                    </button>
                  </form>
                )}
              </div>

            </div>

            {/* MANUAL ORDER TRACKER INTEGRATION */}
            <div className="bg-stone-900/30 border border-stone-900 rounded-xl p-6 space-y-4 max-w-2xl mx-auto">
              <div className="text-center space-y-1">
                <h4 className="font-serif text-base text-amber-400">Boutique Order Tracker Hub</h4>
                <p className="text-xs text-stone-600">Input your Order ID (e.g. ZP-84920) or Tracking reference number.</p>
              </div>

              <form onSubmit={handleTrackQuery} className="flex gap-2" id="order-tracker-form">
                <input
                  type="text"
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder="Enter ZP-XXXXX or TRK-ZAIN-XXXXXXXX"
                  className="flex-1 bg-stone-950 border border-stone-800 rounded-full px-4 py-2.5 text-xs text-stone-300 focus:border-amber-400 focus:outline-none font-mono"
                  id="tracker-query-input"
                />
                <button
                  type="submit"
                  className="bg-stone-900 hover:bg-stone-800 border border-amber-400/30 text-amber-400 text-xs font-semibold px-6 rounded-full uppercase tracking-wider font-mono"
                  id="tracker-submit-btn"
                >
                  Locate
                </button>
              </form>

              {trackingError && (
                <p className="text-xs text-red-400 text-center font-medium" id="tracking-err-msg">{trackingError}</p>
              )}

              {trackedOrder && (
                <div className="bg-stone-950 p-4 rounded-lg border border-stone-800 space-y-3" id="tracked-order-result">
                  <div className="flex justify-between items-center text-xs border-b border-stone-900 pb-2">
                    <span className="font-bold text-amber-400">Order Ref: {trackedOrder.id}</span>
                    <span className="text-stone-500 font-mono">{new Date(trackedOrder.date).toLocaleDateString()}</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="text-stone-300">
                      Client: <span className="font-bold">{trackedOrder.fullName}</span>
                    </p>
                    <p className="text-stone-400">
                      Destination: <span className="italic">{trackedOrder.address}</span>
                    </p>
                    <p className="text-amber-400 font-bold">
                      Status: <span className="uppercase text-white px-2 py-0.5 bg-amber-950 rounded border border-amber-400/20">{trackedOrder.status}</span>
                    </p>
                    <p className="text-stone-500 font-mono">
                      Waybill Number: {trackedOrder.trackingNumber}
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* VIEW: WISHLIST VAULT */}
        {activeTab === "wishlist" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-10" id="wishlist-view-container">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-serif text-amber-400 tracking-wide">The Wishlist Vault</h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Fragrances you have marked as favourites, held in your private vault for quick access.
              </p>
            </div>

            {!currentUser ? (
              <div className="text-center py-16 border border-dashed border-stone-800 rounded-2xl space-y-4">
                <Heart className="h-10 w-10 text-stone-600 mx-auto" />
                <h4 className="font-serif text-base text-stone-700">Sign in to view your wishlist vault</h4>
                <p className="text-xs text-stone-600">Registered clients can save favourite fragrances across devices.</p>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="inline-block px-8 py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all"
                  id="wishlist-login-btn"
                >
                  Access Boutique Account
                </button>
              </div>
            ) : wishlistProducts.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-stone-800 rounded-2xl space-y-4">
                <Gift className="h-10 w-10 text-stone-600 mx-auto" />
                <h4 className="font-serif text-base text-stone-700">Your wishlist vault is empty</h4>
                <p className="text-xs text-stone-600">Tap the heart icon on any fragrance to save it here.</p>
                <button
                  onClick={() => setActiveTab("shop")}
                  className="inline-block px-8 py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all"
                  id="wishlist-shop-btn"
                >
                  Explore the Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="wishlist-product-grid">
                {wishlistProducts.map((perfume) => (
                  <ProductCard
                    key={perfume.id}
                    perfume={perfume}
                    currentUser={currentUser}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onToggleWishlist={handleToggleWishlist}
                    onViewDetails={handleViewProduct}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW: CLIENT PROFILE/ACCOUNT HUB */}
        {activeTab === "profile" && (
          <div className="max-w-4xl mx-auto px-4 md:px-8 py-12" id="client-profile-view">
            <AccountPanel
              currentUser={currentUser}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onUpdateUser={setCurrentUser}
              onLogout={handleLogout}
              orders={orders}
            />
          </div>
        )}

      </main>

      {/* DETAILED PERFUME MODAL/OVERLAY VIEW */}
      <AnimatePresence>
        {selectedPerfume && (
          <div className="fixed inset-0 z-40 bg-[#1D1613]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" id="product-details-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-stone-950 border border-amber-400/30 rounded-2xl w-full max-w-4xl p-6 md:p-8 relative shadow-[0_0_50px_rgba(0,0,0,0.9)] max-h-[90vh] overflow-y-auto"
            >
              {/* Close trigger */}
              <button
                onClick={() => setSelectedPerfume(null)}
                className="absolute top-4 right-4 text-stone-500 hover:text-amber-400 transition-colors"
                aria-label="Close details"
                id="close-modal-btn"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                
                {/* Left side: Images & Sizes table */}
                <div className="md:col-span-5 space-y-6">
                  <div className="bg-stone-900/40 p-6 rounded-xl border border-stone-900/80 flex flex-col items-center justify-center relative overflow-hidden min-h-[250px]">
                    <div
                      className="absolute inset-0 blur-2xl"
                      style={{ background: "radial-gradient(circle at center, rgba(183, 110, 121, 0.08) 0%, transparent 70%)" }}
                    />
                    {/* Bottle render visual */}
                    <div className="relative w-full flex items-center justify-center py-2">
                      <PerfumeBottle perfumeId={selectedPerfume.id} name={selectedPerfume.name} collection={selectedPerfume.collection} />
                    </div>
                  </div>

                  {/* Guaranteed Lasting Info Indicator Box */}
                  <div className="bg-stone-900/30 border border-stone-900 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono text-stone-500 uppercase tracking-wider block">Longevity Index</span>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-serif text-amber-400">Guaranteed lasting:</span>
                      <span className="text-xs text-amber-400 font-bold">{selectedPerfume.lasting}</span>
                    </div>
                    <p className="text-[10px] text-stone-500 leading-normal italic">
                      Our oil attars are hand-distilled to provide a dense, slow evaporation rate that anchors molecular chains up to 24 hours.
                    </p>
                  </div>
                </div>

                {/* Right side: Detailed Specs */}
                <div className="md:col-span-7 space-y-6">
                  
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono text-[#B76E79] tracking-widest">{selectedPerfume.collection}</span>
                    <h3 className="font-serif text-2xl text-amber-400 tracking-wide font-semibold">{selectedPerfume.name}</h3>
                    <p className="text-xs text-stone-400 italic">" {selectedPerfume.vibe} "</p>
                  </div>

                  {/* Share buttons */}
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-stone-500 uppercase tracking-wider mr-1">Share:</span>
                    {[
                      { icon: Facebook, label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://zain-perfume-boutique.web.app`)}` },
                      { icon: Send, label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${selectedPerfume.name} — ${selectedPerfume.vibe} | Zain Perfume https://zain-perfume-boutique.web.app`)}` },
                      { icon: MessageSquare, label: "Twitter/X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${selectedPerfume.name}: ${selectedPerfume.vibe} — Zain Perfume Boutique`)}&url=${encodeURIComponent(`https://zain-perfume-boutique.web.app`)}` },
                      { icon: Link, label: "Copy Link", href: "#", onClick: (e: React.MouseEvent) => { e.preventDefault(); navigator.clipboard?.writeText("https://zain-perfume-boutique.web.app").then(() => triggerToast({ name: "Boutique link", message: "Boutique link copied to clipboard." })).catch(() => alert("Boutique link: https://zain-perfume-boutique.web.app")); } },
                    ].map((btn) => (
                      <a
                        key={btn.label}
                        href={btn.href}
                        target={btn.href === "#" ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        onClick={btn.onClick}
                        className="p-1.5 rounded-lg bg-stone-900/60 border border-stone-800 hover:border-amber-400/40 text-stone-400 hover:text-amber-400 transition-all"
                        title={`Share on ${btn.label}`}
                        aria-label={`Share on ${btn.label}`}
                      >
                        <btn.icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>

                  {/* Complete list of bottle sizes comparing together on ONE page */}
                  <div className="space-y-3" id="comparative-sizes-table">
                    <div className="flex justify-between items-center border-b border-stone-900 pb-2">
                      <span className="text-[11px] font-mono text-stone-500 uppercase tracking-wider">Compare Bottle Sizes:</span>
                      <span className="text-[10px] text-amber-400 italic font-mono">*All sizes available in attar oil</span>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {selectedPerfume.sizes.map((sizeOption, sIdx) => (
                        <div
                          key={sIdx}
                          className="bg-stone-950 border border-stone-900/80 p-3 rounded-lg flex items-center justify-between text-xs hover:border-amber-400/20 transition-all"
                          id={`compare-row-${selectedPerfume.id}-${sizeOption.size}`}
                        >
                          <div className="space-y-0.5">
                            <span className="font-serif text-amber-500 font-medium block">{sizeOption.size} - {sizeOption.type}</span>
                            <span className="text-[10px] text-stone-500 font-mono">Projection: {selectedPerfume.projection}</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="font-serif text-base text-amber-400 font-bold">৳{sizeOption.price}</span>
                            <button
                              onClick={() => {
                                handleAddToCart(selectedPerfume, sizeOption.size);
                              }}
                              className="px-3.5 py-1.5 bg-stone-900 hover:bg-amber-950/40 text-amber-500 border border-amber-400/30 rounded text-[10px] font-semibold uppercase tracking-wider transition-colors"
                              id={`modal-add-${selectedPerfume.id}-${sizeOption.size}`}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Fragrance Notes Row */}
                  <div className="bg-stone-900/20 border border-stone-900 rounded-xl p-4 space-y-2.5">
                    <span className="text-[10px] font-mono text-stone-500 uppercase tracking-wider block">Olfactory Pyramid Notes</span>
                    
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="bg-stone-950 p-2.5 rounded border border-stone-900">
                        <span className="text-[9px] font-mono text-amber-400 block uppercase">Top Note</span>
                        <span className="text-stone-300 mt-1 block leading-tight">{selectedPerfume.notes.top}</span>
                      </div>
                      <div className="bg-stone-950 p-2.5 rounded border border-stone-900">
                        <span className="text-[9px] font-mono text-amber-400 block uppercase">Middle Note</span>
                        <span className="text-stone-300 mt-1 block leading-tight">{selectedPerfume.notes.middle}</span>
                      </div>
                      <div className="bg-stone-950 p-2.5 rounded border border-stone-900">
                        <span className="text-[9px] font-mono text-amber-400 block uppercase">Base Note</span>
                        <span className="text-stone-300 mt-1 block leading-tight">{selectedPerfume.notes.Base}</span>
                      </div>
                    </div>
                  </div>

                  {/* Sillage & Occasion specs */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-[11px] font-mono">
                    <div className="bg-stone-900/10 p-2 rounded border border-stone-900 text-stone-400">
                      <span className="text-[9px] text-stone-600 uppercase block">Projection</span>
                      <span className="text-stone-300 font-serif">{selectedPerfume.projection}</span>
                    </div>
                    <div className="bg-stone-900/10 p-2 rounded border border-stone-900 text-stone-400">
                      <span className="text-[9px] text-stone-600 uppercase block">Best Season</span>
                      <span className="text-stone-300 font-serif">{selectedPerfume.season}</span>
                    </div>
                    <div className="bg-stone-900/10 p-2 rounded border border-stone-900 text-stone-400 col-span-2 md:col-span-1">
                      <span className="text-[9px] text-stone-600 uppercase block">Perfect Occasion</span>
                      <span className="text-stone-300 font-serif line-clamp-1">{selectedPerfume.occasion}</span>
                    </div>
                  </div>

                  {/* FREQUENTLY BOUGHT TOGETHER SECTION */}
                  <div className="bg-amber-950/10 border border-amber-400/10 rounded-xl p-4 space-y-2" id="freq-bought-together">
                    <span className="text-[9px] font-mono text-amber-400/80 uppercase tracking-wider block">Frequently Bought Together</span>
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-serif text-stone-300 font-medium">Bespoke Glass Applicator Attar Wand</span>
                        <span className="text-[10px] text-stone-500 font-mono">+৳8.00</span>
                      </div>
                      <button
                        onClick={() => {
                          setCart((prev) => {
                            const existingIdx = prev.findIndex((item) => item.id === "glass-applicator");
                            if (existingIdx > -1) {
                              const updated = [...prev];
                              updated[existingIdx] = { ...updated[existingIdx], quantity: updated[existingIdx].quantity + 1 };
                              return updated;
                            }
                            return [
                              ...prev,
                              { id: "glass-applicator", name: "Glass Wand Applicator", collection: "Accessories", selectedSize: "Standard", price: 8, quantity: 1, isSubscription: false, subscriptionInterval: 1, imageType: "acc" },
                            ];
                          });
                          triggerToast({ name: "Glass Wand Applicator" });
                        }}
                        className="text-[10px] text-[#B76E79] hover:underline uppercase font-bold"
                      >
                        Add Pack
                      </button>
                    </div>
                  </div>

                </div>

              </div>

              {/* YOU MAY ALSO LIKE */}
              {getRelatedProducts(selectedPerfume).length > 0 && (
                <div className="mt-8">
                  <div className="border-b border-stone-900 pb-2 mb-4">
                    <h5 className="font-serif text-sm text-amber-400 uppercase tracking-widest">You May Also Like</h5>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {getRelatedProducts(selectedPerfume).map((rp) => (
                      <div
                        key={rp.id}
                        onClick={() => handleViewProduct(rp)}
                        className="bg-stone-950 border border-stone-900 hover:border-amber-400/30 rounded-lg p-3 cursor-pointer transition-all text-center"
                      >
                        <span className="text-[10px] font-mono text-amber-400/70 uppercase block">{rp.collection}</span>
                        <span className="font-serif text-xs text-amber-400 block mt-1">{rp.name}</span>
                        <span className="text-[11px] text-stone-400 font-mono mt-1 block">from ৳{rp.sizes[0].price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* REVIEWS SECTION INSIDE MODAL DETAILS */}
              <div className="mt-10 border-t border-stone-900 pt-8" id="modal-reviews-block">
                <ReviewsSection
                  productId={selectedPerfume.id}
                  reviews={reviews}
                  currentUser={currentUser}
                  onAddReview={handleAddReview}
                />
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOATING CART DRAWER/PANEL */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 z-50 bg-[#1D1613]/75 backdrop-blur-sm flex justify-end" id="shopping-cart-drawer">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="bg-stone-950 border-l border-amber-400/20 w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative"
            >
              
              {/* Header */}
              <div className="p-6 border-b border-stone-900 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-5 w-5 text-amber-400" />
                  <h4 className="font-serif text-lg text-amber-400 tracking-wide font-medium">Client Order Ledger</h4>
                </div>
                <button
                  onClick={() => {
                    setShowCart(false);
                    setCheckoutStep("cart");
                  }}
                  className="text-stone-500 hover:text-amber-400 transition-colors"
                  aria-label="Close cart ledger"
                  id="close-cart-drawer-btn"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Steps Tab Indicators */}
              <div className="bg-stone-900/30 px-6 py-2 border-b border-stone-900/60 grid grid-cols-3 text-[10px] font-mono uppercase tracking-widest text-center text-stone-500">
                <span className={checkoutStep === "cart" ? "text-amber-400 font-bold" : ""}>01. Cart</span>
                <span className={checkoutStep === "shipping" ? "text-amber-400 font-bold" : ""}>02. Shipping</span>
                <span className={checkoutStep === "payment" ? "text-amber-400 font-bold" : ""}>03. Confirm</span>
              </div>

              {/* Items / Forms Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {checkoutStep === "cart" && (
                  /* STEP 1: CART ITEMS LIST */
                  <div className="space-y-4" id="checkout-step-cart">
                    {cart.length === 0 ? (
                      <div className="text-center py-20 space-y-3">
                        <ShoppingBag className="h-10 w-10 text-stone-800 mx-auto" />
                        <p className="text-xs text-stone-500">Your boutique order ledger is currently empty.</p>
                        <button
                          onClick={() => {
                            setShowCart(false);
                            setActiveTab("shop");
                          }}
                          className="text-amber-400 text-xs uppercase font-bold tracking-wider underline hover:text-amber-500"
                        >
                          Explore Fragrances
                        </button>
                      </div>
                    ) : (
                      cart.map((item, idx) => {
                        const hasSubDiscount = item.isSubscription;
                        const finalPrice = hasSubDiscount ? item.price * 0.9 : item.price;
                        return (
                          <div
                            key={idx}
                            className="bg-stone-900/30 border border-stone-900 rounded-xl p-4 space-y-3"
                            id={`cart-item-${item.id}-${item.selectedSize}`}
                          >
                            <div className="flex justify-between items-start text-xs">
                              <div>
                                <span className="text-[9px] text-stone-500 font-mono uppercase">{item.collection}</span>
                                <h5 className="font-serif text-amber-400 font-medium">{item.name}</h5>
                                <span className="text-[10px] text-stone-400 font-mono">Fluid: {item.selectedSize}</span>
                              </div>
                              <button
                                onClick={() => handleUpdateCartQuantity(item.id, item.selectedSize, item.isSubscription, -item.quantity)}
                                className="text-stone-600 hover:text-red-400 transition-colors"
                              >
                                Remove
                              </button>
                            </div>

                            {/* RECURRING SUBSCRIPTION SELECTION */}
                            <div className="bg-stone-950 p-2 rounded border border-stone-900/60 flex flex-col gap-1 text-[11px]">
                              <div className="flex justify-between items-center">
                                <span className="text-stone-400">Recurring Subscription Delivery:</span>
                                <button
                                  onClick={() => {
                                    // Toggle subscription on cart item
                                    const updated = [...cart];
                                    updated[idx].isSubscription = !updated[idx].isSubscription;
                                    setCart(updated);
                                  }}
                                  className={`text-[9px] uppercase font-bold tracking-wider font-mono px-2 py-0.5 rounded border ${
                                    item.isSubscription 
                                      ? "bg-amber-950 text-amber-500 border-amber-400/40" 
                                      : "bg-stone-900 text-stone-500 border-stone-800"
                                  }`}
                                  id={`sub-toggle-${item.id}`}
                                >
                                  {item.isSubscription ? "✓ Enabled" : "Enable (-10%)"}
                                </button>
                              </div>
                              {item.isSubscription && (
                                <div className="flex items-center justify-between text-[10px] text-stone-500 mt-1">
                                  <span>Interval Frequency:</span>
                                  <select
                                    value={item.subscriptionInterval}
                                    onChange={(e) => {
                                      const updated = [...cart];
                                      updated[idx].subscriptionInterval = Number(e.target.value);
                                      setCart(updated);
                                    }}
                                    className="bg-stone-900 border border-stone-800 rounded px-1.5 py-0.5 text-stone-300"
                                  >
                                    <option value={1}>Every Month</option>
                                    <option value={2}>Every 2 Months</option>
                                    <option value={3}>Every 3 Months</option>
                                  </select>
                                </div>
                              )}
                            </div>

                            <div className="flex justify-between items-center text-xs">
                              {/* Quantity Selector */}
                              <div className="flex items-center space-x-2 border border-stone-800 rounded-full bg-stone-950 px-2.5 py-1">
                                <button onClick={() => handleUpdateCartQuantity(item.id, item.selectedSize, item.isSubscription, -1)}>
                                  <Minus className="h-3 w-3 text-stone-500 hover:text-white" />
                                </button>
                                <span className="font-mono text-xs w-4 text-center text-stone-300">{item.quantity}</span>
                                <button onClick={() => handleUpdateCartQuantity(item.id, item.selectedSize, item.isSubscription, 1)}>
                                  <Plus className="h-3 w-3 text-stone-500 hover:text-white" />
                                </button>
                              </div>

                              {/* Price */}
                              <div className="text-right">
                                <span className="text-[9px] text-stone-500 block font-mono">Ledger Subtotal</span>
                                <span className="font-serif text-sm text-amber-400 font-bold">৳{(finalPrice * item.quantity).toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                )}

                {checkoutStep === "shipping" && (
                  /* STEP 2: SHIPPING AND REGION CALCULATOR */
                  <div className="space-y-4 text-xs" id="checkout-step-shipping">
                    <h5 className="font-serif text-sm text-amber-400">Delivery Information</h5>
                    
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider block">Full Name</label>
                        <input
                          type="text"
                          id="checkout-name"
                          defaultValue={currentUser?.fullName || ""}
                          placeholder="Arif Rahman"
                          className="w-full bg-stone-900 border border-stone-800 rounded-lg p-2.5 text-stone-300"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider block">WhatsApp / Phone number</label>
                        <input
                          type="tel"
                          id="checkout-phone"
                          defaultValue={currentUser?.phone || ""}
                          placeholder="+8801329563245"
                          className="w-full bg-stone-900 border border-stone-800 rounded-lg p-2.5 text-stone-300"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider block">Address</label>
                        <textarea
                          id="checkout-address"
                          defaultValue={currentUser?.address || ""}
                          placeholder="House-9, Road-2, Sector-2, Block-D. Aftabnagar"
                          className="w-full bg-stone-900 border border-stone-800 rounded-lg p-2.5 text-stone-300 h-16 resize-none"
                          required
                        />
                      </div>

                      {/* Region Shipping Cost Calculator */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider block">Shipping Destination</label>
                        <select
                          value={shippingRegion}
                          onChange={(e) => setShippingRegion(e.target.value)}
                          className="w-full bg-stone-900 border border-stone-800 rounded-lg p-2.5 text-stone-300 h-9"
                          id="shipping-region-select"
                        >
                          <option value="dhaka">Dhaka City (Attar Delivery inside 24h) - ৳2.00</option>
                          <option value="bangladesh">Outside Dhaka (Attar Delivery in 2-3 days) - ৳5.00</option>
                          <option value="global">International Express Shipping (DHL 4-5 days) - ৳25.00</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {checkoutStep === "payment" && (
                  /* STEP 3: PAYMENT METHOD SELECTOR */
                  <div className="space-y-4 text-xs" id="checkout-step-payment">
                    <h5 className="font-serif text-sm text-amber-400">Boutique Payment Protocol</h5>
                    <p className="text-stone-400">Select your preferred transaction protocol. Your security is encrypted.</p>
                    
                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { id: "COD", title: "Cash on Delivery", desc: "Pay in cash or bKash when our private courier delivers your attar." },
                        { id: "bKash", title: "bKash / Nagad Mobile Wallet", desc: "Instant mobile wallet payment via bKash or Nagad using your phone number. No card required." },
                        { id: "Online", title: "Secure Online Card (Visa/Mastercard)", desc: "Fully integrated, encrypted secure payment portal. Supports global currencies." }
                      ].map((pay) => (
                        <div
                          key={pay.id}
                          onClick={() => setPaymentMethod(pay.id as any)}
                          className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                            paymentMethod === pay.id
                              ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400"
                              : "bg-stone-900/30 border-stone-800"
                          }`}
                          id={`pay-method-${pay.id}`}
                        >
                          <span className="font-serif text-sm text-amber-400 font-semibold block">{pay.title}</span>
                          <p className="text-stone-500 mt-1 leading-normal">{pay.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {checkoutStep === "confirmed" && orderConfirmation && (
                  /* COMPLETED ORDER CONFIRMATION MODAL */
                  <div className="space-y-6 text-center py-10" id="checkout-step-confirmed">
                    <div className="h-12 w-12 rounded-full bg-emerald-950 border border-emerald-400 flex items-center justify-center text-emerald-400 mx-auto">
                      <Check className="h-6 w-6" />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl text-amber-400">Imperial Ledger Confirmed</h3>
                      <p className="text-xs text-stone-400">
                        Thank you for your patronage. Your Zain order has been vaulted successfully.
                      </p>
                    </div>

                    <div className="bg-stone-900/40 p-4 rounded-xl border border-stone-800 text-left space-y-2 text-xs">
                      <p className="text-stone-300">
                        Order ID: <span className="font-mono font-bold text-amber-400">{orderConfirmation.id}</span>
                      </p>
                      <p className="text-stone-300">
                        Waybill Tracking No: <span className="font-mono text-stone-300">{orderConfirmation.trackingNumber}</span>
                      </p>
                      <p className="text-stone-400 leading-normal">
                        A private courier has dispatched your fragrance. Keep this reference key to track your package live.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setShowCart(false);
                        setCheckoutStep("cart");
                        setActiveTab("home");
                      }}
                      className="w-full py-2.5 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full"
                      id="finish-checkout-btn"
                    >
                      Return to Heritage
                    </button>
                  </div>
                )}

              </div>

              {/* Subtotal Footer (Only when not confirmed) */}
              {checkoutStep !== "confirmed" && cart.length > 0 && (
                <div className="p-6 bg-stone-950 border-t border-stone-900 space-y-4">
                  
                  {/* Coupon System */}
                  {checkoutStep === "cart" && (
                    <div className="flex gap-2" id="coupon-field">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="ENTER COUPON CODE..."
                        className="flex-1 bg-stone-900 border border-stone-800 rounded-full px-4 py-2 text-xs text-stone-300 focus:outline-none focus:border-amber-400 font-mono"
                        id="coupon-input"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        className="bg-stone-900 hover:bg-stone-800 border border-amber-400/30 text-amber-400 text-xs px-5 rounded-full uppercase tracking-wider font-mono font-bold"
                        id="coupon-submit-btn"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  {couponApplied && (
                    <div className="flex justify-between items-center text-xs bg-amber-950/20 border border-amber-400/20 px-3 py-1.5 rounded-lg">
                      <span className="text-amber-400 font-mono uppercase font-bold">✓ Coupon Applied: {couponApplied.code}</span>
                      <span className="text-amber-400 font-bold">-{couponApplied.discountPercent}%</span>
                    </div>
                  )}

                  {/* Pricing Overview */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-stone-400">
                      <span>Attar Subtotal:</span>
                      <span className="font-mono text-stone-300">৳{cartSubtotal.toFixed(2)}</span>
                    </div>
                    {couponApplied && (
                      <div className="flex justify-between text-emerald-500">
                        <span>Coupon Discount:</span>
                        <span className="font-mono">-৳{couponDiscount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-stone-400">
                      <span>Boutique Courier Fee:</span>
                      <span className="font-mono text-stone-300">৳{shippingCost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-serif font-bold text-amber-400 border-t border-stone-900 pt-2.5">
                      <span>Imperial Total:</span>
                      <span className="font-mono text-amber-400 text-base">৳{cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Checkout buttons */}
                  {checkoutStep === "cart" && (
                    <button
                      onClick={() => setCheckoutStep("shipping")}
                      className="w-full py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all text-center block"
                      id="cart-proceed-btn"
                    >
                      Proceed to Shipping
                    </button>
                  )}

                  {checkoutStep === "shipping" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCheckoutStep("cart")}
                        className="flex-1 py-3 bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800 text-xs uppercase tracking-widest rounded-full font-semibold"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => setCheckoutStep("payment")}
                        className="flex-1 py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all text-center block"
                        id="shipping-proceed-btn"
                      >
                        Select Payment
                      </button>
                    </div>
                  )}

                  {checkoutStep === "payment" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCheckoutStep("shipping")}
                        className="flex-1 py-3 bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800 text-xs uppercase tracking-widest rounded-full font-semibold"
                      >
                        Back
                      </button>
                      <button
                        onClick={handlePlaceOrder}
                        className="flex-1 py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest rounded-full shadow-lg hover:brightness-110 transition-all text-center block"
                        id="payment-proceed-btn"
                      >
                        Place Order (৳{cartTotal.toFixed(2)})
                      </button>
                    </div>
                  )}

                  <p className="text-[10px] text-stone-600 text-center leading-normal">
                    *By purchasing you accept Zain House privacy and refund policies. Encryption and privacy guaranteed.
                  </p>

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INTERACTIVE SCENT QUIZ POPUP MODAL */}
      <AnimatePresence>
        {showScentQuiz && (
          <InteractiveScentQuiz
            catalog={catalog}
            currentUser={currentUser}
            onUpdateUser={setCurrentUser}
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
            onClose={() => setShowScentQuiz(false)}
          />
        )}
      </AnimatePresence>

      {/* LOGIN/AUTH MODAL */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 bg-[#1D1613]/85 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-stone-950 border border-amber-400/30 p-6 rounded-2xl w-full max-w-lg relative"
            >
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-stone-500 hover:text-amber-400"
                id="close-auth-modal-btn"
              >
                <X className="h-5 w-5" />
              </button>
              <AccountPanel
                currentUser={currentUser}
                onLogin={handleLogin}
                onRegister={handleRegister}
                onUpdateUser={setCurrentUser}
                onLogout={handleLogout}
                orders={orders}
                onClose={() => setShowAuthModal(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOATING ACTION UTILITY BUTTONS */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col gap-3">
        
        {/* Back To Top Trigger */}
        {showScrollTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="h-10 w-10 rounded-full bg-stone-950 border border-stone-800 hover:border-amber-400 flex items-center justify-center text-stone-400 hover:text-amber-400 transition-all shadow-lg"
            aria-label="Back to Top"
            id="back-to-top-btn"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}

        {/* Floating Facebook Button */}
        <button
          onClick={handleFacebookPage}
          className="h-12 w-12 rounded-full bg-blue-900 hover:bg-blue-800 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-all border border-blue-400/20"
          title="Zain Facebook Guild"
          id="floating-fb-btn"
        >
          <Facebook className="h-5.5 w-5.5 fill-white text-blue-900" />
        </button>

        {/* Floating WhatsApp Button */}
        <button
          onClick={handleWhatsAppChat}
          className="h-12 w-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-all border border-emerald-400/20 animate-bounce-slow"
          title="Bespoke WhatsApp Order Hub"
          id="floating-wa-btn"
        >
          <Phone className="h-5.5 w-5.5 fill-white text-emerald-600" />
        </button>

      </div>

      {/* Cart Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#241C18] border border-amber-400/40 rounded-full px-5 py-3 shadow-2xl flex items-center gap-3 max-w-sm"
          >
            <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            <span className="text-xs text-stone-300 font-light truncate">
              {toast.message ? (
                toast.message
              ) : (
                <>
                  <strong className="text-amber-400 font-serif">{toast.name}</strong> added to your ledger
                </>
              )}
            </span>
            {!toast.message && (
              <button
                onClick={() => { setToast(null); setShowCart(true); }}
                className="text-[10px] uppercase tracking-wider font-bold text-amber-400 hover:text-white transition-colors whitespace-nowrap"
              >
                View Cart
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* NEWSLETTER SUBSCRIPTION & FAQ GRID FOOTER */}
      <section className="bg-stone-950/80 border-t border-stone-900 py-16 px-4 md:px-8 mt-auto" id="luxury-footer-section">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Logo brand card */}
          <div className="md:col-span-4 space-y-4 text-center md:text-left flex flex-col items-center md:items-start">
            <Logo size="md" />
            <p className="text-[11px] text-stone-500 leading-relaxed font-light max-w-sm">
              Sourced at high-profile international distilleries, curated with master precision, and corked locally at our Dhaka boutique. The art of invisible luxury.
            </p>
          </div>

          {/* Quick links & categories */}
          <div className="md:col-span-5 grid grid-cols-2 gap-6 text-xs text-stone-400">
            <div className="space-y-3">
              <h5 className="font-serif text-xs text-amber-400 tracking-wider uppercase font-semibold">Boutique Navigation</h5>
              <ul className="space-y-2 font-light">
                <li><button onClick={() => setActiveTab("home")} className="hover:text-amber-400 transition-colors">Heritage Home</button></li>
                <li><button onClick={() => setActiveTab("shop")} className="hover:text-amber-400 transition-colors">Private Catalog</button></li>
                <li><button onClick={() => setActiveTab("collections")} className="hover:text-amber-400 transition-colors">Signature Collections</button></li>
                <li><button onClick={() => setActiveTab("offers")} className="hover:text-amber-400 transition-colors">Vault Offers</button></li>
                <li><button onClick={() => setActiveTab("reviews")} className="hover:text-amber-400 transition-colors">Client Reviews</button></li>
                <li><button onClick={() => setActiveTab("wishlist")} className="hover:text-amber-400 transition-colors">Wishlist Vault</button></li>
                <li><button onClick={() => setShowScentQuiz(true)} className="hover:text-amber-400 transition-colors">Scent Advisor Quiz</button></li>
                <li><button onClick={() => setActiveTab("about")} className="hover:text-amber-400 transition-colors">Our Distillation Story</button></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="font-serif text-xs text-amber-400 tracking-wider uppercase font-semibold">Concierge & Policies</h5>
              <ul className="space-y-2 font-light">
                <li><button onClick={() => setActiveTab("contact")} className="hover:text-amber-400 transition-colors">Inquiry Concierge</button></li>
                <li><button onClick={() => alert("Privacy Guard: All personal client data and addresses are encrypted end-to-end inside our vault store.")} className="hover:text-amber-400 transition-colors">Privacy Policy</button></li>
                <li><button onClick={() => alert("Refund Promise: Returns on unopened custom wax seal boxes are accepted within 7 days of Dhaka boutique delivery.")} className="hover:text-amber-400 transition-colors">Refund & Return Policy</button></li>
                <li><button onClick={() => alert("Shipping: We deliver next-day inside Dhaka City, and dispatch internationally via DHL express waybills.")} className="hover:text-amber-400 transition-colors">Shipping & Terms</button></li>
              </ul>
            </div>
          </div>

          {/* Newsletter Subscribe */}
          <div className="md:col-span-3 space-y-4">
            <h5 className="font-serif text-xs text-amber-400 tracking-wider uppercase font-semibold">The Private Circle</h5>
            <p className="text-[11px] text-stone-500 font-light leading-normal">
              Subscribe to receive exclusive access codes to limited aged reserve oud barrels and boutique announcements.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const emailInput = document.getElementById("newsletter-email") as HTMLInputElement;
                const email = emailInput.value.trim();
                if (!email) return;
                // Persist subscription to localStorage
                const key = "zain_newsletter_subs";
                const existing: string[] = JSON.parse(localStorage.getItem(key) || "[]");
                if (!existing.includes(email)) {
                  existing.push(email);
                  localStorage.setItem(key, JSON.stringify(existing));
                }
                emailInput.value = "";
                alert(`Welcome to the Private Circle, ${email}. You are subscriber #${existing.length}. Exclusive vault codes will arrive in your inbox.`);
              }}
              className="flex border-b border-stone-800 pb-1"
              id="newsletter-form"
            >
              <input
                type="email"
                required
                id="newsletter-email"
                placeholder="YOUR EMAIL ADDRESS..."
                className="bg-transparent text-xs text-stone-300 flex-1 focus:outline-none uppercase font-mono tracking-widest placeholder-stone-600"
              />
              <button type="submit" className="text-[#B76E79] hover:text-white transition-colors" aria-label="Subscribe newsletter">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Base Copyright and WhatsApp Floating anchor details */}
        <div className="max-w-7xl mx-auto border-t border-stone-900 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-stone-600 gap-4">
          <span>&copy; {new Date().getFullYear()} ZAIN PERFUME. THE ART OF INVISIBLE LUXURY. ALL RIGHTS RESERVED.</span>
          <div className="flex gap-4">
            <span>WHATSAPP SUPPORT: +8801329563245</span>
            <span>&bull;</span>
            <a href="https://www.facebook.com/share/1CqbWxoZba/" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition-colors">FACEBOOK HUB</a>
          </div>
        </div>
      </section>

      {/* MOBILE BOTTOM TAB BAR */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#1D1613]/95 backdrop-blur-md border-t border-amber-400/20 z-50 flex items-center justify-around py-2 px-1" id="mobile-bottom-nav">
        {[
          { id: "home", label: "Home", icon: Sparkles },
          { id: "shop", label: "Catalog", icon: ShoppingBag },
          { id: "cart", label: "Cart", icon: ShoppingBag, badge: cart.length },
          { id: "wishlist", label: "Wishlist", icon: Heart, badge: currentUser?.wishlist.length || 0 },
          { id: "menu", label: "More", icon: Menu },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id === "cart") { setShowCart(true); return; }
              if (tab.id === "menu") { setShowMobileMenu(true); return; }
              if (tab.id === "wishlist" && !currentUser) { setShowAuthModal(true); return; }
              setActiveTab(tab.id as any);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 min-w-0 text-[9px] font-mono uppercase tracking-wider transition-colors relative ${tab.id === activeTab || tab.id === "cart" && showCart || tab.id === "wishlist" && activeTab === "wishlist" ? "text-amber-400" : "text-stone-500"}`}
            aria-label={tab.label}
          >
            <tab.icon className="h-4.5 w-4.5" strokeWidth={1.8} />
            <span className="truncate">{tab.label}</span>
            {Boolean(tab.badge && tab.badge > 0) && (
              <span className="absolute -top-0.5 right-1 bg-amber-500 text-[#1D1613] text-[8px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                {tab.badge! > 9 ? "9+" : tab.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

    </div>
  );
}
