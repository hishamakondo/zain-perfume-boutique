import React, { useEffect, useState } from "react";
import {
  X,
  Heart,
  ShoppingBag,
  Star,
  Clock,
  ShieldCheck,
  Truck,
  Link2,
  Plus,
  Minus,
} from "lucide-react";
import { motion } from "motion/react";
import { CurrencyCode, Perfume, Review, User } from "../types";
import {
  formatPrice,
  getCleanLongevityLabel,
  getDiscountPercent,
} from "../lib/commerce";
import { BOTTLE_CARD_TONE, getProductImage } from "../lib/media";
import PerfumeBottle from "./PerfumeBottle";
import ReviewsSection from "./ReviewsSection";

interface ProductModalProps {
  perfume: Perfume;
  related: Perfume[];
  reviews: Review[];
  currentUser: User | null;
  currency: CurrencyCode;
  isWishlisted: boolean;
  onAddToCart: (
    perfume: Perfume,
    size: string,
    isSubscription?: boolean,
    interval?: number,
    showToast?: boolean,
    qty?: number
  ) => void;
  onBuyNow: (perfume: Perfume, size: string, isSubscription: boolean, interval: number, qty: number) => void;
  onAddAccessory: () => void;
  onToggleWishlist: (productId: string) => void;
  onSelectRelated: (perfume: Perfume) => void;
  onAddReview: (reviewData: any) => Promise<void>;
  onCopyLink: () => void;
  onClose: () => void;
}

export default function ProductModal({
  perfume,
  related,
  reviews,
  currentUser,
  currency,
  isWishlisted,
  onAddToCart,
  onBuyNow,
  onAddAccessory,
  onToggleWishlist,
  onSelectRelated,
  onAddReview,
  onCopyLink,
  onClose,
}: ProductModalProps) {
  const [sizeIdx, setSizeIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isSubscription, setIsSubscription] = useState(false);
  const [interval, setIntervalMonths] = useState(1);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setSizeIdx(0);
    setQuantity(1);
    setIsSubscription(false);
    setImgError(false);
  }, [perfume.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const activeSize = perfume.sizes[sizeIdx] ?? perfume.sizes[0];
  const unitPrice = isSubscription ? Math.round(activeSize.price * 0.9) : activeSize.price;
  const discountPct = getDiscountPercent(perfume.id);
  const imgUrl = getProductImage(perfume.id);
  const tone = BOTTLE_CARD_TONE[perfume.id] ?? BOTTLE_CARD_TONE.default;

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "4.9";

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${perfume.name} details`}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF7F2] border border-[#E4DCD0] rounded-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto shadow-2xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="sticky top-4 float-right mr-4 z-20 h-9 w-9 rounded-full bg-white/95 border border-[#E4DCD0] hover:border-[#1C1917] flex items-center justify-center text-[#1C1917] shadow-sm transition-colors"
          aria-label="Close product details"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-5 sm:p-8 space-y-10 clear-both">
          {/* Two-Column Contiguous Purchase Module */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Gallery + Olfactory Pyramid */}
            <div className="lg:col-span-6 space-y-5 lg:sticky lg:top-6">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F2EDE5] border border-[#E4DCD0]">
                {imgUrl && !imgError ? (
                  <img
                    src={imgUrl}
                    alt={`${perfume.name} bottle`}
                    onError={() => setImgError(true)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${tone} flex items-center justify-center p-8`}>
                    <div className="w-44">
                      <PerfumeBottle perfumeId={perfume.id} name={perfume.name} collection={perfume.collection} />
                    </div>
                  </div>
                )}
              </div>

              {/* Olfactory Pyramid */}
              <div className="bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-4">
                <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#786D64]">
                  Olfactory Notes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-[11px] font-semibold text-[#8C4A52] uppercase tracking-wider">Top</p>
                    <p className="text-[#1C1917] mt-1 leading-snug">{perfume.notes.top}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#8C4A52] uppercase tracking-wider">Heart</p>
                    <p className="text-[#1C1917] mt-1 leading-snug">{perfume.notes.middle}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#8C4A52] uppercase tracking-wider">Base</p>
                    <p className="text-[#1C1917] mt-1 leading-snug">{perfume.notes.Base}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Purchase Controls */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs text-[#786D64] font-medium">
                  {perfume.collection} · {perfume.suitableFor} · {perfume.season}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
                  {perfume.name}
                </h2>
                <p className="text-sm text-[#5C524A] mt-2 leading-relaxed">{perfume.vibe}</p>

                <div className="flex items-center gap-3 mt-3 text-xs text-[#5C524A]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C1917] tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-[#9A7448] text-[#9A7448]" />
                    {avgRating}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#8C4A52]" />
                    {getCleanLongevityLabel(perfume.lastingText)}
                  </span>
                </div>
              </div>

              {/* Price Display */}
              <div className="flex items-baseline gap-3 pb-4 border-b border-[#E4DCD0]">
                <span className="text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums">
                  {formatPrice(unitPrice * quantity, currency)}
                </span>
                {isSubscription && (
                  <span className="text-xs font-medium text-[#8C4A52]">
                    10% subscription savings applied
                  </span>
                )}
                {!isSubscription && discountPct > 0 && (
                  <span className="text-xs font-medium text-[#8C4A52]">
                    Seasonal {discountPct}% off
                  </span>
                )}
              </div>

              {/* Bottle Size Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1C1917]">Select size</span>
                  <span className="text-[#786D64]">{activeSize.type}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {perfume.sizes.map((s, idx) => {
                    const selected = idx === sizeIdx;
                    const isLastOdd =
                      perfume.sizes.length % 2 === 1 && idx === perfume.sizes.length - 1;
                    return (
                      <button
                        key={s.size}
                        type="button"
                        onClick={() => setSizeIdx(idx)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                          isLastOdd ? "sm:col-span-2" : ""
                        } ${
                          selected
                            ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                            : "border-[#E4DCD0] bg-white text-[#1C1917] hover:border-[#8C4A52]"
                        }`}
                        aria-pressed={selected}
                      >
                        <div>
                          <p className="text-xs font-semibold">{s.size}</p>
                          <p className={`text-[11px] ${selected ? "text-[#D6CCC0]" : "text-[#786D64]"}`}>
                            {s.type}
                          </p>
                        </div>
                        <span className="text-xs font-semibold tabular-nums">
                          {formatPrice(s.price, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Purchase Frequency */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsSubscription(false)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    !isSubscription
                      ? "border-[#8C4A52] bg-[#F5EBE9] text-[#1C1917]"
                      : "border-[#E4DCD0] bg-white text-[#5C524A]"
                  }`}
                >
                  <p className="text-xs font-semibold">One-time purchase</p>
                  <p className="text-[11px] text-[#5C524A] mt-0.5">Standard delivery</p>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSubscription(true)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    isSubscription
                      ? "border-[#8C4A52] bg-[#F5EBE9] text-[#1C1917]"
                      : "border-[#E4DCD0] bg-white text-[#5C524A]"
                  }`}
                >
                  <p className="text-xs font-semibold">Subscribe &amp; Save 10%</p>
                  <p className="text-[11px] text-[#5C524A] mt-0.5">Pause or cancel anytime</p>
                </button>
              </div>

              {isSubscription && (
                <div className="flex items-center justify-between bg-white border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-xs">
                  <label htmlFor="pdp-sub-interval" className="text-[#5C524A] font-medium">
                    Delivery cadence
                  </label>
                  <select
                    id="pdp-sub-interval"
                    value={interval}
                    onChange={(e) => setIntervalMonths(Number(e.target.value))}
                    className="bg-transparent font-medium text-[#1C1917] focus:outline-none"
                  >
                    <option value={1}>Every month</option>
                    <option value={2}>Every 2 months</option>
                    <option value={3}>Every 3 months</option>
                  </select>
                </div>
              )}

              {/* Quantity + Primary Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between border border-[#E4DCD0] bg-white rounded-lg px-2 sm:w-32 h-11 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#5C524A] hover:text-[#1C1917]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 text-[#5C524A] hover:text-[#1C1917]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(perfume, activeSize.size, isSubscription, interval, true, quantity)}
                  className="flex-1 h-11 rounded-lg bg-[#8C4A52] hover:bg-[#733940] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Bag</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onBuyNow(perfume, activeSize.size, isSubscription, interval, quantity)}
                  className="flex-1 h-11 rounded-lg bg-[#1C1917] hover:bg-[#292524] text-[#FAF7F2] text-sm font-medium transition-colors"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(perfume.id)}
                  className="h-11 px-4 rounded-lg border border-[#E4DCD0] bg-white hover:border-[#8C4A52] text-[#1C1917] inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? "fill-[#8C4A52] text-[#8C4A52]" : ""}`} />
                  <span>{isWishlisted ? "Saved" : "Save"}</span>
                </button>
                <button
                  type="button"
                  onClick={onCopyLink}
                  className="h-11 w-11 rounded-lg border border-[#E4DCD0] bg-white hover:border-[#8C4A52] text-[#1C1917] inline-flex items-center justify-center transition-colors"
                  aria-label="Copy link"
                  title="Copy link"
                >
                  <Link2 className="h-4 w-4" />
                </button>
              </div>

              {/* Add-on upsell */}
              <div className="bg-[#F2EDE5] border border-[#E4DCD0] rounded-xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#1C1917]">Glass Wand Applicator</p>
                  <p className="text-xs text-[#5C524A] mt-0.5 tabular-nums">
                    Precision crystal dipstick · {formatPrice(220, currency)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onAddAccessory}
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#E4DCD0] hover:border-[#1C1917] text-xs font-medium text-[#1C1917] whitespace-nowrap shrink-0 transition-colors"
                >
                  Add
                </button>
              </div>

              {/* Specs & Assurance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#5C524A] pt-2">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#8C4A52] shrink-0 mt-0.5" />
                  <span>Alcohol-free pure oil attars with sealed boutique authenticity.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Truck className="h-4 w-4 text-[#8C4A52] shrink-0 mt-0.5" />
                  <span>Next-day Dhaka delivery. Free over {formatPrice(3000, currency)}.</span>
                </div>
              </div>
              <p className="text-xs text-[#786D64] border-t border-[#E4DCD0] pt-3">
                <strong className="text-[#1C1917]">Projection:</strong> {perfume.projection} ·{" "}
                <strong className="text-[#1C1917]">Occasion:</strong> {perfume.occasion}
              </p>
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="border-t border-[#E4DCD0] pt-8 space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">You may also like</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((rp) => {
                  const rImg = getProductImage(rp.id);
                  return (
                    <button
                      key={rp.id}
                      type="button"
                      onClick={() => onSelectRelated(rp)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E4DCD0] hover:border-[#8C4A52]/40 transition-colors text-left"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F2EDE5] shrink-0 flex items-center justify-center">
                        {rImg ? (
                          <img src={rImg} alt={rp.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-12 h-14 flex items-center justify-center">
                            <PerfumeBottle perfumeId={rp.id} name={rp.name} collection={rp.collection} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#786D64] truncate">{rp.collection}</p>
                        <p className="font-serif text-base font-semibold text-[#1C1917] truncate">{rp.name}</p>
                        <p className="text-xs font-medium text-[#8C4A52] tabular-nums">
                          From {formatPrice(rp.sizes[0].price, currency)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="border-t border-[#E4DCD0] pt-8">
            <ReviewsSection
              productId={perfume.id}
              reviews={reviews}
              currentUser={currentUser}
              onAddReview={onAddReview}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
