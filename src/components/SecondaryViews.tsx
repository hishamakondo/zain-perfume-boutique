import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Heart,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { CurrencyCode, Order, Perfume } from "../types";
import { ORDER_STEPS, formatPrice, getOrderStepIndex } from "../lib/commerce";
import { STORY_IMAGE, getProductImage } from "../lib/media";
import ProductCard from "./ProductCard";

/* ------------------------------------------------------------------ */
/* Collections View                                                    */
/* ------------------------------------------------------------------ */

export function CollectionsView({
  catalog,
  onBrowseCollection,
}: {
  catalog: Perfume[];
  onBrowseCollection: (collection: string) => void;
}) {
  const families = [
    {
      tag: "Oud",
      name: "Oud Collection",
      desc: "Aged Cambodian and Dehn El Oud oils with smoky depth and 12–24 hour presence.",
    },
    {
      tag: "Arabic",
      name: "Arabic Collection",
      desc: "Heritage blends anchored in Persian saffron, frankincense, amber, and warm spice.",
    },
    {
      tag: "Floral",
      name: "Floral Collection",
      desc: "Luminous Damask and Taif roses balanced with velvety Italian white jasmine.",
    },
    {
      tag: "Woody",
      name: "Woody Collection",
      desc: "Creamy Mysore sandalwood, virginian cedarwood, and dry papyrus clarity.",
    },
    {
      tag: "Fresh",
      name: "Fresh Collection",
      desc: "Crisp Calabrian grapefruit, marine sea salt, and cooling vetiver accents.",
    },
    {
      tag: "Premium",
      name: "Premium Collection",
      desc: "Velvety black musk, violet petals, and Madagascar vanilla orchid.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-xl">
        <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
          By Olfactory Family
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
          Signature Collections
        </h1>
        <p className="text-sm text-[#5C524A] mt-2 leading-relaxed">
          Explore our six fragrance families, each composed from concentrated natural essential oils.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {families.map((fam) => {
          const items = catalog.filter((p) =>
            p.collection.toLowerCase().includes(fam.tag.toLowerCase())
          );
          const sampleImg = items.map((p) => getProductImage(p.id)).find(Boolean) ?? null;
          return (
            <button
              key={fam.tag}
              type="button"
              onClick={() => onBrowseCollection(fam.tag)}
              className="group bg-white border border-[#E4DCD0] hover:border-[#8C4A52]/40 rounded-xl overflow-hidden text-left flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(28,25,23,0.06)]"
            >
              <div className="aspect-[16/10] w-full bg-[#F2EDE5] overflow-hidden relative">
                {sampleImg ? (
                  <img
                    src={sampleImg}
                    alt={fam.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#F3ECE4] to-[#E5D9CA] flex items-center justify-center">
                    <span className="font-serif text-4xl font-semibold text-[#8C4A52]/40">
                      {fam.tag}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#786D64] tabular-nums">
                    {items.length} {items.length === 1 ? "fragrance" : "fragrances"}
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917] group-hover:text-[#8C4A52] transition-colors mt-1">
                    {fam.name}
                  </h2>
                  <p className="text-xs text-[#5C524A] mt-1.5 leading-relaxed">{fam.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C4A52]">
                  <span>Explore family</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vault Offers View                                                   */
/* ------------------------------------------------------------------ */

export function OffersView({
  onApplyAndShop,
  onCopyCode,
}: {
  onApplyAndShop: (code: string) => void;
  onCopyCode: (code: string, label: string) => void;
}) {
  const offers = [
    {
      code: "ZAIN15",
      title: "15% off your order",
      desc: "Available on all pure oil attars and Eau de Parfum sprays with no minimum spend.",
    },
    {
      code: "FREESHIP",
      title: "Complimentary delivery",
      desc: "Free courier delivery anywhere inside Bangladesh on your next order.",
    },
    {
      code: "WELCOME50",
      title: "Private Vault 50%",
      desc: "Limited-time introductory privilege for new connoisseurs discovering the house.",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-xl">
        <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
          Boutique Privileges
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
          Current Offers
        </h1>
        <p className="text-sm text-[#5C524A] mt-2 leading-relaxed">
          Apply any privilege code below directly inside your shopping bag during checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {offers.map((offer) => (
          <div
            key={offer.code}
            className="bg-white border border-[#E4DCD0] rounded-xl p-6 flex flex-col justify-between gap-6"
          >
            <div className="space-y-2">
              <p className="font-mono text-xs font-semibold text-[#8C4A52] tracking-wider">
                {offer.code}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">{offer.title}</h2>
              <p className="text-xs text-[#5C524A] leading-relaxed">{offer.desc}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onApplyAndShop(offer.code)}
                className="w-full py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-xs font-medium transition-colors"
              >
                Apply &amp; shop
              </button>
              <button
                type="button"
                onClick={() => onCopyCode(offer.code, `Coupon ${offer.code}`)}
                className="w-full py-2 rounded-lg border border-[#E4DCD0] hover:border-[#1C1917] text-[#1C1917] text-xs font-medium transition-colors"
              >
                Copy code
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#F2EDE5] border border-[#E4DCD0] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-lg">
          <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Subscribe &amp; Save 10%
          </h3>
          <p className="text-sm text-[#5C524A]">
            Toggle subscription delivery on any fragrance in your bag for automatic 10% savings every 1, 2, or 3 months.
          </p>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#5C524A] shrink-0">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#8C4A52]" /> Pause anytime</span>
          <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-[#8C4A52]" /> Free over ৳3,000</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews Page View                                                   */
/* ------------------------------------------------------------------ */

export function ReviewsPageView({ onExplore }: { onExplore: () => void }) {
  const quotes = [
    {
      name: "S. Mahmud",
      location: "Gulshan, Dhaka",
      fragrance: "Royal Oud",
      quote:
        "The depth of Zain's Royal Oud is extraordinary. It settles into a smooth saffron and leather trail that lingered on my jacket for three days.",
    },
    {
      name: "Dr. Farah Ahmed",
      location: "Dhanmondi, Dhaka",
      fragrance: "Imperial Rose",
      quote:
        "My daily signature. Pink pepper and Damask rose feel luminous and gentle, lasting through long clinic hours without ever becoming heavy.",
    },
    {
      name: "A. Rahman",
      location: "Paris, France",
      fragrance: "Midnight Musk",
      quote:
        "Ordered international shipping to Paris. The packaging arrived sealed and spotless, and the black musk dry-down is remarkably refined.",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-xl">
        <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
          Client Voices
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
          Connoisseur Endorsements
        </h1>
        <p className="text-sm text-[#5C524A] mt-2 leading-relaxed">
          Impressions shared by clients in Dhaka and abroad. You can also post a review with photos on any fragrance page.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quotes.map((item) => (
          <figure
            key={item.name}
            className="bg-white border border-[#E4DCD0] rounded-xl p-6 flex flex-col justify-between gap-6"
          >
            <blockquote className="text-sm text-[#1C1917] leading-relaxed">
              &ldquo;{item.quote}&rdquo;
            </blockquote>
            <figcaption className="pt-4 border-t border-[#F2EDE5] space-y-0.5">
              <p className="font-serif text-base font-semibold text-[#1C1917]">{item.name}</p>
              <p className="text-xs text-[#786D64]">
                {item.location} · {item.fragrance}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      <button
        type="button"
        onClick={onExplore}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
      >
        <span>Browse fragrances &amp; leave a review</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* About View                                                          */
/* ------------------------------------------------------------------ */

export function AboutView({ onShop }: { onShop: () => void }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.14em] text-[#8C4A52] font-semibold">
            Our Story
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] leading-tight">
            The art of invisible luxury.
          </h1>
          <p className="text-sm sm:text-base text-[#5C524A] leading-relaxed">
            Zain Perfume was founded as a quiet counterpoint to mass-produced fragrances. We source pure Cambodian agarwood, Taif rose absolute, and Persian saffron directly from family distilleries, then hand-pour, seal, and pack every bottle in Aftabnagar, Dhaka.
          </p>
          <p className="text-sm sm:text-base text-[#5C524A] leading-relaxed">
            Whether you prefer a traditional 3ml oil attar or a 50ml Eau de Parfum spray, every formulation is anchored on slow-evaporating base notes designed to stay with you from morning through late evening.
          </p>
          <button
            type="button"
            onClick={onShop}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
          >
            <span>Explore the collection</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#E4DCD0]">
            <img
              src={STORY_IMAGE}
              alt="Inside the Zain Perfume blending atelier"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#E4DCD0]">
        {[
          {
            title: "Undiluted oils",
            desc: "Alcohol-free attars with no synthetic water fillers, ensuring clean projection close to the skin.",
          },
          {
            title: "Ethical sourcing",
            desc: "Long-standing partnerships with artisanal distillers across Cambodia, Saudi Arabia, France, and Spain.",
          },
          {
            title: "Hand-corked in Dhaka",
            desc: "Every order is freshly poured, inspected, and boxed at our Aftabnagar boutique before dispatch.",
          },
        ].map((pillar) => (
          <div key={pillar.title} className="bg-white border border-[#E4DCD0] rounded-xl p-6 space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">{pillar.title}</h2>
            <p className="text-sm text-[#5C524A] leading-relaxed">{pillar.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact & Order Tracker View                                        */
/* ------------------------------------------------------------------ */

export function ContactView({
  currency,
  trackingQuery,
  onTrackingQueryChange,
  onTrackSubmit,
  trackedOrder,
  trackingError,
}: {
  currency: CurrencyCode;
  trackingQuery: string;
  onTrackingQueryChange: (val: string) => void;
  onTrackSubmit: (e: React.FormEvent) => void;
  trackedOrder: Order | null;
  trackingError: string;
}) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSent(true);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-xl">
        <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
          Concierge &amp; Tracking
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
          Contact &amp; Track Order
        </h1>
      </div>

      {/* Order Tracker Card */}
      <section className="bg-white border border-[#E4DCD0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">Track your order</h2>
          <p className="text-xs text-[#5C524A] mt-1">
            Enter your Order ID (e.g. <span className="font-mono font-medium">ZP-84920</span>) or tracking number.
          </p>
        </div>

        <form onSubmit={onTrackSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <label htmlFor="order-tracker-input" className="sr-only">
            Order ID or tracking number
          </label>
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#786D64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="order-tracker-input"
              type="text"
              value={trackingQuery}
              onChange={(e) => onTrackingQueryChange(e.target.value)}
              placeholder="ZP-84920 or TRK-ZAIN-..."
              className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg pl-9 pr-3 py-2.5 text-sm font-mono text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors whitespace-nowrap"
          >
            Locate order
          </button>
        </form>

        {trackingError && <p className="text-sm text-red-700">{trackingError}</p>}

        {trackedOrder && (
          <div className="bg-[#FAF7F2] border border-[#E4DCD0] rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-mono font-semibold text-[#1C1917]">{trackedOrder.id}</p>
                <p className="text-xs text-[#786D64]">
                  Placed {new Date(trackedOrder.date).toLocaleDateString()} · {trackedOrder.trackingNumber}
                </p>
              </div>
              <span className="text-sm font-semibold text-[#8C4A52]">
                {trackedOrder.status}
              </span>
            </div>

            {/* Step Progress */}
            <div className="grid grid-cols-4 gap-2">
              {ORDER_STEPS.map((st, idx) => {
                const currentIdx = getOrderStepIndex(trackedOrder.status);
                const done = idx <= currentIdx;
                return (
                  <div key={st} className="space-y-1.5">
                    <div className={`h-1.5 rounded-full ${done ? "bg-[#8C4A52]" : "bg-[#E4DCD0]"}`} />
                    <p className={`text-[11px] font-medium ${done ? "text-[#1C1917]" : "text-[#786D64]"}`}>
                      {st}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E4DCD0] flex flex-wrap justify-between gap-3 text-xs text-[#5C524A]">
              <span>Recipient: <strong className="text-[#1C1917]">{trackedOrder.fullName}</strong></span>
              <span>Total: <strong className="text-[#1C1917] tabular-nums">{formatPrice(trackedOrder.totalAmount, currency)}</strong></span>
            </div>
          </div>
        )}
      </section>

      {/* Contact Details + Inquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-[#F2EDE5] border border-[#E4DCD0] rounded-2xl p-6 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">Aftabnagar Boutique</h2>
          <div className="space-y-4 text-sm text-[#5C524A]">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#8C4A52] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#1C1917]">Address</p>
                <p>House-9, Road-2, Sector-2, Block-D, Aftabnagar, Dhaka</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-[#8C4A52] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#1C1917]">Hours</p>
                <p>Saturday – Friday, 10:00 AM – 10:00 PM</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-[#8C4A52] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#1C1917]">WhatsApp Concierge</p>
                <a
                  href="https://wa.me/8801329563245"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#8C4A52] hover:underline"
                >
                  +880 1329-563245
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E4DCD0] rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">Send an inquiry</h2>
          {sent ? (
            <div className="p-6 bg-[#F5EBE9] border border-[#E8C8BD] rounded-xl text-center space-y-2">
              <Check className="h-7 w-7 text-[#8C4A52] mx-auto" />
              <p className="font-serif text-xl font-semibold text-[#1C1917]">Message received</p>
              <p className="text-xs text-[#5C524A]">
                Our concierge team will reply shortly via email or WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 text-xs font-medium text-[#8C4A52] underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="contact-name" className="text-xs font-medium text-[#1C1917] block">Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="contact-email" className="text-xs font-medium text-[#1C1917] block">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="contact-message" className="text-xs font-medium text-[#1C1917] block">Message</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Corporate gifting, bespoke orders, or product advice..."
                  className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] resize-none focus:outline-none focus:border-[#8C4A52]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
              >
                Send inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Wishlist View (works for both Guests and Members!)                  */
/* ------------------------------------------------------------------ */

export function WishlistView({
  products,
  currency,
  isSignedIn,
  onAddToCart,
  onToggleWishlist,
  onViewProduct,
  onExplore,
  onOpenAuth,
}: {
  products: Perfume[];
  currency: CurrencyCode;
  isSignedIn: boolean;
  onAddToCart: (perfume: Perfume, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewProduct: (perfume: Perfume) => void;
  onExplore: () => void;
  onOpenAuth: () => void;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DCD0] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
            Saved Items
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            Your Wishlist
          </h1>
        </div>
        {!isSignedIn && products.length > 0 && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-xs font-medium text-[#8C4A52] hover:underline self-start sm:self-auto"
          >
            Sign in to save to your profile
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[#E4DCD0] rounded-2xl space-y-3 px-4">
          <Heart className="h-9 w-9 text-[#C8BEB4] mx-auto" strokeWidth={1.5} />
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">No saved fragrances yet</h2>
          <p className="text-sm text-[#5C524A]">
            Tap the heart icon on any bottle to save it here for later.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-2 px-6 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
          >
            Explore Fragrances
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              perfume={p}
              currency={currency}
              isWishlisted={true}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              onViewDetails={onViewProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}
