import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { AppView, CurrencyCode, PolicyKey } from "../types";

interface FooterProps {
  onNavigate: (tab: AppView) => void;
  onOpenQuiz: () => void;
  onOpenPolicy: (policy: PolicyKey) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
}

export default function Footer({
  onNavigate,
  onOpenQuiz,
  onOpenPolicy,
  currency,
  onCurrencyChange,
}: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes("@")) return;
    try {
      const key = "zain_newsletter_subs";
      const existing: string[] = JSON.parse(localStorage.getItem(key) || "[]");
      if (!existing.includes(cleaned)) {
        existing.push(cleaned);
        localStorage.setItem(key, JSON.stringify(existing));
      }
    } catch {
      /* ignore storage errors */
    }
    setSubscribedEmail(cleaned);
    setEmail("");
  };

  return (
    <footer className="bg-[#1C1917] text-[#E4DCD0] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <p className="font-serif text-3xl font-semibold tracking-[0.2em] text-[#FAF7F2]">
              ZAIN
            </p>
            <p className="text-sm text-[#B8AFA6] leading-relaxed max-w-sm">
              Concentrated oil attars and master-blended sprays crafted from Cambodian oud, Taif rose, and Persian saffron. Hand-poured in Aftabnagar, Dhaka.
            </p>
            <div className="pt-1 flex items-center gap-3 text-xs text-[#B8AFA6]">
              <span>Currency:</span>
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="bg-[#292524] border border-[#3E3732] text-[#FAF7F2] rounded-md px-2.5 py-1 text-xs focus:outline-none focus:border-[#E8C8BD]"
                aria-label="Footer currency selector"
              >
                <option value="BDT">BDT (৳)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          {/* Shop & Explore */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF7F2]">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8AFA6]">
              <li><button type="button" onClick={() => onNavigate("shop")} className="hover:text-white transition-colors">All Fragrances</button></li>
              <li><button type="button" onClick={() => onNavigate("collections")} className="hover:text-white transition-colors">Collections</button></li>
              <li><button type="button" onClick={() => onNavigate("offers")} className="hover:text-white transition-colors">Vault Offers</button></li>
              <li><button type="button" onClick={onOpenQuiz} className="hover:text-white transition-colors">Scent Quiz</button></li>
              <li><button type="button" onClick={() => onNavigate("wishlist")} className="hover:text-white transition-colors">Wishlist</button></li>
            </ul>
          </div>

          {/* House & Policies */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF7F2]">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8AFA6]">
              <li><button type="button" onClick={() => onNavigate("about")} className="hover:text-white transition-colors">Our Story</button></li>
              <li><button type="button" onClick={() => onNavigate("reviews")} className="hover:text-white transition-colors">Client Reviews</button></li>
              <li><button type="button" onClick={() => onNavigate("contact")} className="hover:text-white transition-colors">Track Order</button></li>
              <li><button type="button" onClick={() => onOpenPolicy("shipping")} className="hover:text-white transition-colors">Shipping Info</button></li>
              <li><button type="button" onClick={() => onOpenPolicy("returns")} className="hover:text-white transition-colors">Returns Policy</button></li>
              <li><button type="button" onClick={() => onOpenPolicy("privacy")} className="hover:text-white transition-colors">Privacy Policy</button></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF7F2]">
              Private Circle
            </h3>
            <p className="text-sm text-[#B8AFA6] leading-relaxed">
              Receive early invitations to small-batch oud harvests and seasonal privileges.
            </p>
            {subscribedEmail ? (
              <div className="flex items-start gap-2.5 bg-[#292524] border border-[#3E3732] rounded-lg p-3.5 text-xs text-[#E8C8BD]">
                <Check className="h-4 w-4 shrink-0 mt-0.5" />
                <span>You&rsquo;re subscribed with {subscribedEmail}. Use code <strong>ZAIN15</strong> for 15% off your next order.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="flex-1 min-w-0 bg-[#292524] border border-[#3E3732] rounded-lg px-3.5 py-2.5 text-sm text-[#FAF7F2] placeholder-[#8C8279] focus:outline-none focus:border-[#E8C8BD]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#FAF7F2] hover:bg-[#E8C8BD] text-[#1C1917] text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#2E2926] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#9C9289]">
          <p>&copy; {new Date().getFullYear()} Zain Perfume. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a
              href="https://wa.me/8801329563245"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF7F2] transition-colors"
            >
              WhatsApp: +880 1329-563245
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://www.facebook.com/share/1CqbWxoZba/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF7F2] transition-colors"
            >
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
