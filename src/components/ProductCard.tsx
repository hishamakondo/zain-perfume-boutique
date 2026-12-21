import React, { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { CurrencyCode, Perfume } from "../types";
import { formatPrice, getDiscountPercent, getProductKicker } from "../lib/commerce";
import { BOTTLE_CARD_TONE, getProductImage } from "../lib/media";
import PerfumeBottle from "./PerfumeBottle";

interface ProductCardProps {
  perfume: Perfume;
  currency: CurrencyCode;
  isWishlisted: boolean;
  onAddToCart: (perfume: Perfume, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewDetails: (perfume: Perfume) => void;
}

export default function ProductCard({
  perfume,
  currency,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
  onViewDetails,
}: ProductCardProps) {
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  const activeSize = perfume.sizes[selectedSizeIndex] ?? perfume.sizes[0];
  const imgUrl = getProductImage(perfume.id);
  const tone = BOTTLE_CARD_TONE[perfume.id] ?? BOTTLE_CARD_TONE.default;
  const discountPct = getDiscountPercent(perfume.id);
  const originalPrice = discountPct > 0 ? Math.round(activeSize.price / (1 - discountPct / 100)) : activeSize.price;

  return (
    <article
      className="group bg-white border border-[#E4DCD0] rounded-xl overflow-hidden flex flex-col h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(28,25,23,0.06)]"
      data-testid={`product-card-${perfume.id}`}
    >
      {/* Image Frame (4:3 uniform aspect ratio) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EDE5]">
        <button
          type="button"
          onClick={() => onViewDetails(perfume)}
          className="w-full h-full block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8C4A52]"
          aria-label={`View details for ${perfume.name}`}
        >
          {imgUrl && !imgError ? (
            <img
              src={imgUrl}
              alt={`${perfume.name} fragrance bottle`}
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${tone} flex items-center justify-center p-6`}>
              <div className="w-32 sm:w-36 transition-transform duration-500 group-hover:scale-105">
                <PerfumeBottle perfumeId={perfume.id} name={perfume.name} collection={perfume.collection} />
              </div>
            </div>
          )}
        </button>

        {/* Single subtle text tag max (zero pill clusters) */}
        {discountPct > 0 && (
          <span className="absolute top-3 left-3 text-[11px] font-medium text-[#1C1917] bg-[#FAF7F2]/92 px-2 py-0.5 rounded-sm tracking-wide">
            Save {discountPct}%
          </span>
        )}

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(perfume.id)}
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-[#FAF7F2]/90 hover:bg-white text-[#1C1917] flex items-center justify-center transition-colors shadow-sm"
          aria-label={isWishlisted ? `Remove ${perfume.name} from wishlist` : `Save ${perfume.name} to wishlist`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-[#8C4A52] text-[#8C4A52]" : ""}`} strokeWidth={1.75} />
        </button>
      </div>

      {/* Product Metadata & Actions */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#786D64] font-medium">
            {getProductKicker(perfume)}
          </p>

          <button
            type="button"
            onClick={() => onViewDetails(perfume)}
            className="text-left mt-1 block w-full"
          >
            <h3 className="font-serif text-xl font-semibold text-[#1C1917] group-hover:text-[#8C4A52] transition-colors leading-snug">
              {perfume.name}
            </h3>
          </button>

          <p className="text-xs text-[#5C524A] mt-1 line-clamp-1">
            {perfume.notes.top.split(",").slice(0, 2).join(" · ")}
          </p>
        </div>

        <div className="space-y-3 pt-3 border-t border-[#F2EDE5]">
          {/* Compact size selector */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Select size for ${perfume.name}`}>
            {perfume.sizes.map((s, idx) => (
              <button
                key={s.size}
                type="button"
                onClick={() => setSelectedSizeIndex(idx)}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  idx === selectedSizeIndex
                    ? "bg-[#1C1917] text-[#FAF7F2]"
                    : "bg-[#F2EDE5] text-[#5C524A] hover:bg-[#E4DCD0] hover:text-[#1C1917]"
                }`}
                aria-pressed={idx === selectedSizeIndex}
              >
                {s.size.replace(" Spray", "")}
              </button>
            ))}
          </div>

          {/* Price + Add to Bag baseline row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="text-base font-semibold text-[#1C1917] tabular-nums">
                {formatPrice(activeSize.price, currency)}
              </span>
              {discountPct > 0 && (
                <span className="text-xs text-[#786D64] line-through tabular-nums">
                  {formatPrice(originalPrice, currency)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onAddToCart(perfume, activeSize.size)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#8C4A52] hover:bg-[#733940] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              aria-label={`Add ${perfume.name} ${activeSize.size} to bag`}
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
