import React, { useState } from "react";
import { CurrencyCode, Order, User } from "../types";
import { Award, Clipboard, LogOut, MapPin } from "lucide-react";
import { formatPrice } from "../lib/commerce";
import { apiFetch } from "../lib/localApi";

interface AccountPanelProps {
  currentUser: User | null;
  currency?: CurrencyCode;
  onLogin: (username: string) => Promise<boolean>;
  onRegister: (userData: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    address: string;
  }) => Promise<boolean>;
  onUpdateUser: (user: User) => void;
  onLogout: () => void;
  orders: Order[];
  onClose?: () => void;
}

export default function AccountPanel({
  currentUser,
  currency = "BDT",
  onLogin,
  onRegister,
  onUpdateUser,
  onLogout,
  orders,
  onClose,
}: AccountPanelProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [fullNameInput, setFullNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!usernameInput.trim()) {
      setErrorMsg("Please enter your username.");
      return;
    }
    const ok = await onLogin(usernameInput.trim());
    if (ok) {
      setUsernameInput("");
    } else {
      setErrorMsg("Account not found. Try 'admin' or create a new account below.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!usernameInput || !fullNameInput || !emailInput || !phoneInput || !addressInput) {
      setErrorMsg("Please fill out all required fields.");
      return;
    }
    const ok = await onRegister({
      username: usernameInput,
      fullName: fullNameInput,
      email: emailInput,
      phone: phoneInput,
      address: addressInput,
    });
    if (ok) {
      setSuccessMsg("Account created. Sign in with your username below.");
      setIsRegisterMode(false);
      setFullNameInput("");
      setEmailInput("");
      setPhoneInput("");
      setAddressInput("");
    } else {
      setErrorMsg("That username is already registered.");
    }
  };

  const handleAddressSave = async () => {
    if (!currentUser) return;
    try {
      const response = await apiFetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: currentUser.username, address: newAddress }),
      });
      const data = await response.json();
      if (data.status === "success") {
        onUpdateUser(data.user);
        setIsEditingAddress(false);
      }
    } catch (err) {
      console.error("Failed to update address", err);
    }
  };

  const userOrders = currentUser
    ? orders.filter((o) => o.username.toLowerCase() === currentUser.username.toLowerCase())
    : [];

  if (!currentUser) {
    return (
      <div className="bg-white border border-[#E4DCD0] rounded-2xl p-6 sm:p-8 max-w-md mx-auto space-y-5">
        <div className="space-y-1 text-center">
          <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
            {isRegisterMode ? "Create account" : "Sign in"}
          </h2>
          <p className="text-xs text-[#5C524A]">
            {isRegisterMode
              ? "Save your wishlist, delivery address, and earn loyalty points."
              : "Use 'admin' for the demo account, or sign in with your username."}
          </p>
        </div>

        {errorMsg && (
          <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 text-center">
            {errorMsg}
          </p>
        )}
        {successMsg && (
          <p className="p-3 rounded-lg bg-[#F5EBE9] border border-[#E8C8BD] text-xs text-[#1C1917] text-center">
            {successMsg}
          </p>
        )}

        {isRegisterMode ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label htmlFor="reg-username" className="text-xs font-medium text-[#1C1917] block">Username</label>
              <input
                id="reg-username"
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="e.g. arif99"
                className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="reg-fullname" className="text-xs font-medium text-[#1C1917] block">Full name</label>
              <input
                id="reg-fullname"
                type="text"
                required
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="reg-email" className="text-xs font-medium text-[#1C1917] block">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="reg-phone" className="text-xs font-medium text-[#1C1917] block">Phone</label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="reg-address" className="text-xs font-medium text-[#1C1917] block">Address</label>
              <textarea
                id="reg-address"
                rows={2}
                required
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] resize-none focus:outline-none focus:border-[#8C4A52]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => { setIsRegisterMode(false); setErrorMsg(""); }}
              className="w-full text-xs text-[#8C4A52] hover:underline py-1"
            >
              Already have an account? Sign in
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="login-username" className="text-xs font-medium text-[#1C1917] block">
                Username
              </label>
              <input
                id="login-username"
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="admin"
                className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] text-[#FAF7F2] text-sm font-medium transition-colors"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => { setIsRegisterMode(true); setErrorMsg(""); }}
              className="w-full text-xs text-[#8C4A52] hover:underline py-1"
            >
              New here? Create an account
            </button>
          </form>
        )}

        {onClose && (
          <div className="pt-3 border-t border-[#E4DCD0]">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-lg border border-[#E4DCD0] text-xs font-medium text-[#5C524A] hover:text-[#1C1917] transition-colors"
            >
              Continue as guest
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DCD0] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#786D64] font-medium">
            Member Account
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            {currentUser.fullName}
          </h1>
          <p className="text-xs text-[#5C524A] mt-0.5">{currentUser.email} · {currentUser.username}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4DCD0] bg-white hover:border-[#8C4A52] text-xs font-medium text-[#1C1917] transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Loyalty & Profile Summary */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#8C4A52]">
              <Award className="h-4 w-4" />
              <h2 className="text-xs uppercase tracking-[0.1em] font-semibold">Loyalty points</h2>
            </div>
            <p className="font-serif text-4xl font-semibold text-[#1C1917] tabular-nums">
              {currentUser.loyaltyPoints} pts
            </p>
            <div className="h-1.5 bg-[#F2EDE5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#8C4A52]"
                style={{ width: `${Math.min(100, (currentUser.loyaltyPoints / 500) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-[#5C524A]">
              Reach 500 points to unlock a complimentary 12ml attar bottle.
            </p>
          </div>

          <div className="bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
                <MapPin className="h-3.5 w-3.5 text-[#8C4A52]" />
                Saved address
              </span>
              {!isEditingAddress && (
                <button
                  type="button"
                  onClick={() => {
                    setNewAddress(currentUser.address);
                    setIsEditingAddress(true);
                  }}
                  className="text-xs text-[#8C4A52] hover:underline"
                >
                  Edit
                </button>
              )}
            </div>
            {isEditingAddress ? (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg p-2.5 text-xs text-[#1C1917] focus:outline-none focus:border-[#8C4A52]"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsEditingAddress(false)}
                    className="px-3 py-1.5 rounded-md border border-[#E4DCD0] text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddressSave}
                    className="px-3 py-1.5 rounded-md bg-[#1C1917] text-[#FAF7F2] text-xs font-medium"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#5C524A] leading-relaxed">
                {currentUser.address || "No delivery address saved yet."}
              </p>
            )}
          </div>
        </div>

        {/* Orders Ledger */}
        <div className="lg:col-span-8 bg-white border border-[#E4DCD0] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">Order history</h2>
            <span className="text-xs text-[#786D64] tabular-nums">{userOrders.length} orders</span>
          </div>

          {userOrders.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-[#E4DCD0] rounded-xl space-y-2">
              <Clipboard className="h-7 w-7 text-[#C8BEB4] mx-auto" />
              <p className="text-sm text-[#5C524A]">No orders placed yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {userOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-[#FAF7F2] border border-[#E4DCD0] rounded-xl p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E4DCD0]">
                    <div>
                      <span className="font-mono font-semibold text-[#1C1917]">{order.id}</span>
                      <span className="text-[#786D64] ml-2">
                        {new Date(order.date).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="font-semibold text-[#8C4A52]">{order.status}</span>
                  </div>
                  <div className="space-y-1 text-[#5C524A]">
                    {order.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between gap-2">
                        <span>
                          {item.name} ({item.selectedSize || item.size}) × {item.quantity}
                        </span>
                        <span className="tabular-nums text-[#1C1917]">
                          {formatPrice(item.price * item.quantity, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E4DCD0] text-[#786D64]">
                    <span className="font-mono">{order.trackingNumber}</span>
                    <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                      {formatPrice(order.totalAmount, currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
