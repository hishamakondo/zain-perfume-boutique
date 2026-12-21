import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Check, X } from "lucide-react";

import {
  AppView,
  AppliedCoupon,
  CartItem,
  CatalogFilters,
  CurrencyCode,
  Order,
  PaymentMethod,
  Perfume,
  PolicyKey,
  Review,
  ShippingFormData,
  User,
} from "./types";
import { validateCoupon } from "./lib/commerce";
import { apiFetch } from "./lib/localApi";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import CatalogView from "./components/CatalogView";
import {
  AboutView,
  CollectionsView,
  ContactView,
  OffersView,
  ReviewsPageView,
  WishlistView,
} from "./components/SecondaryViews";
import ProductModal from "./components/ProductModal";
import CartDrawer from "./components/CartDrawer";
import SearchOverlay from "./components/SearchOverlay";
import InteractiveScentQuiz from "./components/InteractiveScentQuiz";
import AccountPanel from "./components/AccountPanel";
import PolicyModal from "./components/PolicyModal";

const DEFAULT_FILTERS: CatalogFilters = {
  query: "",
  collection: "All",
  gender: "All",
  lasting: "All",
  format: "All",
  maxPrice: null,
  sortBy: "featured",
};

const CART_STORAGE_KEY = "zain_perfume_cart_v2";
const WISHLIST_STORAGE_KEY = "zain_perfume_guest_wishlist_v1";
const CURRENCY_STORAGE_KEY = "zain_perfume_currency_v1";
const RECENT_STORAGE_KEY = "zain_perfume_recent_v1";

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Navigation & overlays
  const [activeTab, setActiveTab] = useState<AppView>("home");
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showScentQuiz, setShowScentQuiz] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Storefront data
  const [catalog, setCatalog] = useState<Perfume[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Account & preferences
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    const saved = loadStoredJson<CurrencyCode>(CURRENCY_STORAGE_KEY, "BDT");
    return saved === "USD" || saved === "EUR" || saved === "BDT" ? saved : "BDT";
  });
  const [guestWishlist, setGuestWishlist] = useState<string[]>(() =>
    loadStoredJson<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    loadStoredJson<string[]>(RECENT_STORAGE_KEY, [])
  );

  // Cart & checkout
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = loadStoredJson<CartItem[]>(CART_STORAGE_KEY, []);
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.price === "number" &&
        item.price > 0 &&
        typeof item.quantity === "number" &&
        item.quantity > 0
    );
  });
  const [checkoutStep, setCheckoutStep] = useState<
    "cart" | "shipping" | "payment" | "confirmed"
  >("cart");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<Order | null>(null);

  // Catalog filters
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);

  // Order tracker
  const [trackingQuery, setTrackingQuery] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingError, setTrackingError] = useState("");

  // Toast feedback
  const [toast, setToast] = useState<{
    title: string;
    subtitle?: string;
    showBagAction?: boolean;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerToast = (payload: {
    title: string;
    subtitle?: string;
    showBagAction?: boolean;
  }) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(payload);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3400);
  };

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* ignore storage errors */
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(guestWishlist));
    } catch {
      /* ignore storage errors */
    }
  }, [guestWishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, JSON.stringify(currency));
    } catch {
      /* ignore storage errors */
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewed));
    } catch {
      /* ignore storage errors */
    }
  }, [recentlyViewed]);

  // Initial catalog fetch
  useEffect(() => {
    let active = true;
    apiFetch("/api/catalog")
      .then((res) => res.json())
      .then((data) => {
        if (active && data.status === "success" && Array.isArray(data.data)) {
          setCatalog(data.data);
        }
      })
      .catch(() => {
        /* leave empty gracefully */
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Scroll-to-top button visibility
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cleanup toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Close auth modal with Escape
  useEffect(() => {
    if (!showAuthModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAuthModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showAuthModal]);

  const wishlistIds = currentUser ? currentUser.wishlist : guestWishlist;
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const fetchReviews = async (productId: string) => {
    try {
      const res = await apiFetch(`/api/reviews/${encodeURIComponent(productId)}`);
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.data)) {
        setReviews(data.data);
      }
    } catch {
      /* ignore review fetch error */
    }
  };

  const fetchUserOrders = async (username: string) => {
    try {
      const res = await apiFetch(`/api/orders/user/${encodeURIComponent(username)}`);
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.data)) {
        setOrders(data.data);
      }
    } catch {
      /* ignore order fetch error */
    }
  };

  const navigateTo = (tab: AppView) => {
    setActiveTab(tab);
    setShowMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBrowseCollection = (collection: string) => {
    setFilters({ ...DEFAULT_FILTERS, collection });
    navigateTo("shop");
  };

  const handleSearchAll = (query: string) => {
    setFilters({ ...DEFAULT_FILTERS, query });
    setShowSearch(false);
    navigateTo("shop");
  };

  const handleViewProduct = (perfume: Perfume) => {
    setSelectedPerfume(perfume);
    setShowSearch(false);
    setRecentlyViewed((prev) =>
      [perfume.id, ...prev.filter((id) => id !== perfume.id)].slice(0, 6)
    );
    void fetchReviews(perfume.id);
  };

  const handleAddToCart = (
    perfume: Perfume,
    sizeLabel: string,
    isSubscription = false,
    interval = 1,
    showToast = true,
    qty = 1
  ) => {
    const matchedSize =
      perfume.sizes.find((s) => s.size === sizeLabel) || perfume.sizes[0];
    if (!matchedSize) return;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.id === perfume.id &&
          item.selectedSize === matchedSize.size &&
          item.isSubscription === isSubscription
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                quantity: item.quantity + qty,
                subscriptionInterval: isSubscription
                  ? interval
                  : item.subscriptionInterval,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: perfume.id,
          name: perfume.name,
          collection: perfume.collection,
          selectedSize: matchedSize.size,
          price: matchedSize.price,
          quantity: qty,
          isSubscription,
          subscriptionInterval: interval,
          imageType: perfume.id,
        },
      ];
    });

    if (showToast) {
      triggerToast({
        title: `Added ${perfume.name}`,
        subtitle: `${matchedSize.size}${isSubscription ? " · Auto-replenish" : ""}`,
        showBagAction: true,
      });
    }
  };

  const handleBuyNow = (
    perfume: Perfume,
    sizeLabel: string,
    isSubscription: boolean,
    interval: number,
    qty: number
  ) => {
    handleAddToCart(perfume, sizeLabel, isSubscription, interval, false, qty);
    setSelectedPerfume(null);
    setCheckoutStep("cart");
    setShowCart(true);
  };

  const handleAddAccessory = () => {
    const accessoryId = "glass-applicator";
    setCart((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === accessoryId);
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: accessoryId,
          name: "Glass Wand Applicator",
          collection: "Accessories",
          selectedSize: "Standard",
          price: 220,
          quantity: 1,
          isSubscription: false,
          subscriptionInterval: 1,
          imageType: "acc",
        },
      ];
    });
    triggerToast({
      title: "Added Glass Wand Applicator",
      subtitle: "Precision attar tool",
      showBagAction: true,
    });
  };

  const handleUpdateQty = (
    id: string,
    size: string,
    isSub: boolean,
    diff: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id &&
          item.selectedSize === size &&
          item.isSubscription === isSub
            ? { ...item, quantity: item.quantity + diff }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleToggleItemSub = (index: number) => {
    setCart((prev) =>
      prev.map((item, idx) =>
        idx === index && item.id !== "glass-applicator"
          ? { ...item, isSubscription: !item.isSubscription }
          : item
      )
    );
  };

  const handleChangeItemInterval = (index: number, months: number) => {
    setCart((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, subscriptionInterval: months } : item
      )
    );
  };

  const handleToggleWishlist = async (productId: string) => {
    const isAlreadySaved = wishlistIds.includes(productId);
    const perfume = catalog.find((p) => p.id === productId);

    if (!currentUser) {
      setGuestWishlist((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
      triggerToast({
        title: isAlreadySaved ? "Removed from Wishlist" : "Saved to Wishlist",
        subtitle: perfume?.name,
      });
      return;
    }

    const updatedWishlist = isAlreadySaved
      ? currentUser.wishlist.filter((id) => id !== productId)
      : [...currentUser.wishlist, productId];

    setCurrentUser({ ...currentUser, wishlist: updatedWishlist });

    try {
      const res = await apiFetch("/api/auth/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          productId,
        }),
      });
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.wishlist)) {
        setCurrentUser((prev) =>
          prev ? { ...prev, wishlist: data.wishlist } : prev
        );
      }
    } catch {
      /* local optimistic update remains */
    }

    triggerToast({
      title: isAlreadySaved ? "Removed from Wishlist" : "Saved to Wishlist",
      subtitle: perfume?.name,
    });
  };

  const handleCopyText = (text: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          triggerToast({ title: `${label} copied`, subtitle: text });
        })
        .catch(() => {
          triggerToast({ title: `${label}: ${text}` });
        });
    } else {
      triggerToast({ title: `${label}: ${text}` });
    }
  };

  const handleApplyOfferAndShop = (code: string) => {
    const { coupon } = validateCoupon(code);
    if (coupon) {
      setAppliedCoupon(coupon);
      triggerToast({
        title: `Code ${coupon.code} applied`,
        subtitle: coupon.label,
      });
    }
    navigateTo("shop");
  };

  const handlePlaceOrder = async (
    shipping: ShippingFormData,
    paymentMethod: PaymentMethod,
    totalBdt: number
  ) => {
    const res = await apiFetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: currentUser ? currentUser.username : "guest",
        fullName: shipping.fullName.trim(),
        phone: shipping.phone.trim(),
        address: `${shipping.address.trim()}, ${shipping.city.trim()}`,
        items: cart,
        totalAmount: totalBdt,
        currency: "BDT",
        paymentMethod,
        isSubscription: cart.some((item) => item.isSubscription),
        subscriptionIntervalMonths: cart.find((i) => i.isSubscription)
          ?.subscriptionInterval,
        giftWrap: shipping.giftWrap,
        giftMessage: shipping.giftWrap ? shipping.giftMessage.trim() : "",
      }),
    });
    const data = await res.json();
    if (data.status === "success" && data.order) {
      const placedOrder = data.order as Order;
      setOrderConfirmation(placedOrder);
      setOrders((prev) => [placedOrder, ...prev]);
      if (currentUser) {
        const earned = Math.floor(totalBdt * 0.01);
        setCurrentUser({
          ...currentUser,
          loyaltyPoints: currentUser.loyaltyPoints + earned,
        });
      }
      setCart([]);
      setAppliedCoupon(null);
      setCheckoutStep("confirmed");
    } else {
      throw new Error(data.message || "Could not complete order.");
    }
  };

  const lookupOrder = async (rawId: string) => {
    const cleaned = rawId.trim();
    if (!cleaned) {
      setTrackingError("Enter an order ID such as ZP-84920.");
      setTrackedOrder(null);
      return;
    }
    setTrackingError("");
    try {
      const res = await apiFetch(
        `/api/orders/track/${encodeURIComponent(cleaned)}`
      );
      const data = await res.json();
      if (data.status === "success" && data.data) {
        setTrackedOrder(data.data);
      } else {
        setTrackedOrder(null);
        setTrackingError(
          `No order found matching "${cleaned}". Check your confirmation receipt and try again.`
        );
      }
    } catch {
      setTrackedOrder(null);
      setTrackingError("Unable to reach the order ledger right now.");
    }
  };

  const handleTrackOrderFromReceipt = (orderId: string) => {
    setTrackingQuery(orderId);
    setShowCart(false);
    navigateTo("contact");
    void lookupOrder(orderId);
  };

  const handleAddReview = async (reviewData: any) => {
    if (!selectedPerfume) return;
    const res = await apiFetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: selectedPerfume.id,
        ...reviewData,
      }),
    });
    const data = await res.json();
    if (data.status === "success") {
      await fetchReviews(selectedPerfume.id);
      triggerToast({
        title: "Review published",
        subtitle: `Thank you for reviewing ${selectedPerfume.name}`,
      });
    }
  };

  // Account handlers
  const handleLogin = async (username: string): Promise<boolean> => {
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (data.status === "success" && data.user) {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        await fetchUserOrders(data.user.username);
        triggerToast({
          title: `Welcome back, ${data.user.fullName.split(" ")[0]}`,
        });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleRegister = async (userData: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    address: string;
  }): Promise<boolean> => {
    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      const data = await res.json();
      if (data.status === "success" && data.user) {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        await fetchUserOrders(data.user.username);
        triggerToast({
          title: "Account created",
          subtitle: `Signed in as ${data.user.fullName}`,
        });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOrders([]);
    if (activeTab === "profile") navigateTo("home");
    triggerToast({ title: "Signed out" });
  };

  const wishlistedProducts = useMemo(
    () => catalog.filter((p) => wishlistIds.includes(p.id)),
    [catalog, wishlistIds]
  );

  const relatedProducts = useMemo(() => {
    if (!selectedPerfume) return [];
    const sameCollection = catalog.filter(
      (p) =>
        p.id !== selectedPerfume.id &&
        p.collection === selectedPerfume.collection
    );
    const others = catalog.filter(
      (p) =>
        p.id !== selectedPerfume.id &&
        p.collection !== selectedPerfume.collection
    );
    return [...sameCollection, ...others].slice(0, 4);
  }, [catalog, selectedPerfume]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917]">
      <Header
        activeTab={activeTab}
        onNavigate={navigateTo}
        onOpenQuiz={() => setShowScentQuiz(true)}
        onOpenSearch={() => setShowSearch(true)}
        onOpenCart={() => {
          setCheckoutStep(
            orderConfirmation && cart.length === 0 ? "confirmed" : "cart"
          );
          setShowCart(true);
        }}
        onOpenAuth={() => setShowAuthModal(true)}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        isSignedIn={Boolean(currentUser)}
        currency={currency}
        onCurrencyChange={setCurrency}
        showAnnouncement={showAnnouncement}
        onDismissAnnouncement={() => setShowAnnouncement(false)}
        showMobileMenu={showMobileMenu}
        onToggleMobileMenu={() => setShowMobileMenu((prev) => !prev)}
      />

      <main className="flex-1">
        {activeTab === "home" && (
          <HomeView
            catalog={catalog}
            catalogLoading={catalogLoading}
            currency={currency}
            wishlistIds={wishlistIds}
            onAddToCart={(perfume, size) => handleAddToCart(perfume, size)}
            onToggleWishlist={handleToggleWishlist}
            onViewProduct={handleViewProduct}
            onNavigate={navigateTo}
            onBrowseCollection={handleBrowseCollection}
            onOpenQuiz={() => setShowScentQuiz(true)}
          />
        )}

        {activeTab === "shop" && (
          <CatalogView
            catalog={catalog}
            catalogLoading={catalogLoading}
            currency={currency}
            filters={filters}
            onFiltersChange={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            wishlistIds={wishlistIds}
            recentlyViewed={recentlyViewed}
            onAddToCart={(perfume, size) => handleAddToCart(perfume, size)}
            onToggleWishlist={handleToggleWishlist}
            onViewProduct={handleViewProduct}
          />
        )}

        {activeTab === "collections" && (
          <CollectionsView
            catalog={catalog}
            onBrowseCollection={handleBrowseCollection}
          />
        )}

        {activeTab === "offers" && (
          <OffersView
            onApplyAndShop={handleApplyOfferAndShop}
            onCopyCode={(code) => handleCopyText(code, "Offer code")}
          />
        )}

        {activeTab === "reviews" && (
          <ReviewsPageView onExplore={() => navigateTo("shop")} />
        )}

        {activeTab === "about" && (
          <AboutView onShop={() => navigateTo("shop")} />
        )}

        {activeTab === "contact" && (
          <ContactView
            currency={currency}
            trackingQuery={trackingQuery}
            onTrackingQueryChange={setTrackingQuery}
            onTrackSubmit={(e) => {
              e.preventDefault();
              void lookupOrder(trackingQuery);
            }}
            trackedOrder={trackedOrder}
            trackingError={trackingError}
          />
        )}

        {activeTab === "wishlist" && (
          <WishlistView
            products={wishlistedProducts}
            currency={currency}
            isSignedIn={Boolean(currentUser)}
            onAddToCart={(perfume, size) => handleAddToCart(perfume, size)}
            onToggleWishlist={handleToggleWishlist}
            onViewProduct={handleViewProduct}
            onExplore={() => navigateTo("shop")}
            onOpenAuth={() => setShowAuthModal(true)}
          />
        )}

        {activeTab === "profile" && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <AccountPanel
              currentUser={currentUser}
              currency={currency}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onUpdateUser={setCurrentUser}
              onLogout={handleLogout}
              orders={orders}
            />
          </div>
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onOpenQuiz={() => setShowScentQuiz(true)}
        onOpenPolicy={setActivePolicy}
        currency={currency}
        onCurrencyChange={setCurrency}
      />

      {/* Scroll to Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
            className="fixed bottom-6 right-6 z-30 h-10 w-10 rounded-full bg-white border border-[#E4DCD0] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] shadow-md flex items-center justify-center transition-colors"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Modals & Drawers */}
      <AnimatePresence>
        {showSearch && (
          <SearchOverlay
            catalog={catalog}
            currency={currency}
            onSelectProduct={handleViewProduct}
            onSearchAll={handleSearchAll}
            onClose={() => setShowSearch(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPerfume && (
          <ProductModal
            perfume={selectedPerfume}
            related={relatedProducts}
            reviews={reviews}
            currentUser={currentUser}
            currency={currency}
            isWishlisted={wishlistIds.includes(selectedPerfume.id)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onAddAccessory={handleAddAccessory}
            onToggleWishlist={handleToggleWishlist}
            onSelectRelated={handleViewProduct}
            onAddReview={handleAddReview}
            onCopyLink={() =>
              handleCopyText(
                `${window.location.origin}/#${selectedPerfume.id}`,
                "Fragrance link"
              )
            }
            onClose={() => setSelectedPerfume(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCart && (
          <CartDrawer
            cart={cart}
            currentUser={currentUser}
            currency={currency}
            step={checkoutStep}
            onStepChange={setCheckoutStep}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={setAppliedCoupon}
            orderConfirmation={orderConfirmation}
            onUpdateQty={handleUpdateQty}
            onToggleItemSub={handleToggleItemSub}
            onChangeItemInterval={handleChangeItemInterval}
            onPlaceOrder={handlePlaceOrder}
            onTrackOrder={handleTrackOrderFromReceipt}
            onShopNow={() => {
              setShowCart(false);
              navigateTo("shop");
            }}
            onCopyText={handleCopyText}
            onClose={() => setShowCart(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showScentQuiz && (
          <InteractiveScentQuiz
            catalog={catalog}
            currency={currency}
            currentUser={currentUser}
            onUpdateUser={setCurrentUser}
            onAddToCart={(perfume, size) => handleAddToCart(perfume, size)}
            onViewProduct={(perfume) => {
              setShowScentQuiz(false);
              handleViewProduct(perfume);
            }}
            onClose={() => setShowScentQuiz(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="fixed inset-0 bg-[#1C1917]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-label="Account sign in"
              className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FAF7F2] border border-[#E4DCD0] shadow-2xl p-6"
            >
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full text-[#5C524A] hover:text-[#1C1917] hover:bg-[#F2EDE5] transition-colors"
                aria-label="Close account modal"
              >
                <X className="h-4 w-4" />
              </button>
              <AccountPanel
                currentUser={currentUser}
                currency={currency}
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

      <AnimatePresence>
        {activePolicy && (
          <PolicyModal
            policy={activePolicy}
            onClose={() => setActivePolicy(null)}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1C1917] text-[#FAF7F2] px-4 py-3 rounded-xl shadow-xl border border-[#3A322C] flex items-center gap-3 max-w-[92vw]"
          >
            <span className="h-6 w-6 rounded-full bg-[#8C4A52] text-white flex items-center justify-center shrink-0">
              <Check className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{toast.title}</p>
              {toast.subtitle && (
                <p className="text-xs text-[#C8BEB4] truncate">
                  {toast.subtitle}
                </p>
              )}
            </div>
            {toast.showBagAction && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  setCheckoutStep("cart");
                  setShowCart(true);
                }}
                className="ml-2 px-3 py-1.5 rounded-lg bg-[#FAF7F2] text-[#1C1917] text-xs font-semibold hover:bg-[#E8C8BD] transition-colors whitespace-nowrap shrink-0"
              >
                View Bag
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
