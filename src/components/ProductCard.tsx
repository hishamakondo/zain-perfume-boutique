import React, { useState } from "react";
import { Star, Heart, Shield, Award, Clock, ShoppingBag, Eye, Percent, ArrowRight, Plus } from "lucide-react";
import { Perfume, User } from "../types";
import { motion } from "motion/react";
import PerfumeBottle from "./PerfumeBottle";

interface ProductCardProps {
  key?: string | number;
  perfume: Perfume;
  currentUser: User | null;
  onAddToCart: (perfume: Perfume, size: string) => void;
  onBuyNow: (perfume: Perfume, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewDetails: (perfume: Perfume) => void;
}

export default function ProductCard({
  perfume,
  currentUser,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onViewDetails,
}: ProductCardProps) {
  // Direct comparative selector for bottle sizes inside the card!
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);

  const activeSize = perfume.sizes[selectedSizeIndex];
  const isWishlisted = currentUser?.wishlist.includes(perfume.id) || false;

  // Custom badges based on perfume types
  const getBadge = () => {
    if (perfume.id === "royal-oud" || perfume.id === "amiri-oud") {
      return { text: "Best Seller", bg: "bg-gradient-to-r from-amber-600 to-amber-900 border-amber-400/40 text-amber-400" };
    }
    if (perfume.id === "midnight-musk" || perfume.id === "jasmine-velvet") {
      return { text: "Premium Edition", bg: "bg-[#241C18] border-amber-500/50 text-amber-500 shadow-[0_0_10px_rgba(232,180,166,0.25)]" };
    }
    if (perfume.id === "imperial-rose" || perfume.id === "ocean-fresh") {
      return { text: "New Arrival", bg: "bg-stone-900 border-stone-700 text-stone-300" };
    }
    return null;
  };

  const badge = getBadge();

  // Discount representing luxury seasonal offers
  const hasDiscount = perfume.id === "amiri-oud" || perfume.id === "royal-oud";
  const originalPrice = hasDiscount ? Math.round(activeSize.price * 1.2) : activeSize.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-b from-stone-950 to-stone-900 border border-amber-400/10 rounded-xl overflow-hidden hover:border-amber-400/30 transition-all duration-500 flex flex-col group h-full relative"
      id={`product-card-${perfume.id}`}
    >
      {/* Absolute Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 items-start">
        {badge && (
          <span className={`text-[9px] uppercase tracking-widest font-semibold px-2.5 py-1 rounded border ${badge.bg}`}>
            {badge.text}
          </span>
        )}
        {hasDiscount && (
          <span className="text-[9px] bg-red-950 text-red-300 border border-red-500/30 px-2 py-1 rounded uppercase tracking-widest font-semibold flex items-center gap-1">
            <Percent className="h-2.5 w-2.5" />
            <span>Save 20%</span>
          </span>
        )}
      </div>

      {/* Social Proof */}
      {perfume.collection === "Oud Collection" && (
        <div className="absolute bottom-3 left-4 z-10">
          <span className="text-[7px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-400/20 px-2 py-0.5 rounded-full">Trending in Dhaka</span>
        </div>
      )}

      {/* Wishlist Button */}
      <button
        onClick={() => onToggleWishlist(perfume.id)}
        className="absolute top-12 right-4 z-10 h-8 w-8 rounded-full bg-[#241C18]/55 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-red-500 hover:border-red-500/30 transition-all duration-300"
        aria-label="Add to Wishlist"
        id={`wishlist-btn-${perfume.id}`}
      >
        <Heart className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
      </button>

      {/* Quick-Add Button */}
      <button
        onClick={(e) => { e.stopPropagation(); onAddToCart(perfume, perfume.sizes[0].size); }}
        className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-[#B76E79] hover:bg-[#a05a64] text-white rounded-full h-8 w-8 flex items-center justify-center shadow-lg"
        title={`Quick add ${perfume.sizes[0].size} to cart`}
        aria-label={`Quick add ${perfume.name}`}
      >
        <Plus className="h-4 w-4" />
      </button>

      {/* Image & Visual Render Box */}
      <div className="p-6 pb-2 bg-stone-950 flex flex-col items-center justify-center relative overflow-hidden min-h-[220px]">
        {/* Soft Golden radial glow behind */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-32 w-32 rounded-full bg-amber-500/5 blur-3xl group-hover:bg-amber-500/10 transition-all duration-500" />

        {/* Beautiful high-fidelity perfume bottle representation */}
        <div className="relative w-full flex items-center justify-center transform group-hover:scale-105 transition-transform duration-500 py-2">
          <PerfumeBottle perfumeId={perfume.id} name={perfume.name} collection={perfume.collection} />
        </div>

        {/* Dynamic Glassmorphic Size Overlay inside image area */}
        <div className="absolute bottom-2 left-3 right-3 flex justify-between items-center bg-[#241C18]/45 backdrop-blur-sm border border-stone-900 px-3 py-1.5 rounded-lg">
          <span className="text-[10px] font-mono text-stone-400 uppercase">Selected Fluid:</span>
          <span className="text-[10px] font-bold text-amber-400">{activeSize.size} - {activeSize.type}</span>
        </div>
      </div>

      {/* Product Information */}
      <div className="p-5 pt-4 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Collection & Rating Row */}
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-stone-500">
            <span>{perfume.collection}</span>
            <div className="flex items-center gap-0.5 text-amber-400">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-stone-300">4.9</span>
            </div>
          </div>

          {/* Name */}
          <h3 className="font-serif text-lg text-amber-100 font-medium tracking-wide mt-1 group-hover:text-amber-500 transition-colors">
            {perfume.name}
          </h3>

          <p className="text-xs text-stone-400 mt-1 line-clamp-1 italic">
            &ldquo;{perfume.vibe}&rdquo;
          </p>

          {/* Guaranteed Lasting Duration Prominently Displayed */}
          <div className="mt-3 bg-stone-950 border border-stone-900/60 p-2.5 rounded-lg flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono text-[11px] text-amber-100/90 font-medium">
                Lasting: {perfume.lastingText}
              </span>
            </div>
            {/* Prominent stars indicator */}
            <div className="flex text-amber-500 font-semibold text-xs tracking-wide">
              {perfume.lasting.split(" ")[0]}
            </div>
          </div>

          {/* Bottle Size Comparison Selector */}
          <div className="mt-4">
            <span className="text-[10px] uppercase font-mono text-stone-500 tracking-wider block mb-1.5">
              Compare & Select Bottle Size:
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {perfume.sizes.map((s, idx) => (
                <button
                  key={s.size}
                  onClick={() => setSelectedSizeIndex(idx)}
                  className={`py-1 text-center rounded text-[10px] font-mono border transition-all duration-300 ${
                    selectedSizeIndex === idx
                      ? "bg-gradient-to-br from-amber-950/50 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_10px_rgba(201,123,118,0.15)] font-bold"
                      : "bg-stone-900/30 border-stone-800/80 text-stone-400 hover:border-amber-400/40 hover:text-amber-100"
                  }`}
                  title={`${s.size} - ${s.type} (৳${s.price})`}
                  id={`size-btn-${perfume.id}-${s.size}`}
                >
                  {s.size}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          {/* Price & Stock Row */}
          <div className="flex items-center justify-between border-t border-stone-900 pt-3">
            <div>
              <span className="text-[10px] uppercase font-mono text-stone-500 block">Imperial Price</span>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-serif font-semibold text-amber-400">৳${activeSize.price}</span>
                {hasDiscount && (
                  <span className="text-xs text-stone-500 line-through">৳${originalPrice}</span>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono text-stone-500 block">Stock Status</span>
              <span className="text-xs text-green-500 font-medium">✓ In Boutique</span>
            </div>
          </div>

          {/* Cart & Purchase buttons */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={() => onAddToCart(perfume, activeSize.size)}
              className="py-2.5 rounded-full border border-amber-400/30 hover:border-amber-400 hover:bg-amber-950/20 text-amber-400 text-[10px] uppercase tracking-widest font-semibold flex items-center justify-center space-x-1 transition-all duration-300"
              id={`add-to-cart-${perfume.id}`}
            >
              <ShoppingBag className="h-3 w-3" />
              <span>Add to Cart</span>
            </button>
            <button
              onClick={() => onBuyNow(perfume, activeSize.size)}
              className="py-2.5 rounded-full bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] hover:brightness-110 text-[#2A231B] text-[10px] uppercase tracking-widest font-bold flex items-center justify-center transition-all duration-300 shadow-[0_4px_12px_rgba(201,123,118,0.15)]"
              id={`buy-now-${perfume.id}`}
            >
              Buy Now
            </button>
          </div>

          {/* Quick specs view */}
          <button
            onClick={() => onViewDetails(perfume)}
            className="w-full text-center mt-3 text-stone-500 hover:text-amber-400 text-[10px] uppercase tracking-wider font-mono flex items-center justify-center gap-1 transition-colors"
            id={`view-details-${perfume.id}`}
          >
            <Eye className="h-3 w-3" />
            <span>View Notes & Specs Details</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
