import React, { useState } from "react";
import { User, Order } from "../types";
import { User as UserIcon, LogIn, Lock, Mail, Phone, MapPin, Award, Clipboard, ShieldCheck, Bell, Smartphone, Fingerprint, Eye, RefreshCw, LogOut } from "lucide-react";
import { motion } from "motion/react";

interface AccountPanelProps {
  currentUser: User | null;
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

  // Biometric and push state selectors
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);

  // Address edit state
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!usernameInput) {
      setErrorMsg("Please provide your Registered Username / ID.");
      return;
    }

    const success = await onLogin(usernameInput);
    if (success) {
      setSuccessMsg("Welcome back to Zain Perfume Boutique!");
      setUsernameInput("");
    } else {
      setErrorMsg("Registered ID not found. Use 'admin' or register a new account below!");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!usernameInput || !fullNameInput || !emailInput || !phoneInput || !addressInput) {
      setErrorMsg("Please fulfill all luxurious credentials.");
      return;
    }

    const success = await onRegister({
      username: usernameInput,
      fullName: fullNameInput,
      email: emailInput,
      phone: phoneInput,
      address: addressInput,
    });

    if (success) {
      setSuccessMsg("Your premium account has been bootstrapped! Log in now.");
      setIsRegisterMode(false);
      // Clean inputs
      setFullNameInput("");
      setEmailInput("");
      setPhoneInput("");
      setAddressInput("");
    } else {
      setErrorMsg("Username is already taken. Try an elegant variation!");
    }
  };

  const handleAddressSave = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          address: newAddress,
        }),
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

  // Filter orders for current user
  const userOrders = currentUser
    ? orders.filter((o) => o.username.toLowerCase() === currentUser.username.toLowerCase())
    : [];

  return (
    <div className="bg-stone-950 border border-amber-400/10 rounded-2xl p-6 md:p-8 shadow-2xl space-y-8" id="account-panel-container">
      {!currentUser ? (
        /* LOGIN / REGISTRATION INTERFACE */
        <div className="max-w-md mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-serif text-amber-400 tracking-wide">
              {isRegisterMode ? "Bespoke Registration" : "Registered Boutique Access"}
            </h3>
            <p className="text-xs text-stone-400">
              {isRegisterMode
                ? "Become a member of Zain House to unlock loyalty rewards, cross-device sync, and personalized scent recommendations."
                : "Sign in to access your saved custom scents, tracking numbers, and exclusive member status."}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded bg-red-950/40 border border-red-500/30 text-red-200 text-xs text-center" id="auth-error-msg">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded bg-green-950/40 border border-green-500/30 text-green-200 text-xs text-center" id="auth-success-msg">
              {successMsg}
            </div>
          )}

          {isRegisterMode ? (
            /* REGISTER FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-4" id="register-form">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">Requested ID (Username)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-500">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="e.g., arif99"
                    className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-stone-200 focus:border-amber-400 focus:outline-none"
                    required
                    id="reg-username-input"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">Full Name</label>
                <input
                  type="text"
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  placeholder="e.g., Arif Rahman"
                  className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 px-4 text-xs text-stone-200 focus:border-amber-400 focus:outline-none"
                  required
                  id="reg-fullname-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-500">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="e.g., arif@gmail.com"
                      className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-stone-200 focus:border-amber-400 focus:outline-none"
                      required
                      id="reg-email-input"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">Phone number</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-500">
                      <Phone className="h-4 w-4" />
                    </span>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+8801329563245"
                      className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-stone-200 focus:border-amber-400 focus:outline-none"
                      required
                      id="reg-phone-input"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">Bespoke Delivery Address</label>
                <div className="relative">
                  <span className="absolute top-3 left-3 text-stone-500">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <textarea
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder="e.g., House 42, Road 11, Banani, Dhaka, Bangladesh"
                    className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-stone-200 focus:border-amber-400 focus:outline-none h-20 resize-none"
                    required
                    id="reg-address-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] rounded-full text-[#2A231B] font-bold text-xs uppercase tracking-widest shadow-[0_4px_15px_rgba(201,123,118,0.25)] hover:brightness-110 transition-all mt-6"
                id="reg-submit-btn"
              >
                Launch Luxury Profile
              </button>

              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(false);
                    setErrorMsg("");
                  }}
                  className="text-amber-400/80 hover:text-amber-500 text-xs tracking-wider"
                  id="switch-to-login-btn"
                >
                  Already registered? Access Boutique Here
                </button>
              </div>

              {onClose && (
                <div className="space-y-4 pt-4 border-t border-stone-900/60 mt-4">
                  <div className="relative flex py-1 items-center">
                    <div className="flex-grow border-t border-stone-900"></div>
                    <span className="flex-shrink mx-4 text-[9px] uppercase font-mono text-stone-600 tracking-widest">Or</span>
                    <div className="flex-grow border-t border-stone-900"></div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-full text-stone-300 font-bold text-xs uppercase tracking-widest transition-all"
                    id="reg-guest-bypass-btn"
                  >
                    Continue as Guest (Shop Without Login)
                  </button>
                </div>
              )}
            </form>
          ) : (
            /* LOGIN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-form">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase text-stone-500 tracking-wider block">Registered Username / Client ID</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-500">
                    <LogIn className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Enter 'admin' or your custom ID..."
                    className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-xs text-stone-200 focus:border-amber-400 focus:outline-none"
                    required
                    id="login-username-input"
                  />
                </div>
                <p className="text-[10px] text-stone-500 italic mt-1">
                  *New here? Use <span className="text-amber-400/80">admin</span> as quick-test client, or create a custom ID below!
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] rounded-full text-[#2A231B] font-bold text-xs uppercase tracking-widest shadow-[0_4px_15px_rgba(201,123,118,0.25)] hover:brightness-110 transition-all mt-4"
                id="login-submit-btn"
              >
                Access Boutique
              </button>

              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(true);
                    setErrorMsg("");
                  }}
                  className="text-amber-400/80 hover:text-amber-500 text-xs tracking-wider"
                  id="switch-to-register-btn"
                >
                  Create a New Luxury Boutique Account
                </button>
              </div>

              {onClose && (
                <div className="space-y-4 pt-4 border-t border-stone-900/60 mt-4">
                  <div className="relative flex py-1 items-center">
                    <div className="flex-grow border-t border-stone-900"></div>
                    <span className="flex-shrink mx-4 text-[9px] uppercase font-mono text-stone-600 tracking-widest">Or</span>
                    <div className="flex-grow border-t border-stone-900"></div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-full text-stone-300 font-bold text-xs uppercase tracking-widest transition-all"
                    id="login-guest-bypass-btn"
                  >
                    Continue as Guest (Shop Without Login)
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      ) : (
        /* LOGGED IN CUSTOMER DASHBOARD */
        <div className="space-y-8" id="logged-in-dashboard">

          {/* Header Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-stone-900 pb-6 gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-[9px] bg-amber-950 border border-amber-400/30 text-amber-500 px-2.5 py-0.5 rounded uppercase font-semibold font-mono">
                  Zain Royal Client
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <h3 className="text-xl font-serif text-amber-400 tracking-wide font-medium">
                {currentUser.fullName}
              </h3>
              <p className="text-xs text-stone-500 font-mono">ID: {currentUser.username}</p>
            </div>

            <button
              onClick={onLogout}
              className="flex items-center space-x-1.5 bg-stone-900 hover:bg-red-950/20 text-stone-400 hover:text-red-400 border border-stone-800 hover:border-red-500/20 px-4 py-2 rounded-full text-xs transition-colors"
              id="logout-btn"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Left Side: Stats & Security Preferences */}
            <div className="lg:col-span-4 space-y-6">

              {/* Loyalty Reward Progress Card */}
              <div className="bg-gradient-to-br from-stone-900 to-amber-950/20 border border-amber-400/10 rounded-xl p-5 space-y-4">
                <div className="flex items-center space-x-2">
                  <Award className="h-5 w-5 text-amber-400" />
                  <h4 className="font-serif text-sm text-amber-400 tracking-wide">Loyalty Rewards Status</h4>
                </div>
                <div>
                  <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono">Available Points</span>
                  <p className="text-3xl font-serif text-amber-400 font-semibold">{currentUser.loyaltyPoints} pts</p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Next Reward Tier</span>
                    <span>{currentUser.loyaltyPoints}/500 pts</span>
                  </div>
                  <div className="h-1.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 to-amber-300"
                      style={{ width: `${Math.min((currentUser.loyaltyPoints / 500) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-stone-500 italic mt-1 leading-relaxed">
                    *Earn 10% points on every luxury purchase. Reach 500 points to unlock a free 12ml Royal Attar bottle!
                  </p>
                </div>
              </div>

              {/* Security, Accessibility & Notification Preferences */}
              <div className="bg-stone-900/30 border border-stone-900 rounded-xl p-5 space-y-4">
                <h4 className="font-serif text-sm text-amber-500">Security & Convenience</h4>

                {/* Biometric Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <Fingerprint className="h-4 w-4 text-stone-500" />
                    <div>
                      <span className="text-xs text-stone-300 block font-medium">Biometric Access</span>
                      <span className="text-[9px] text-stone-500 block leading-none">iOS/Android TouchID</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setBiometricsEnabled(!biometricsEnabled)}
                    className={`h-5 w-9 rounded-full transition-colors relative ${
                      biometricsEnabled ? "bg-amber-400" : "bg-stone-800"
                    }`}
                    aria-label="Toggle Biometric secure login"
                    id="biometric-toggle-btn"
                  >
                    <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-[#241C18] transition-transform ${
                      biometricsEnabled ? "translate-x-4" : ""
                    }`} />
                  </button>
                </div>

                {/* Push Notifications Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <Bell className="h-4 w-4 text-stone-500" />
                    <div>
                      <span className="text-xs text-stone-300 block font-medium">Push Offers Alerts</span>
                      <span className="text-[9px] text-stone-500 block leading-none">Limited editions & events</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setPushEnabled(!pushEnabled)}
                    className={`h-5 w-9 rounded-full transition-colors relative ${
                      pushEnabled ? "bg-amber-400" : "bg-stone-800"
                    }`}
                    aria-label="Toggle Push notification alerts"
                    id="push-toggle-btn"
                  >
                    <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-[#241C18] transition-transform ${
                      pushEnabled ? "translate-x-4" : ""
                    }`} />
                  </button>
                </div>

                {/* Cross-Device Status Indicator */}
                <div className="border-t border-stone-900 pt-4 space-y-2">
                  <div className="flex items-center space-x-2 text-stone-400">
                    <Smartphone className="h-4 w-4 text-amber-400" />
                    <span className="text-xs font-medium text-stone-300">Cross-Platform Sync</span>
                  </div>
                  <div className="flex items-center justify-between bg-stone-950 p-2 rounded text-[10px] font-mono">
                    <span className="text-stone-500">Status:</span>
                    <span className="text-emerald-500 font-bold uppercase">Active & Secured</span>
                  </div>
                </div>

              </div>

            </div>

            {/* Right Side: Account Details, Addresses, Order History */}
            <div className="lg:col-span-8 space-y-6">

              {/* Profile details & Address Book */}
              <div className="bg-stone-900/20 border border-stone-900 rounded-xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-serif text-base text-amber-400 tracking-wide">Customer Account Profile</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-stone-500 block font-mono uppercase text-[9px] tracking-wider">Full Registered Name</span>
                    <span className="text-stone-300 font-medium">{currentUser.fullName}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono uppercase text-[9px] tracking-wider">Email Address</span>
                    <span className="text-stone-300 font-medium">{currentUser.email}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono uppercase text-[9px] tracking-wider">Contact Number</span>
                    <span className="text-stone-300 font-medium">{currentUser.phone}</span>
                  </div>
                  {currentUser.preferences && (
                    <div>
                      <span className="text-stone-500 block font-mono uppercase text-[9px] tracking-wider">Favorite AI Scent Profile</span>
                      <span className="text-amber-400 font-medium font-serif">
                        {currentUser.preferences.scentFamily} Family ({currentUser.preferences.intensity})
                      </span>
                    </div>
                  )}
                </div>

                {/* Address book edit area */}
                <div className="border-t border-stone-900 pt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-1 text-stone-400">
                      <MapPin className="h-4 w-4 text-amber-400" />
                      <span className="text-xs font-semibold text-stone-300">Bespoke Delivery Address</span>
                    </div>
                    {!isEditingAddress && (
                      <button
                        onClick={() => {
                          setNewAddress(currentUser.address);
                          setIsEditingAddress(true);
                        }}
                        className="text-amber-400 text-xs hover:underline"
                        id="edit-address-btn"
                      >
                        Edit Address
                      </button>
                    )}
                  </div>

                  {isEditingAddress ? (
                    <div className="space-y-2" id="address-editing-area">
                      <textarea
                        value={newAddress}
                        onChange={(e) => setNewAddress(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 text-stone-300 text-xs p-3 rounded-lg focus:border-amber-400 focus:outline-none h-16"
                      />
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setIsEditingAddress(false)}
                          className="px-3 py-1 bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-200 text-xs rounded"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleAddressSave}
                          className="px-3 py-1 bg-gradient-to-r from-amber-600 to-amber-300 text-[#2A231B] font-semibold text-xs rounded"
                          id="save-address-btn"
                        >
                          Save Address
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-400 italic bg-stone-950 p-3 rounded-lg border border-stone-900/60 leading-relaxed">
                      {currentUser.address || "No address saved yet. Save an address for faster checkout."}
                    </p>
                  )}
                </div>
              </div>

              {/* Order History & Tracking */}
              <div className="bg-stone-900/20 border border-stone-900 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-base text-amber-400 tracking-wide">Purchase History & Trackers</h4>
                  <span className="text-stone-500 text-xs font-mono">{userOrders.length} orders found</span>
                </div>

                {userOrders.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-stone-800 rounded-xl">
                    <Clipboard className="h-8 w-8 text-stone-700 mx-auto mb-2" />
                    <p className="text-xs text-stone-500">Your purchase ledger is currently empty.</p>
                  </div>
                ) : (
                  <div className="space-y-4" id="order-history-list">
                    {userOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-stone-950 border border-stone-900 hover:border-amber-400/20 p-4 rounded-xl space-y-3 transition-all"
                        id={`order-record-${order.id}`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs border-b border-stone-900 pb-2.5 gap-2">
                          <div className="space-y-0.5">
                            <span className="text-amber-400 font-bold">Order ID: {order.id}</span>
                            <span className="text-[10px] text-stone-500 block font-mono">Date: {new Date(order.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {order.isSubscription && (
                              <span className="bg-amber-950 text-amber-500 border border-amber-400/30 text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase">
                                Subscription ({order.subscriptionIntervalMonths}m)
                              </span>
                            )}
                            <span className={`text-[10px] uppercase tracking-wider font-mono font-bold px-2.5 py-0.5 rounded ${
                              order.status === "Delivered" ? "bg-green-950/40 text-green-400 border border-green-500/20" :
                              order.status === "Shipped" ? "bg-blue-950/40 text-blue-400 border border-blue-500/20 animate-pulse" :
                              "bg-yellow-950/40 text-yellow-400 border border-yellow-500/20 animate-pulse"
                            }`}>
                              ● {order.status}
                            </span>
                          </div>
                        </div>

                        {/* Items list */}
                        <div className="space-y-1.5 text-xs">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-stone-300">
                              <span>
                                {item.name} <span className="text-[10px] text-amber-400">({item.size})</span> x {item.quantity}
                              </span>
                              <span className="font-mono text-stone-400">৳${item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>

                        {/* Tracking and Actions */}
                        <div className="border-t border-stone-900 pt-3 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-3">
                          <div className="font-mono text-[10px] text-stone-500">
                            Tracking ID: <span className="text-stone-300 font-bold">{order.trackingNumber}</span>
                          </div>
                          <div className="flex justify-between w-full sm:w-auto items-center gap-4">
                            <div className="text-right">
                              <span className="text-[9px] text-stone-500 block font-mono uppercase">Total Paid</span>
                              <span className="text-sm font-semibold text-amber-400 font-serif">৳${order.totalAmount}</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>
      )}
    </div>
  );
}
