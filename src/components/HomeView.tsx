import React from "react";
import { ArrowRight, ShieldCheck, Clock, Truck, Banknote } from "lucide-react";
import { AppView, CurrencyCode, Perfume } from "../types";
import { HERO_IMAGE, STORY_IMAGE, getProductImage } from "../lib/media";
import ProductCard from "./ProductCard";

interface HomeViewProps {
  catalog: Perfume[];
  catalogLoading: boolean;
  currency: CurrencyCode;
  wishlistIds: string[];
  onAddToCart: (perfume: Perfume, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewProduct: (perfume: Perfume) => void;
  onNavigate: (tab: AppView) => void;
  onBrowseCollection: (collection: string) => void;
  onOpenQuiz: () => void;
}

const FEATURED_COLLECTIONS = [
  { tag: "Oud", title: "Oud", desc: "Aged Cambodian & Indian agarwood" },
  { tag: "Arabic", title: "Arabic", desc: "Saffron, amber & frankincense" },
  { tag: "Floral", title: "Floral", desc: "Damask rose & white jasmine" },
  { tag: "Fresh", title: "Fresh", desc: "Sea salt, bergamot & vetiver" },
];

export default function HomeView({
  catalog,
  catalogLoading,
  currency,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onViewProduct,
  onNavigate,
  onBrowseCollection,
  onOpenQuiz,
}: HomeViewProps) {
  // Prioritize the 4 studio-photographed flagship bottles for the homepage row
  const flagshipIds = ["royal-oud", "imperial-rose", "amiri-oud", "ocean-fresh"];
  const featured = flagshipIds
    .map((id) => catalog.find((p) => p.id === id))
    .filter((p): p is Perfume => Boolean(p));
  const displayProducts = featured.length === 4 ? featured : catalog.slice(0, 4);

  return (
    <div>
      {/* 1. Storefront Campaign Hero */}
      <section className="relative bg-[#EDE6DC] overflow-hidden border-b border-[#E4DCD0]">
        <div className="max-w-7xl mx-auto relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[460px] lg:min-h-[530px]">
            {/* Left Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative z-10 order-2 lg:order-1">
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C4A52] font-semibold">
                Dhaka Atelier · Pure Attar &amp; Eau de Parfum
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#1C1917] leading-[1.08] tracking-tight mt-3">
                The art of invisible luxury.
              </h1>
              <p className="text-sm sm:text-base text-[#5C524A] leading-relaxed mt-5 max-w-md">
                Concentrated oil attars and master-blended sprays crafted from genuine Cambodian oud, Taif rose, and Persian saffron — lasting up to 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() => onNavigate("shop")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors whitespace-nowrap w-full sm:w-auto"
                >
                  <span>Shop Fragrances</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#1C1917]/25 hover:border-[#1C1917] text-[#1C1917] text-sm font-medium transition-colors whitespace-nowrap w-full sm:w-auto"
                >
                  <span>Take the Scent Quiz</span>
                </button>
              </div>
            </div>

            {/* Right Full-Height Campaign Photo */}
            <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-full order-1 lg:order-2 overflow-hidden">
              <img
                src={HERO_IMAGE}
                alt="Zain Perfume faceted crystal flacons on warm travertine stone with agarwood, rose petals, and saffron"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
              />
              <div
                className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#EDE6DC] to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Slim Horizontal Trust Line */}
      <section className="border-b border-[#E4DCD0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-5 text-xs sm:text-sm text-[#5C524A]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-[#8C4A52] shrink-0" />
            <span>100% pure undiluted oils</span>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-4 w-4 text-[#8C4A52] shrink-0" />
            <span>10–24 hour longevity</span>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-4 w-4 text-[#8C4A52] shrink-0" />
            <span>Next-day Dhaka delivery</span>
          </div>
          <div className="flex items-center gap-3">
            <Banknote className="h-4 w-4 text-[#8C4A52] shrink-0" />
            <span>Cash on delivery available</span>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DCD0] pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
              Signature Edit
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
              Most-loved fragrances
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("shop")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8C4A52] hover:text-[#1C1917] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>View all {catalog.length || 8} fragrances</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {catalogLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white border border-[#E4DCD0] rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-[#F2EDE5]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-[#F2EDE5] rounded w-1/2" />
                  <div className="h-5 bg-[#F2EDE5] rounded w-3/4" />
                  <div className="h-8 bg-[#F2EDE5] rounded w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((perfume) => (
              <ProductCard
                key={perfume.id}
                perfume={perfume}
                currency={currency}
                isWishlisted={wishlistIds.includes(perfume.id)}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                onViewDetails={onViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. Editorial Story & Craftsmanship Split */}
      <section className="bg-[#F2EDE5] border-y border-[#E4DCD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#E4DCD0]">
                <img
                  src={STORY_IMAGE}
                  alt="Master perfumer hand-blending aged oud, rosebuds, and saffron oils in the atelier"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5 lg:pl-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[#8C4A52] font-semibold">
                Our Craft
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
                Distilled slowly, bottled by hand in Dhaka.
              </h2>
              <p className="text-sm sm:text-base text-[#5C524A] leading-relaxed max-w-prose">
                Every bottle begins with direct-sourced botanical oils from family distilleries in Cambodia, Taif, and Spain. Free from harsh synthetic fillers, each batch rests in amber glass until its top, heart, and base notes marry into an unmistakable trail.
              </p>
              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#DCD2C4]">
                <div>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums">5</p>
                  <p className="text-xs text-[#5C524A] mt-0.5">Bottle sizes</p>
                </div>
                <div>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums">24h</p>
                  <p className="text-xs text-[#5C524A] mt-0.5">Peak longevity</p>
                </div>
                <div>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] tabular-nums">4.9</p>
                  <p className="text-xs text-[#5C524A] mt-0.5">Client rating</p>
                </div>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate("about")}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:text-[#8C4A52] transition-colors underline underline-offset-4"
                >
                  <span>Read our story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Curated Collection Entry Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DCD0] pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
              By Family
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
              Explore collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("collections")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8C4A52] hover:text-[#1C1917] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>All collections</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_COLLECTIONS.map((col) => {
            const sampleProduct = catalog.find((p) =>
              p.collection.toLowerCase().includes(col.tag.toLowerCase())
            );
            const img = sampleProduct ? getProductImage(sampleProduct.id) : null;
            return (
              <button
                key={col.tag}
                type="button"
                onClick={() => onBrowseCollection(col.tag)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#292524] text-left"
              >
                {img ? (
                  <img
                    src={img}
                    alt={`${col.title} collection`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#3E3530] to-[#1C1917]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-[#1C1917]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF7F2]">
                  <h3 className="font-serif text-2xl font-semibold leading-none">{col.title}</h3>
                  <p className="text-xs text-[#E4DCD0] mt-1.5">{col.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
