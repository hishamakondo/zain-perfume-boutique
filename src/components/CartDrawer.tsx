import React, { useEffect, useState } from "react";
import { X, Plus, Minus, ShoppingBag, Check, Truck, Copy, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import {
  AppliedCoupon,
  CartItem,
  CurrencyCode,
  Order,
  PaymentMethod,
  ShippingFormData,
  ShippingRegion,
  User,
} from "../types";
import {
  FREE_SHIPPING_THRESHOLD_BDT,
  GIFT_WRAP_FEE_BDT,
  SHIPPING_OPTIONS,
  ShippingErrors,
  calculateCartTotals,
  formatPrice,
  validateCoupon,
  validateShippingInfo,
} from "../lib/commerce";
import { getProductImage } from "../lib/media";
import PerfumeBottle from "./PerfumeBottle";

interface CartDrawerProps {
  cart: CartItem[];
  currentUser: User | null;
  currency: CurrencyCode;
  step: "cart" | "shipping" | "payment" | "confirmed";
  onStepChange: (step: "cart" | "shipping" | "payment" | "confirmed") => void;
  appliedCoupon: AppliedCoupon | null;
  onApplyCoupon: (coupon: AppliedCoupon | null) => void;
  orderConfirmation: Order | null;
  onUpdateQty: (id: string, size: string, isSub: boolean, diff: number) => void;
  onToggleItemSub: (index: number) => void;
  onChangeItemInterval: (index: number, months: number) => void;
  onPlaceOrder: (shipping: ShippingFormData, paymentMethod: PaymentMethod, totalBdt: number) => Promise<void>;
  onTrackOrder: (orderId: string) => void;
  onShopNow: () => void;
  onCopyText: (text: string, label: string) => void;
  onClose: () => void;
}

export default function CartDrawer({
  cart,
  currentUser,
  currency,
  step,
  onStepChange,
  appliedCoupon,
  onApplyCoupon,
  orderConfirmation,
  onUpdateQty,
  onToggleItemSub,
  onChangeItemInterval,
  onPlaceOrder,
  onTrackOrder,
  onShopNow,
  onCopyText,
  onClose,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [submitting, setSubmitting] = useState(false);

  // Controlled shipping form (survives step unmount!)
  const [shipping, setShipping] = useState<ShippingFormData>({
    fullName: currentUser?.fullName || "",
    phone: currentUser?.phone || "",
    address: currentUser?.address || "",
    city: currentUser?.address?.toLowerCase().includes("dhaka") ? "Dhaka" : "",
    region: "dhaka",
    giftWrap: false,
    giftMessage: "",
  });
  const [errors, setErrors] = useState<ShippingErrors>({});

  useEffect(() => {
    if (currentUser) {
      setShipping((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.fullName,
        phone: prev.phone || currentUser.phone,
        address: prev.address || currentUser.address,
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const totals = calculateCartTotals(cart, shipping.region, appliedCoupon, shipping.giftWrap);
  const progressPct = Math.min(
    100,
    Math.round(((FREE_SHIPPING_THRESHOLD_BDT - totals.amountToFreeShipping) / FREE_SHIPPING_THRESHOLD_BDT) * 100)
  );

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCoupon(couponInput);
    if (res.coupon) {
      onApplyCoupon(res.coupon);
      setCouponError(null);
      setCouponInput("");
    } else {
      setCouponError(res.error);
    }
  };

  const handleContinueToPayment = () => {
    const check = validateShippingInfo(shipping);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    onStepChange("payment");
  };

  const handleConfirmOrder = async () => {
    const check = validateShippingInfo(shipping);
    if (!check.valid) {
      setErrors(check.errors);
      onStepChange("shipping");
      return;
    }
    setSubmitting(true);
    try {
      await onPlaceOrder(shipping, paymentMethod, totals.total);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-sm flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col shadow-2xl border-l border-[#E4DCD0]"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E4DCD0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#8C4A52]" />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Shopping Bag
            </h2>
            {cart.length > 0 && step !== "confirmed" && (
              <span className="text-xs text-[#786D64] tabular-nums">({totals.itemCount})</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#5C524A] hover:text-[#1C1917] rounded-md"
            aria-label="Close shopping bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Bar */}
        {step !== "confirmed" && (
          <div className="px-6 py-2.5 bg-[#F2EDE5] border-b border-[#E4DCD0] grid grid-cols-3 text-[11px] font-medium text-center">
            <span className={step === "cart" ? "text-[#8C4A52] font-semibold" : "text-[#786D64]"}>
              1. Bag
            </span>
            <span className={step === "shipping" ? "text-[#8C4A52] font-semibold" : "text-[#786D64]"}>
              2. Shipping
            </span>
            <span className={step === "payment" ? "text-[#8C4A52] font-semibold" : "text-[#786D64]"}>
              3. Payment
            </span>
          </div>
        )}

        {/* Free Shipping Progress */}
        {step === "cart" && cart.length > 0 && shipping.region !== "global" && (
          <div className="px-6 py-3 bg-white border-b border-[#E4DCD0] space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#1C1917]">
              <Truck className="h-3.5 w-3.5 text-[#8C4A52] shrink-0" />
              {totals.qualifiesForFreeShipping ? (
                <span className="font-medium">You unlocked complimentary domestic delivery.</span>
              ) : (
                <span>
                  Add <strong className="tabular-nums">{formatPrice(totals.amountToFreeShipping, currency)}</strong> more for free domestic shipping.
                </span>
              )}
            </div>
            <div className="h-1.5 w-full bg-[#F2EDE5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#8C4A52] transition-all duration-300"
                style={{ width: `${totals.qualifiesForFreeShipping ? 100 : progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {step === "cart" && (
            cart.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <ShoppingBag className="h-10 w-10 text-[#C8BEB4] mx-auto" strokeWidth={1.5} />
                <div className="space-y-1">
                  <p className="font-serif text-xl font-semibold text-[#1C1917]">Your bag is empty</p>
                  <p className="text-xs text-[#5C524A]">Discover pure oud attars and master-blended sprays.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onShopNow();
                  }}
                  className="px-6 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-xs font-medium transition-colors"
                >
                  Browse Fragrances
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item, idx) => {
                  const unit = item.isSubscription ? Math.round(item.price * 0.9) : item.price;
                  const img = getProductImage(item.id);
                  return (
                    <div
                      key={`${item.id}-${item.selectedSize}-${item.isSubscription}`}
                      className="bg-white border border-[#E4DCD0] rounded-xl p-3.5 space-y-3"
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F2EDE5] shrink-0 flex items-center justify-center">
                          {img ? (
                            <img src={img} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : item.id === "glass-applicator" ? (
                            <ShoppingBag className="h-5 w-5 text-[#8C4A52]" />
                          ) : (
                            <div className="w-12 h-14 flex items-center justify-center">
                              <PerfumeBottle perfumeId={item.id} name={item.name} collection={item.collection} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-serif text-base font-semibold text-[#1C1917] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#786D64]">{item.selectedSize}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, item.selectedSize, item.isSubscription, -item.quantity)}
                              className="p-1 text-[#786D64] hover:text-[#8C4A52]"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center border border-[#E4DCD0] rounded-md bg-[#FAF7F2]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, item.selectedSize, item.isSubscription, -1)}
                                className="px-2 py-1 text-[#5C524A] hover:text-[#1C1917]"
                                aria-label={`Decrease quantity of ${item.name}`}
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2 text-xs font-semibold tabular-nums">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, item.selectedSize, item.isSubscription, 1)}
                                className="px-2 py-1 text-[#5C524A] hover:text-[#1C1917]"
                                aria-label={`Increase quantity of ${item.name}`}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                              {formatPrice(unit * item.quantity, currency)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {item.id !== "glass-applicator" && (
                        <div className="pt-2.5 border-t border-[#F2EDE5] flex flex-wrap items-center justify-between gap-2 text-xs">
                          <label className="inline-flex items-center gap-2 cursor-pointer text-[#5C524A]">
                            <input
                              type="checkbox"
                              checked={item.isSubscription}
                              onChange={() => onToggleItemSub(idx)}
                              className="accent-[#8C4A52] rounded"
                            />
                            <span>Subscribe &amp; Save 10%</span>
                          </label>
                          {item.isSubscription && (
                            <select
                              value={item.subscriptionInterval}
                              onChange={(e) => onChangeItemInterval(idx, Number(e.target.value))}
                              className="bg-[#FAF7F2] border border-[#E4DCD0] rounded px-2 py-0.5 text-xs text-[#1C1917]"
                              aria-label={`Subscription interval for ${item.name}`}
                            >
                              <option value={1}>Monthly</option>
                              <option value={2}>Every 2 mo</option>
                              <option value={3}>Every 3 mo</option>
                            </select>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          )}

          {step === "shipping" && (
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">Delivery details</h3>

              <div className="space-y-1">
                <label htmlFor="ship-name" className="text-xs font-medium text-[#1C1917] block">
                  Full name
                </label>
                <input
                  id="ship-name"
                  type="text"
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  placeholder="Arif Rahman"
                  className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52] ${
                    errors.fullName ? "border-red-600" : "border-[#E4DCD0]"
                  }`}
                />
                {errors.fullName && <p className="text-xs text-red-700">{errors.fullName}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="ship-phone" className="text-xs font-medium text-[#1C1917] block">
                  Phone / WhatsApp number
                </label>
                <input
                  id="ship-phone"
                  type="tel"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  placeholder="+880 1329-563245"
                  className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52] ${
                    errors.phone ? "border-red-600" : "border-[#E4DCD0]"
                  }`}
                />
                {errors.phone && <p className="text-xs text-red-700">{errors.phone}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="ship-city" className="text-xs font-medium text-[#1C1917] block">
                    City / District
                  </label>
                  <input
                    id="ship-city"
                    type="text"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    placeholder="Dhaka"
                    className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52] ${
                      errors.city ? "border-red-600" : "border-[#E4DCD0]"
                    }`}
                  />
                  {errors.city && <p className="text-xs text-red-700">{errors.city}</p>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="ship-region" className="text-xs font-medium text-[#1C1917] block">
                    Shipping zone
                  </label>
                  <select
                    id="ship-region"
                    value={shipping.region}
                    onChange={(e) => setShipping({ ...shipping, region: e.target.value as ShippingRegion })}
                    className="w-full bg-white border border-[#E4DCD0] rounded-lg px-3 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
                  >
                    <option value="dhaka">Dhaka ({formatPrice(SHIPPING_OPTIONS.dhaka.feeBdt, currency)})</option>
                    <option value="bangladesh">Outside Dhaka ({formatPrice(SHIPPING_OPTIONS.bangladesh.feeBdt, currency)})</option>
                    <option value="global">International ({formatPrice(SHIPPING_OPTIONS.global.feeBdt, currency)})</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="ship-address" className="text-xs font-medium text-[#1C1917] block">
                  Street address
                </label>
                <textarea
                  id="ship-address"
                  rows={2}
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                  placeholder="House, road, sector, apartment..."
                  className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] resize-none focus:outline-none focus:border-[#8C4A52] ${
                    errors.address ? "border-red-600" : "border-[#E4DCD0]"
                  }`}
                />
                {errors.address && <p className="text-xs text-red-700">{errors.address}</p>}
              </div>

              {/* Gift wrap option */}
              <div className="bg-white border border-[#E4DCD0] rounded-xl p-3.5 space-y-2.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shipping.giftWrap}
                    onChange={(e) => setShipping({ ...shipping, giftWrap: e.target.checked })}
                    className="accent-[#8C4A52] mt-1"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-[#1C1917] block">
                      Boutique gift box &amp; wax seal (+{formatPrice(GIFT_WRAP_FEE_BDT, currency)})
                    </span>
                    <span className="text-[#786D64]">Includes linen-textured box and handwritten card.</span>
                  </div>
                </label>
                {shipping.giftWrap && (
                  <textarea
                    rows={2}
                    value={shipping.giftMessage}
                    onChange={(e) => setShipping({ ...shipping, giftMessage: e.target.value })}
                    placeholder="Optional gift card message..."
                    className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3 py-2 text-xs text-[#1C1917] resize-none focus:outline-none focus:border-[#8C4A52]"
                  />
                )}
              </div>
            </div>
          )}

          {step === "payment" && (
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">Select payment method</h3>

              <div className="bg-[#F2EDE5] rounded-xl p-3.5 text-xs space-y-1 text-[#5C524A]">
                <p className="font-semibold text-[#1C1917]">{shipping.fullName} · {shipping.phone}</p>
                <p>{shipping.address}, {shipping.city}</p>
                <p>{SHIPPING_OPTIONS[shipping.region].label} ({SHIPPING_OPTIONS[shipping.region].eta})</p>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    {
                      id: "COD",
                      title: "Cash on Delivery",
                      desc: "Pay in cash when our courier arrives at your door.",
                    },
                    {
                      id: "bKash",
                      title: "bKash / Nagad Mobile Wallet",
                      desc: "Fast local mobile payment with instant confirmation.",
                    },
                    {
                      id: "Online",
                      title: "Credit / Debit Card",
                      desc: "Visa, Mastercard, and international cards supported.",
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full p-4 rounded-xl border text-left transition-colors ${
                      paymentMethod === opt.id
                        ? "border-[#8C4A52] bg-[#F5EBE9]"
                        : "border-[#E4DCD0] bg-white hover:border-[#1C1917]/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#1C1917]">{opt.title}</p>
                    <p className="text-xs text-[#5C524A] mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "confirmed" && orderConfirmation && (
            <div className="py-6 space-y-6">
              <div className="text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-[#1C1917] text-[#FAF7F2] flex items-center justify-center mx-auto">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Order confirmed
                </h3>
                <p className="text-sm text-[#5C524A]">
                  Thank you, {orderConfirmation.fullName}. Your fragrance is being prepared in Dhaka.
                </p>
              </div>

              <div className="bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#786D64]">Order ID</span>
                  <button
                    type="button"
                    onClick={() => onCopyText(orderConfirmation.id, "Order ID")}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1C1917] hover:text-[#8C4A52]"
                  >
                    <span>{orderConfirmation.id}</span>
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#786D64]">Tracking no.</span>
                  <span className="font-mono text-xs text-[#1C1917]">
                    {orderConfirmation.trackingNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#786D64]">Payment</span>
                  <span className="text-[#1C1917]">{orderConfirmation.paymentMethod}</span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E4DCD0]">
                  <span className="font-semibold text-[#1C1917]">Total</span>
                  <span className="font-semibold text-[#1C1917] tabular-nums">
                    {formatPrice(orderConfirmation.totalAmount, currency)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onTrackOrder(orderConfirmation.id)}
                  className="w-full py-3 rounded-lg bg-[#8C4A52] hover:bg-[#733940] text-white text-sm font-medium transition-colors"
                >
                  Track this order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStepChange("cart");
                  }}
                  className="w-full py-3 rounded-lg border border-[#E4DCD0] bg-white text-[#1C1917] text-sm font-medium hover:border-[#1C1917] transition-colors"
                >
                  Continue shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {step !== "confirmed" && cart.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E4DCD0] space-y-4">
            {step === "cart" && (
              <div className="space-y-2">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between text-xs bg-[#F5EBE9] border border-[#E8C8BD] rounded-lg px-3 py-2">
                    <span className="font-medium text-[#8C4A52]">
                      {appliedCoupon.code} · {appliedCoupon.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onApplyCoupon(null)}
                      className="text-[#5C524A] hover:text-[#1C1917] font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="flex gap-2">
                    <label htmlFor="cart-coupon-input" className="sr-only">
                      Coupon code
                    </label>
                    <input
                      id="cart-coupon-input"
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        if (couponError) setCouponError(null);
                      }}
                      placeholder="Promo code (e.g. ZAIN15)"
                      className="flex-1 min-w-0 bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3 py-2 text-xs text-[#1C1917] uppercase focus:outline-none focus:border-[#8C4A52]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#F2EDE5] hover:bg-[#E4DCD0] text-[#1C1917] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-xs text-red-700">{couponError}</p>}
              </div>
            )}

            <div className="space-y-1.5 text-xs text-[#5C524A]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#1C1917]">{formatPrice(totals.subtotal, currency)}</span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-[#8C4A52]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-{formatPrice(totals.couponDiscount, currency)}</span>
                </div>
              )}
              {totals.giftWrapFee > 0 && (
                <div className="flex justify-between">
                  <span>Gift box &amp; wax seal</span>
                  <span className="tabular-nums text-[#1C1917]">{formatPrice(totals.giftWrapFee, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums text-[#1C1917]">
                  {totals.shippingFee === 0 ? "Free" : formatPrice(totals.shippingFee, currency)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1917] pt-2 border-t border-[#E4DCD0]">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(totals.total, currency)}</span>
              </div>
            </div>

            {step === "cart" && (
              <button
                type="button"
                onClick={() => onStepChange("shipping")}
                className="w-full py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
              >
                Proceed to Checkout
              </button>
            )}

            {step === "shipping" && (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => onStepChange("cart")}
                  className="px-4 py-3 rounded-lg border border-[#E4DCD0] bg-white text-[#1C1917] text-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleContinueToPayment}
                  className="flex-1 py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {step === "payment" && (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => onStepChange("shipping")}
                  className="px-4 py-3 rounded-lg border border-[#E4DCD0] bg-white text-[#1C1917] text-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmOrder}
                  className="flex-1 py-3 rounded-lg bg-[#8C4A52] hover:bg-[#733940] disabled:opacity-60 text-white text-sm font-medium transition-colors"
                >
                  {submitting ? "Placing order..." : `Place Order (${formatPrice(totals.total, currency)})`}
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
