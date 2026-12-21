import React, { useEffect, useRef, useState } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { CurrencyCode, Perfume } from "../types";
import { formatPrice, getStartingPrice } from "../lib/commerce";
import { BOTTLE_CARD_TONE, getProductImage } from "../lib/media";
import PerfumeBottle from "./PerfumeBottle";

interface SearchOverlayProps {
  catalog: Perfume[];
  currency: CurrencyCode;
  onSelectProduct: (perfume: Perfume) => void;
  onSearchAll: (query: string) => void;
  onClose: () => void;
}

export default function SearchOverlay({
  catalog,
  currency,
  onSelectProduct,
  onSearchAll,
  onClose,
}: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const matches = q
    ? catalog.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q) ||
          p.notes.top.toLowerCase().includes(q) ||
          p.notes.middle.toLowerCase().includes(q) ||
          p.notes.Base.toLowerCase().includes(q) ||
          p.vibe.toLowerCase().includes(q)
      )
    : catalog.slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/40 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search fragrances"
    >
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#FAF7F2] border border-[#E4DCD0] rounded-2xl shadow-xl overflow-hidden"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchAll(query);
            onClose();
          }}
          className="flex items-center gap-3 px-5 py-4 border-b border-[#E4DCD0] bg-white"
        >
          <Search className="h-5 w-5 text-[#786D64] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by fragrance name, oud, rose, saffron, musk..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#1C1917] placeholder-[#8A7E74] focus:outline-none"
            aria-label="Search fragrances by name or note"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-[#786D64] hover:text-[#1C1917] px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#5C524A] hover:text-[#1C1917] rounded-md"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </form>

        <div className="p-5 max-h-[60vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#786D64]">
              {q ? `${matches.length} matching fragrances` : "Popular fragrances"}
            </span>
            {q && matches.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSearchAll(query);
                  onClose();
                }}
                className="text-xs font-medium text-[#8C4A52] hover:underline flex items-center gap-1"
              >
                <span>View all in Shop</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>

          {matches.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-[#1C1917] font-medium">No fragrances match &ldquo;{query}&rdquo;</p>
              <p className="text-xs text-[#786D64]">Try searching for Oud, Rose, Saffron, Sandalwood, or Vetiver.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matches.map((p) => {
                const img = getProductImage(p.id);
                const tone = BOTTLE_CARD_TONE[p.id] ?? BOTTLE_CARD_TONE.default;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(p);
                      onClose();
                    }}
                    className="flex items-center gap-3.5 p-2.5 rounded-xl bg-white border border-[#E4DCD0] hover:border-[#8C4A52]/40 transition-colors text-left"
                  >
                    <div className={`w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-gradient-to-br ${tone} flex items-center justify-center`}>
                      {img ? (
                        <img src={img} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-12 h-14 flex items-center justify-center">
                          <PerfumeBottle perfumeId={p.id} name={p.name} collection={p.collection} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-[#786D64] truncate">{p.collection}</p>
                      <p className="font-serif text-base font-semibold text-[#1C1917] truncate">{p.name}</p>
                      <p className="text-xs font-medium text-[#8C4A52] tabular-nums mt-0.5">
                        From {formatPrice(getStartingPrice(p), currency)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick note shortcuts */}
          <div className="mt-5 pt-4 border-t border-[#E4DCD0] flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#786D64] mr-1">Popular notes:</span>
            {["Oud", "Rose", "Saffron", "Musk", "Sandalwood", "Bergamot"].map((note) => (
              <button
                key={note}
                type="button"
                onClick={() => setQuery(note)}
                className="text-xs px-3 py-1 rounded-md bg-[#F2EDE5] hover:bg-[#E4DCD0] text-[#1C1917] transition-colors"
              >
                {note}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
