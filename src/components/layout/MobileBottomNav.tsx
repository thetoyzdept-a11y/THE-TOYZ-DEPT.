import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, Search, MessageCircle, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext";

export function MobileBottomNav() {
  const location = useLocation();
  const { cart, openCart, isOpen } = useCart();

  const hiddenPaths = ["/admin", "/checkout", "/login", "/register", "/reset-password"];
  if (isOpen || hiddenPaths.some((p) => location.pathname.startsWith(p))) {
    return null;
  }

  const cartCount = cart?.itemCount || 0;
  const isHome = location.pathname === "/";
  const isShop = location.pathname.startsWith("/shop") || location.pathname.startsWith("/products");

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] h-16 px-1 grid grid-cols-5 items-center print:hidden"
    >
      {/* 1. Home */}
      <Link
        to="/"
        className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
          isHome ? "text-[#E31837]" : "text-gray-600 hover:text-ink"
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="font-display font-bold text-[10px] leading-none">Home</span>
      </Link>

      {/* 2. Drops / Shop */}
      <Link
        to="/shop"
        className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
          isShop ? "text-[#E31837]" : "text-gray-600 hover:text-ink"
        }`}
      >
        <LayoutGrid className="w-5 h-5" />
        <span className="font-display font-bold text-[10px] leading-none">Drops</span>
      </Link>

      {/* 3. Search */}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("toyz:open-search"))}
        className="flex flex-col items-center justify-center gap-0.5 py-1 text-gray-600 hover:text-ink cursor-pointer"
      >
        <Search className="w-5 h-5" />
        <span className="font-display font-bold text-[10px] leading-none">Search</span>
      </button>

      {/* 4. Help */}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("toyz:open-help"))}
        className="flex flex-col items-center justify-center gap-0.5 py-1 text-gray-600 hover:text-ink cursor-pointer"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="font-display font-bold text-[10px] leading-none">Help</span>
      </button>

      {/* 5. Cart */}
      <button
        type="button"
        onClick={openCart}
        className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-gray-600 hover:text-[#E31837] cursor-pointer"
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#E31837] text-white text-[9px] font-display font-extrabold flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </div>
        <span className="font-display font-bold text-[10px] leading-none">Cart</span>
      </button>
    </nav>
  );
}
