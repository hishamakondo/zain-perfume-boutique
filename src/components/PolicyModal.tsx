import React, { useEffect } from "react";
import { X, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { PolicyKey } from "../types";

interface PolicyModalProps {
  policy: PolicyKey;
  onClose: () => void;
}

const POLICY_CONTENT: Record<
  Exclude<PolicyKey, null>,
  { title: string; icon: React.ComponentType<{ className?: string }>; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: "Privacy Policy",
    icon: ShieldCheck,
    sections: [
      {
        heading: "How your information is stored",
        body: "All account profiles, wishlists, reviews, and order records in this storefront are stored locally in your browser via localStorage so your data remains private on your device.",
      },
      {
        heading: "Order & contact details",
        body: "Delivery names, phone numbers, and street addresses are used solely to display your order confirmation receipt and enable order lookup inside the Order Tracker.",
      },
      {
        heading: "No third-party tracking",
        body: "We do not sell, rent, or share customer contact lists with advertising networks or external data brokers.",
      },
    ],
  },
  returns: {
    title: "Returns & Authenticity Promise",
    icon: RotateCcw,
    sections: [
      {
        heading: "100% pure essential oil guarantee",
        body: "Every Zain attar oil is alcohol-free and undiluted. Our Eau de Parfum sprays are high-concentration oil blends formulated for 10–24 hour longevity.",
      },
      {
        heading: "7-day unopened return window",
        body: "Unopened bottles with intact boutique seals may be returned or exchanged within 7 days of delivery inside Dhaka or within 10 days nationwide.",
      },
      {
        heading: "Damaged in transit",
        body: "If a bottle arrives cracked or leaking, contact our WhatsApp concierge within 24 hours with a photo for a complimentary replacement shipment.",
      },
    ],
  },
  shipping: {
    title: "Shipping & Delivery",
    icon: Truck,
    sections: [
      {
        heading: "Dhaka City Express",
        body: "Next-day courier delivery within 24 hours for ৳80. Orders above ৳3,000 qualify for complimentary Dhaka shipping.",
      },
      {
        heading: "Outside Dhaka (Nationwide)",
        body: "Tracked doorstep courier across Bangladesh in 2–3 business days for ৳150. Cash on Delivery is available nationwide.",
      },
      {
        heading: "International Express",
        body: "DHL Express international shipping in 4–6 business days with customs-ready protective packaging.",
      },
    ],
  },
};

export default function PolicyModal({ policy, onClose }: PolicyModalProps) {
  useEffect(() => {
    if (!policy) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [policy, onClose]);

  if (!policy) return null;
  const content = POLICY_CONTENT[policy];
  const Icon = content.icon;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF7F2] border border-[#E4DCD0] rounded-2xl w-full max-w-lg p-6 sm:p-8 shadow-xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-[#5C524A] hover:text-[#1C1917] rounded-md"
          aria-label="Close policy dialog"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-full bg-[#F2EDE5] flex items-center justify-center text-[#8C4A52]">
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">{content.title}</h3>
        </div>

        <div className="space-y-4">
          {content.sections.map((s) => (
            <div key={s.heading} className="space-y-1">
              <h4 className="text-sm font-semibold text-[#1C1917]">{s.heading}</h4>
              <p className="text-sm text-[#5C524A] leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-xs font-medium tracking-wide transition-colors"
        >
          Close
        </button>
      </motion.div>
    </div>
  );
}
