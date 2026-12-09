import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../lib/utils";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tag,
  Truck,
  Gift,
  Check,
  ShieldCheck,
  FileText,
} from "lucide-react";

const UPSELL_TABS = {
  liked: [
    { id: "prod_008", name: "Kinetic Fidget Gear Cube", price: 49900, comparePrice: 59900, image: "/images/products/cube-1.jpg" },
    { id: "prod_002", name: "Mecha Flexi Rex", price: 89900, comparePrice: 109900, image: "/images/products/rex-1.jpg" },
    { id: "prod_005", name: "Cyberpunk Cable Dock", price: 59900, comparePrice: 74900, image: "/images/products/dock-1.jpg" },
  ],
  deals: [
    { id: "prod_test_002", name: "Mini Tactile Keychain", price: 500, comparePrice: 2500, image: "/images/products/keychain-1.jpg" },
    { id: "prod_010", name: "Bauhaus Pen Caddy", price: 69900, comparePrice: 79900, image: "/images/products/caddy-1.jpg" },
    { id: "prod_004", name: "Brutalist Desk Planter", price: 74900, comparePrice: 89900, image: "/images/products/planter-1.jpg" },
  ],
};

export function CartDrawer() {
  const { cart, isOpen, closeCart, updateQuantity, removeItem, clearCart, refreshCart, addToCart } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [upsellTab, setUpsellTab] = useState<"liked" | "deals">("liked");
  const [showNote, setShowNote] = useState(false);
  const [orderNote, setOrderNote] = useState(() => sessionStorage.getItem("ttd_order_note") || "");
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleApplyCoupon = async (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim();
    if (!code) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      const updated = await refreshCart(code);
      if (updated?.couponError) {
        setCouponError(updated.couponError);
      } else {
        if (!codeToApply) setCouponInput("");
      }
    } catch {
      setCouponError("Could not validate promo code.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckoutClick = () => {
    if (orderNote.trim()) {
      sessionStorage.setItem("ttd_order_note", orderNote.trim());
    }
    closeCart();
    navigate("/checkout");
  };

  const freeShipThreshold = cart?.freeShippingThreshold || 99900;
  const subtotal = cart?.subtotal || 0;
  const tier1Done = subtotal >= freeShipThreshold;
  const tier2Done = subtotal >= 199900;
  const progressPct = Math.min(100, Math.round((subtotal / 199900) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <div className="w-screen max-w-md bg-white shadow-brutal-xl flex flex-col justify-between h-full">
          {/* ── Drawer Top Header ─────────────────────────────────────── */}
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display font-extrabold text-xl text-ink tracking-tight">
                Shopping bag
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs font-display font-bold text-gray-700">
                {cart?.itemCount || 0}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {cart && cart.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => clearCart()}
                  className="text-xs font-display font-semibold text-gray-400 hover:text-[#E31837] px-2 py-1 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={closeCart}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer"
                aria-label="Close shopping bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ── Tiered Rewards Stepper Bar (Free Shipping + WELCOME10 + TOYZ20) ── */}
          {cart && (
            <div className="px-5 py-3.5 bg-[#FFF8F8] border-b border-red-100 space-y-2.5">
              <p className="text-xs font-display font-bold text-ink text-center">
                {subtotal > 0 && subtotal <= 500 ? (
                  <>
                    Test Drop Free Shipping Active! Add{" "}
                    <span className="text-[#E31837]">{formatINR(freeShipThreshold - subtotal)}</span> to unlock{" "}
                    <span className="text-[#16A34A]">WELCOME10 (10% OFF)</span>
                  </>
                ) : !tier1Done ? (
                  <>
                    You're <span className="text-[#E31837]">{formatINR(freeShipThreshold - subtotal)}</span> away from{" "}
                    <span className="text-[#16A34A]">Free Express Shipping!</span>
                  </>
                ) : !tier2Done ? (
                  <>
                    🎉 Free Shipping Unlocked! Add{" "}
                    <span className="text-[#E31837]">{formatINR(199900 - subtotal)}</span> for{" "}
                    <span className="text-[#16A34A]">₹200 OFF (TOYZ20)</span>
                  </>
                ) : (
                  <span className="text-[#16A34A]">
                    🔥 All Rewards Unlocked! Apply WELCOME10 or TOYZ20 below!
                  </span>
                )}
              </p>

              {/* Stepper Track */}
              <div className="relative pt-1 pb-4">
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E31837] to-[#16A34A] rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(subtotal > 0 ? 12 : 0, progressPct)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-display font-bold text-gray-500 mt-1.5">
                  <span className={subtotal > 0 ? "text-ink" : ""}>₹0</span>
                  <span className={tier1Done ? "text-[#16A34A] font-extrabold" : ""}>
                    🚚 ₹999 Free Ship
                  </span>
                  <span className={tier2Done ? "text-[#16A34A] font-extrabold" : ""}>
                    🎁 ₹1,999 ₹200 Off
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── Scrollable Bag Body + Upsells ─────────────────────────── */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {!cart || cart.items.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#E31837] flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-display font-extrabold text-lg text-ink mb-1">
                  Your Shopping Bag is Empty
                </h3>
                <p className="font-body text-xs text-gray-500 mb-6 max-w-xs leading-relaxed">
                  Add an articulated dragon, fidget gear cube, or brutalist desk companion to unlock free shipping above ₹999.
                </p>
                <Link
                  to="/shop"
                  onClick={closeCart}
                  className="btn-primary text-xs px-6 py-3"
                >
                  Explore 3D Drops
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {cart.items.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 flex gap-3.5">
                    <Link
                      to={`/products/${item.productSlug}`}
                      onClick={closeCart}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#F5F6F8] border border-gray-200 flex-shrink-0 overflow-hidden block"
                    >
                      <img
                        src={item.productImage || "/images/placeholder-product.svg"}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/products/${item.productSlug}`}
                            onClick={closeCart}
                            className="font-display font-bold text-[13px] text-ink hover:text-[#E31837] transition-colors line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          {item.variantName && (
                            <p className="text-[11px] font-body text-gray-500 truncate mt-0.5">
                              {item.variantName}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-gray-400 hover:text-[#E31837] p-1 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        {/* Clean Rounded Stepper */}
                        <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                            className="px-2 py-1 hover:bg-gray-100 text-ink cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-display font-bold text-xs px-2.5">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.availableStock !== undefined && item.quantity >= item.availableStock}
                            className="px-2 py-1 hover:bg-gray-100 text-ink disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-display font-extrabold text-sm text-ink">
                          {formatINR(item.totalPrice)}
                        </span>
                      </div>

                      {/* Stock Alerts */}
                      {item.availableStock !== undefined && (
                        <div className="mt-1 text-[10px] font-semibold">
                          {item.availableStock <= 0 ? (
                            <span className="text-[#E31837]">● Out of stock</span>
                          ) : item.quantity > item.availableStock ? (
                            <span className="text-[#E31837]">
                              ⚠ Exceeds stock (Only {item.availableStock} available)
                            </span>
                          ) : item.availableStock <= 3 ? (
                            <span className="text-amber-600">
                              ⚡ Only {item.availableStock} left in stock
                            </span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── Upsell Recommendations Shelf inside Bag ────────────── */}
            <div className="pt-3 border-t border-gray-200 space-y-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUpsellTab("liked")}
                  className={`px-3 py-1 rounded-full text-xs font-display font-bold transition-colors cursor-pointer ${
                    upsellTab === "liked"
                      ? "bg-[#E31837] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  You may also like
                </button>
                <button
                  type="button"
                  onClick={() => setUpsellTab("deals")}
                  className={`px-3 py-1 rounded-full text-xs font-display font-bold transition-colors cursor-pointer ${
                    upsellTab === "deals"
                      ? "bg-[#E31837] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Price drop
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {UPSELL_TABS[upsellTab].map((addon) => (
                  <div
                    key={addon.id}
                    className="border border-gray-200 rounded-xl p-2 bg-[#F8F9FA] flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-square rounded-lg bg-white overflow-hidden mb-1.5 border border-gray-100">
                        <img
                          src={addon.image}
                          alt={addon.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-display font-bold text-[10px] text-ink line-clamp-2 leading-tight">
                        {addon.name}
                      </p>
                      <p className="font-display font-extrabold text-[11px] text-[#E31837] mt-0.5">
                        {formatINR(addon.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart({ productId: addon.id, quantity: 1 }, { openDrawer: true })}
                      className="mt-1.5 w-full py-1 rounded-md bg-white border border-gray-300 hover:bg-[#E31837] hover:text-white hover:border-[#E31837] text-[10px] font-display font-bold uppercase transition-colors cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Optional Order Note ───────────────────────────────── */}
            {cart && cart.items.length > 0 && (
              <div className="border-t border-gray-200 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNote((p) => !p)}
                  className="flex items-center justify-between w-full text-xs font-display font-bold text-gray-700 hover:text-[#E31837] py-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> Add a note / gift message
                  </span>
                  <Plus className={`w-3.5 h-3.5 transition-transform ${showNote ? "rotate-45" : ""}`} />
                </button>
                {showNote && (
                  <textarea
                    rows={2}
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Optional color preference or gift message..."
                    className="mt-2 w-full rounded-xl border border-gray-300 p-2.5 text-xs focus:outline-none focus:border-[#E31837]"
                  />
                )}
              </div>
            )}
          </div>

          {/* ── Sticky Bottom Checkout & Coupon Bar ───────────────────── */}
          {cart && cart.items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-200 bg-white space-y-3 shadow-[0_-6px_20px_rgba(0,0,0,0.04)]">
              {/* Quick Coupon Bar */}
              <div className="space-y-1.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleApplyCoupon();
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-8 pr-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-[#E31837]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={couponLoading || !couponInput.trim()}
                    className="px-4 py-2 rounded-xl bg-gray-900 text-white font-display font-bold text-xs uppercase hover:bg-[#E31837] transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    Apply
                  </button>
                </form>

                {/* Quick clickable coupons */}
                {!cart.appliedCoupon && (
                  <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                    <span className="text-gray-400 font-semibold">Tap to apply:</span>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon("WELCOME10")}
                      className="px-2 py-0.5 rounded-md bg-yellow-50 border border-yellow-300 text-ink font-mono font-bold hover:bg-[#FFE600] cursor-pointer"
                    >
                      WELCOME10 (10% Off &gt;₹999)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon("TOYZ20")}
                      className="px-2 py-0.5 rounded-md bg-red-50 border border-red-200 text-[#E31837] font-mono font-bold hover:bg-[#E31837] hover:text-white cursor-pointer"
                    >
                      TOYZ20 (₹200 Off &gt;₹1999)
                    </button>
                  </div>
                )}

                {couponError && (
                  <p className="text-[11px] font-semibold text-[#E31837]">{couponError}</p>
                )}

                {cart.appliedCoupon && (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 text-xs">
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> {cart.appliedCoupon.code} applied
                    </span>
                    <span className="font-bold text-emerald-700">
                      -{formatINR(cart.appliedCoupon.discount)}
                    </span>
                  </div>
                )}
              </div>

              {cart.hasStockIssue && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-[#E31837] text-[11px] font-semibold">
                  ⚠ Some items exceed live studio inventory. Please reduce quantity to proceed.
                </div>
              )}

              {/* Total + Proceed Pill */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-display font-extrabold text-xl text-ink">
                      {formatINR(cart.total)}
                    </span>
                    {cart.shipping === 0 ? (
                      <span className="text-[10px] font-bold text-[#16A34A] uppercase whitespace-nowrap">
                        Free Ship
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-gray-500 whitespace-nowrap">
                        + {formatINR(cart.shipping)} ship
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">
                    {cart.discount > 0
                      ? `Saving ${formatINR(cart.discount)}`
                      : "Prepaid • UPI / Cards"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCheckoutClick}
                  disabled={cart.hasStockIssue}
                  className="px-5 py-3.5 rounded-full bg-[#E31837] hover:bg-[#C2132E] text-white font-display font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-pop active:scale-[0.98] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0"
                >
                  <span>Proceed to Pay</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-3 text-[10px] text-gray-400 font-semibold pt-1">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#16A34A]" /> Razorpay Secured
                </span>
                <span>•</span>
                <span>UPI / Cards / Wallets</span>
                <span>•</span>
                <span>100% Prepaid</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
