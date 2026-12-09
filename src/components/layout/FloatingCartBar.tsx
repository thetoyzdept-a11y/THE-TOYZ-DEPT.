import React from "react";
import { useLocation } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../lib/utils";
import { ChevronRight, ShoppingBag } from "lucide-react";

export function FloatingCartBar() {
  const { cart, openCart, isOpen } = useCart();
  const location = useLocation();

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
  const tier2Target = 199900;
  const remainingForTier2 = Math.max(0, tier2Target - cart.subtotal);
  const progressPct = Math.min(100, Math.round((cart.subtotal / threshold) * 100));

  if (cart.itemCount === 0 && !["/", "/shop"].includes(location.pathname) && !location.pathname.startsWith("/products")) {
    return null;
  }

  return (
    <div className="fixed bottom-[72px] lg:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-20px)] sm:w-auto sm:min-w-[400px] max-w-md pointer-events-auto print:hidden">
      <div className="bg-white border-[1.5px] border-[#111111] rounded-2xl shadow-[0_4px_0_#111111] p-2 pl-3 flex items-center justify-between gap-3">
        {/* Left Mini Bag Badge */}
        <div className="relative w-9 h-9 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center flex-shrink-0">
          <ShoppingBag className="w-4 h-4 text-[#D91E2A]" />
          {cart.itemCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D91E2A] text-white text-[9px] font-display font-extrabold flex items-center justify-center">
              {cart.itemCount}
            </span>
          )}
        </div>

        {/* Center Status & Amber Progress Bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-display font-bold text-[#111111] truncate">
            {cart.itemCount === 0 ? (
              <span className="truncate">
                🚚 Free Shipping over <span className="text-[#D91E2A] font-extrabold">₹999</span>
              </span>
            ) : cart.subtotal <= 500 ? (
              <span className="truncate">
                Add <span className="text-[#D91E2A] font-extrabold">{formatINR(remainingForFreeShip)}</span> for{" "}
                <span className="text-[#16A34A] font-extrabold">10% OFF</span> • {cart.itemCount} items
              </span>
            ) : remainingForFreeShip > 0 ? (
              <span className="truncate">
                Add <span className="text-[#D91E2A] font-extrabold">{formatINR(remainingForFreeShip)}</span> for Free Shipping •{" "}
                <span className="text-[#16A34A] font-extrabold">10% OFF</span>
              </span>
            ) : remainingForTier2 > 0 ? (
              <span className="text-[#16A34A] truncate font-extrabold">
                ✓ Free Shipping • Add {formatINR(remainingForTier2)} → ₹200 OFF
              </span>
            ) : (
              <span className="text-[#16A34A] truncate font-extrabold">
                🎉 Free Shipping + TOYZ20 Unlocked!
              </span>
            )}
          </div>

          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1.5">
            <div
              className="h-full bg-gradient-to-r from-[#D91E2A] via-amber-400 to-[#16A34A] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(cart.itemCount > 0 ? 18 : 6, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Right Crisp Red Cart Button */}
        <button
          type="button"
          onClick={openCart}
          className="px-3.5 py-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] text-white font-display font-extrabold text-xs tracking-wide flex items-center gap-1 active:scale-95 transition-all flex-shrink-0 cursor-pointer"
        >
          <span>Cart</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
