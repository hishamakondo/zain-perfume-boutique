import React, { useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { CatalogFilters, CurrencyCode, Perfume, SortOption } from "../types";
import { filterAndSortCatalog, formatPrice, getUniqueCollections } from "../lib/commerce";
import ProductCard from "./ProductCard";

interface CatalogViewProps {
  catalog: Perfume[];
  catalogLoading: boolean;
  currency: CurrencyCode;
  filters: CatalogFilters;
  onFiltersChange: (next: CatalogFilters) => void;
  onResetFilters: () => void;
  wishlistIds: string[];
  recentlyViewed: string[];
  onAddToCart: (perfume: Perfume, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewProduct: (perfume: Perfume) => void;
}

export default function CatalogView({
  catalog,
  catalogLoading,
  currency,
  filters,
  onFiltersChange,
  onResetFilters,
  wishlistIds,
  recentlyViewed,
  onAddToCart,
  onToggleWishlist,
  onViewProduct,
}: CatalogViewProps) {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const collections = ["All", ...getUniqueCollections(catalog)];
  const results = filterAndSortCatalog(catalog, filters);

  const activeFilterCount = [
    filters.query.trim().length > 0,
    filters.collection !== "All",
    filters.gender !== "All",
    filters.lasting !== "All",
    filters.format !== "All",
    filters.maxPrice !== null,
  ].filter(Boolean).length;

  const update = <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4DCD0] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
            The Boutique
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            All Fragrances
          </h1>
        </div>
        <p className="text-sm text-[#5C524A] tabular-nums">
          Showing {results.length} of {catalog.length} fragrances
        </p>
      </div>

      {/* Collection Segmented Bar + Search & Sort Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Interactive Collection Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by collection">
            {collections.map((col) => {
              const active = filters.collection === col;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => update("collection", col)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#1C1917] text-[#FAF7F2]"
                      : "bg-[#F2EDE5] text-[#5C524A] hover:bg-[#E4DCD0] hover:text-[#1C1917]"
                  }`}
                  aria-pressed={active}
                >
                  {col}
                </button>
              );
            })}
          </div>

          {/* Search + Sort + Mobile Filter Toggle */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 min-w-[180px]">
              <Search className="h-4 w-4 text-[#786D64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="catalog-search-input" className="sr-only">
                Search fragrances
              </label>
              <input
                id="catalog-search-input"
                type="text"
                value={filters.query}
                onChange={(e) => update("query", e.target.value)}
                placeholder="Search note or name..."
                className="w-full bg-white border border-[#E4DCD0] focus:border-[#8C4A52] rounded-lg pl-9 pr-3 py-2 text-sm text-[#1C1917] placeholder-[#8A7E74] focus:outline-none"
              />
            </div>

            <div className="relative">
              <label htmlFor="catalog-sort-select" className="sr-only">
                Sort fragrances
              </label>
              <select
                id="catalog-sort-select"
                value={filters.sortBy}
                onChange={(e) => update("sortBy", e.target.value as SortOption)}
                className="appearance-none bg-white border border-[#E4DCD0] focus:border-[#8C4A52] rounded-lg pl-3 pr-9 py-2 text-sm text-[#1C1917] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="longevity">Longest Lasting</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
              <ChevronDown className="h-4 w-4 text-[#786D64] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E4DCD0] text-sm font-medium text-[#1C1917]"
              aria-expanded={showMobileFilters}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>
          </div>
        </div>

        {/* Secondary Attribute Filters Row (Desktop always shown, mobile toggleable) */}
        <div
          className={`${
            showMobileFilters ? "grid" : "hidden lg:grid"
          } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-[#F2EDE5] border border-[#E4DCD0] rounded-xl`}
        >
          <div className="space-y-1.5">
            <label htmlFor="filter-gender" className="text-xs font-medium text-[#5C524A] block">
              Orientation
            </label>
            <div className="relative">
              <select
                id="filter-gender"
                value={filters.gender}
                onChange={(e) => update("gender", e.target.value)}
                className="appearance-none w-full bg-white border border-[#E4DCD0] rounded-lg pl-3 pr-9 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52] cursor-pointer"
              >
                <option value="All">All orientations</option>
                <option value="Unisex">Unisex only</option>
                <option value="Men">Men &amp; Unisex</option>
                <option value="Women">Women &amp; Unisex</option>
              </select>
              <ChevronDown className="h-4 w-4 text-[#786D64] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-format" className="text-xs font-medium text-[#5C524A] block">
              Format
            </label>
            <div className="relative">
              <select
                id="filter-format"
                value={filters.format}
                onChange={(e) => update("format", e.target.value)}
                className="appearance-none w-full bg-white border border-[#E4DCD0] rounded-lg pl-3 pr-9 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52] cursor-pointer"
              >
                <option value="All">Attar Oil &amp; Spray</option>
                <option value="Attar">Pure Oil Attar</option>
                <option value="Spray">Eau de Parfum Spray</option>
              </select>
              <ChevronDown className="h-4 w-4 text-[#786D64] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-lasting" className="text-xs font-medium text-[#5C524A] block">
              Longevity
            </label>
            <div className="relative">
              <select
                id="filter-lasting"
                value={filters.lasting}
                onChange={(e) => update("lasting", e.target.value)}
                className="appearance-none w-full bg-white border border-[#E4DCD0] rounded-lg pl-3 pr-9 py-2 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52] cursor-pointer"
              >
                <option value="All">Any duration</option>
                <option value="12-24h">12–24 Hours</option>
                <option value="10-12h">10–12 Hours</option>
                <option value="6-8h">6–8 Hours</option>
              </select>
              <ChevronDown className="h-4 w-4 text-[#786D64] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5C524A]">
              <label htmlFor="filter-max-price">Starting price under</label>
              <span className="tabular-nums text-[#1C1917]">
                {filters.maxPrice === null ? "Any" : formatPrice(filters.maxPrice, currency)}
              </span>
            </div>
            <input
              id="filter-max-price"
              type="range"
              min={750}
              max={2000}
              step={50}
              value={filters.maxPrice ?? 2000}
              onChange={(e) => {
                const v = Number(e.target.value);
                update("maxPrice", v >= 2000 ? null : v);
              }}
              className="w-full accent-[#8C4A52] mt-2 cursor-pointer"
            />
          </div>
        </div>

        {/* Active filter clear bar */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#786D64]">Active filters:</span>
            {filters.query.trim() && (
              <button
                type="button"
                onClick={() => update("query", "")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4DCD0] text-[#1C1917] hover:border-[#8C4A52]"
              >
                <span>&ldquo;{filters.query}&rdquo;</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.collection !== "All" && (
              <button
                type="button"
                onClick={() => update("collection", "All")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4DCD0] text-[#1C1917] hover:border-[#8C4A52]"
              >
                <span>{filters.collection}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.gender !== "All" && (
              <button
                type="button"
                onClick={() => update("gender", "All")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4DCD0] text-[#1C1917] hover:border-[#8C4A52]"
              >
                <span>{filters.gender}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.format !== "All" && (
              <button
                type="button"
                onClick={() => update("format", "All")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4DCD0] text-[#1C1917] hover:border-[#8C4A52]"
              >
                <span>{filters.format}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.lasting !== "All" && (
              <button
                type="button"
                onClick={() => update("lasting", "All")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4DCD0] text-[#1C1917] hover:border-[#8C4A52]"
              >
                <span>{filters.lasting}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.maxPrice !== null && (
              <button
                type="button"
                onClick={() => update("maxPrice", null)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4DCD0] text-[#1C1917] hover:border-[#8C4A52]"
              >
                <span>Max {formatPrice(filters.maxPrice, currency)}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[#8C4A52] hover:underline font-medium ml-1"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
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
      ) : results.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[#E4DCD0] rounded-2xl space-y-3 px-4">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            No matching fragrances found
          </h2>
          <p className="text-sm text-[#5C524A]">
            Try broadening your search or resetting your active filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 px-5 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-xs font-medium transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {results.map((perfume) => (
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

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="pt-10 border-t border-[#E4DCD0] space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">Recently viewed</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recentlyViewed
              .map((id) => catalog.find((p) => p.id === id))
              .filter((p): p is Perfume => Boolean(p))
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onViewProduct(p)}
                  className="bg-white border border-[#E4DCD0] hover:border-[#8C4A52]/40 rounded-xl p-4 text-left transition-colors"
                >
                  <p className="text-[11px] text-[#786D64]">{p.collection}</p>
                  <p className="font-serif text-base font-semibold text-[#1C1917] mt-0.5 truncate">{p.name}</p>
                  <p className="text-xs font-medium text-[#8C4A52] tabular-nums mt-2">
                    From {formatPrice(p.sizes[0].price, currency)}
                  </p>
                </button>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
