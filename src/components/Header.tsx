import React from "react";
import { Search, Heart, User as UserIcon, ShoppingBag, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AppView, CurrencyCode } from "../types";

interface HeaderProps {
  activeTab: AppView;
  onNavigate: (tab: AppView) => void;
  onOpenQuiz: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  cartCount: number;
  wishlistCount: number;
  isSignedIn: boolean;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
  showMobileMenu: boolean;
  onToggleMobileMenu: () => void;
}

const NAV_ITEMS: { id: AppView | "quiz"; label: string }[] = [
  { id: "shop", label: "Shop" },
  { id: "collections", label: "Collections" },
  { id: "quiz", label: "Scent Quiz" },
  { id: "about", label: "Our Story" },
  { id: "contact", label: "Contact" },
];

export default function Header({
  activeTab,
  onNavigate,
  onOpenQuiz,
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
  cartCount,
  wishlistCount,
  isSignedIn,
  currency,
  onCurrencyChange,
  showAnnouncement,
  onDismissAnnouncement,
  showMobileMenu,
  onToggleMobileMenu,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E4DCD0]">
      {/* Optional slim dismissible announcement bar (<= 34px) */}
      {showAnnouncement && (
        <div className="bg-[#1C1917] text-[#FAF7F2] px-4 py-1.5 text-center relative flex items-center justify-center">
          <p className="text-[11px] sm:text-xs tracking-wide font-normal pr-7 truncate">
            <span className="hidden sm:inline">Complimentary Dhaka delivery over ৳3,000 · Use </span>
            <span className="sm:hidden">Free Dhaka delivery ৳3,000+ · </span>
            <span className="font-semibold text-[#E8C8BD]">ZAIN15</span>
            <span className="hidden sm:inline"> for 15% off</span>
            <span className="sm:hidden"> −15%</span>
          </p>
          <button
            type="button"
            onClick={onDismissAnnouncement}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#C8BEB4] hover:text-white transition-colors"
            aria-label="Dismiss announcement"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Three-Zone Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 -ml-2 text-[#1C1917] hover:text-[#8C4A52] transition-colors"
            aria-label={showMobileMenu ? "Close menu" : "Open menu"}
            aria-expanded={showMobileMenu}
          >
            {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="font-serif text-2xl font-semibold tracking-[0.18em] text-[#1C1917] hover:text-[#8C4A52] transition-colors whitespace-nowrap shrink-0"
            aria-label="Zain Perfume home"
          >
            ZAIN
          </button>
        </div>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id !== "quiz" && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "quiz") {
                    onOpenQuiz();
                  } else {
                    onNavigate(item.id);
                  }
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? "text-[#8C4A52]"
                    : "text-[#5C524A] hover:text-[#1C1917]"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="headerActiveUnderline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#8C4A52]"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Focused retail actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <label className="hidden sm:block sr-only" htmlFor="header-currency-select">
            Select currency
          </label>
          <select
            id="header-currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="hidden sm:block bg-transparent text-xs font-medium text-[#5C524A] hover:text-[#1C1917] px-2 py-1.5 rounded-md cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#8C4A52]"
            aria-label="Currency"
          >
            <option value="BDT">BDT ৳</option>
            <option value="USD">USD $</option>
            <option value="EUR">EUR €</option>
          </select>

          <button
            type="button"
            onClick={onOpenSearch}
            className="p-2 text-[#1C1917] hover:text-[#8C4A52] transition-colors rounded-md"
            aria-label="Search fragrances"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("wishlist")}
            className="p-2 text-[#1C1917] hover:text-[#8C4A52] transition-colors relative rounded-md"
            aria-label={`Wishlist (${wishlistCount} saved)`}
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.75} />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#8C4A52] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => (isSignedIn ? onNavigate("profile") : onOpenAuth())}
            className="hidden sm:inline-flex p-2 text-[#1C1917] hover:text-[#8C4A52] transition-colors rounded-md"
            aria-label={isSignedIn ? "Account dashboard" : "Sign in"}
          >
            <UserIcon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-xs font-medium transition-colors whitespace-nowrap shrink-0 ml-1"
            aria-label={`Shopping bag (${cartCount} items)`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Bag</span>
            <span className="tabular-nums text-[#E8C8BD] font-semibold">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden border-t border-[#E4DCD0] bg-[#FAF7F2] px-4 py-4 space-y-1"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onToggleMobileMenu();
                  if (item.id === "quiz") onOpenQuiz();
                  else onNavigate(item.id);
                }}
                className={`w-full text-left px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                  item.id !== "quiz" && activeTab === item.id
                    ? "bg-[#F2EDE5] text-[#8C4A52]"
                    : "text-[#1C1917] hover:bg-[#F2EDE5]"
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onToggleMobileMenu();
                onNavigate("offers");
              }}
              className="w-full text-left px-3 py-3 text-sm font-medium rounded-lg text-[#1C1917] hover:bg-[#F2EDE5]"
            >
              Vault Offers
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleMobileMenu();
                onNavigate("reviews");
              }}
              className="w-full text-left px-3 py-3 text-sm font-medium rounded-lg text-[#1C1917] hover:bg-[#F2EDE5]"
            >
              Reviews
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleMobileMenu();
                if (isSignedIn) onNavigate("profile");
                else onOpenAuth();
              }}
              className="w-full text-left px-3 py-3 text-sm font-medium rounded-lg text-[#1C1917] hover:bg-[#F2EDE5]"
            >
              {isSignedIn ? "My Account" : "Sign In / Register"}
            </button>
            <div className="pt-3 mt-2 border-t border-[#E4DCD0] px-3 flex items-center justify-between">
              <span className="text-xs text-[#5C524A]">Currency</span>
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="bg-white border border-[#E4DCD0] rounded-md px-2.5 py-1.5 text-xs text-[#1C1917]"
                aria-label="Mobile currency selector"
              >
                <option value="BDT">BDT (৳)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
