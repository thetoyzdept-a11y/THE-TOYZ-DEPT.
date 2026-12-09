import React from "react";
import { useLocation } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../lib/utils";
import { ChevronRight, Gift, Truck } from "lucide-react";

export function FloatingCartBar() {
  const { cart, openCart, isOpen } = useCart();
  const location = useLocation();

  // Hide on admin, auth, checkout, or when drawer is already open
  const hiddenPaths = ["/admin", "/checkout", "/login", "/register", "/reset-password"];
  if (
    isOpen ||
    hiddenPaths.some((p) => location.pathname.startsWith(p)) ||
    !cart
  ) {
    return null;
  }

  const threshold = cart.freeShippingThreshold || 99900;
  const remainingForFreeShip = Math.max(0, threshold - cart.subtotal);
  const tier10PercentTarget = 199900;
  const remainingForTier2 = Math.max(0, tier10PercentTarget - cart.subtotal);
  const progressPct = Math.min(100, Math.round((cart.subtotal / threshold) * 100));

  // Only show if user has items OR is browsing shop/product/home
  if (cart.itemCount === 0 && !["/", "/shop"].includes(location.pathname) && !location.pathname.startsWith("/products")) {
    return null;
  }

  return (
    <div className="fixed bottom-[72px] lg:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-20px)] sm:w-auto max-w-md pointer-events-auto print:hidden">
      <div className="bg-white border border-gray-200 rounded-2xl sm:rounded-full shadow-brutal-xl p-2 pl-3.5 sm:p-1.5 sm:pl-4 flex items-center justify-between gap-3">
        {/* Progress Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-display font-bold text-ink truncate">
            {cart.itemCount === 0 ? (
              <>
                <Truck className="w-3.5 h-3.5 text-[#E31837] flex-shrink-0" />
                <span className="truncate">Free Shipping above ₹999</span>
              </>
            ) : cart.subtotal <= 500 ? (
              <>
                <Gift className="w-3.5 h-3.5 text-[#16A34A] flex-shrink-0" />
                <span className="truncate">
                  Test Drop Free Ship • Add <span className="text-[#E31837] font-extrabold">{formatINR(remainingForFreeShip)}</span> for 10% OFF
                </span>
              </>
            ) : remainingForFreeShip > 0 ? (
              <>
                <Gift className="w-3.5 h-3.5 text-[#E31837] flex-shrink-0" />
                <span className="truncate">
                  Add <span className="text-[#E31837] font-extrabold">{formatINR(remainingForFreeShip)}</span> for Free Shipping
                </span>
              </>
            ) : remainingForTier2 > 0 ? (
              <>
                <span className="text-[#16A34A] truncate font-extrabold">
                  ✓ Free Shipping! • Add {formatINR(remainingForTier2)} → ₹200 OFF
                </span>
              </>
            ) : (
              <span className="text-[#16A34A] truncate font-extrabold">
                🎉 Free Shipping + Max Code TOYZ20 Unlocked!
              </span>
            )}
          </div>

          {/* Slim Rainbow Progress Track */}
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#E31837] via-[#FFE600] to-[#16A34A] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(cart.itemCount > 0 ? 15 : 0, progressPct)}%` }}
              />
            </div>
            <span className="text-[10px] font-mono font-bold text-gray-500 flex-shrink-0">
              {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
            </span>
          </div>
        </div>

        {/* Right Solid Red Cart Button */}
        <button
          type="button"
          onClick={openCart}
          className="px-4 py-2 rounded-full bg-[#E31837] hover:bg-[#C2132E] text-white font-display font-extrabold text-xs uppercase tracking-wide flex items-center gap-1 shadow-sm active:scale-95 transition-all flex-shrink-0 cursor-pointer"
        >
          <span>Cart</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
