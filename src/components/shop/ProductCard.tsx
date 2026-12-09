import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Check, AlertCircle } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";

export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  compare_price?: number | null;
  primary_image?: string | null;
  category_name?: string | null;
  category_slug?: string | null;
  material?: string | null;
  short_description?: string | null;
  total_stock?: number | null;
  is_featured?: number | boolean;
  show_in_hero?: number | boolean;
  show_in_most_searched?: number | boolean;
  show_in_fan_favourites?: number | boolean;
  show_in_new_arrivals?: number | boolean;
}

interface ProductCardProps {
  product: StoreProduct;
  compact?: boolean;
  onDarkBackground?: boolean;
}

export function formatRupeesDot(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `Rs. ${rupees.toLocaleString("en-IN")}.00`;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, openCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const stock = typeof product.total_stock === "number" ? product.total_stock : 99;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;
  const hasPriceDrop = Boolean(product.compare_price && product.compare_price > product.base_price);

  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [customQtyMode, setCustomQtyMode] = useState(false);
  const [customQtyInput, setCustomQtyInput] = useState("1");
  const [adding, setAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [cardError, setCardError] = useState("");
  const [wishlisted, setWishlisted] = useState(false);

  const handleSelectPresetQty = (qty: number) => {
    if (qty > stock) return;
    setCustomQtyMode(false);
    setSelectedQty(qty);
    setCardError("");
  };

  const handleCustomQtyChange = (val: string) => {
    const clean = val.replace(/[^0-9]/g, "");
    setCustomQtyInput(clean);
    const parsed = parseInt(clean, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      const clamped = Math.min(parsed, Math.max(1, stock));
      setSelectedQty(clamped);
    }
  };

  const handleAdd = async () => {
    if (isOutOfStock || adding) return;
    const qtyToAdd = Math.min(Math.max(1, selectedQty), stock);
    setAdding(true);
    setCardError("");
    try {
      await addToCart({ productId: product.id, quantity: qtyToAdd }, { openDrawer: false });
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 1400);
    } catch (err: any) {
      setCardError(err?.message || "Limit reached");
      setTimeout(() => setCardError(""), 3000);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      if (wishlisted) {
        await api.removeFromWishlist(product.id);
        setWishlisted(false);
      } else {
        await api.addToWishlist(product.id);
        setWishlisted(true);
      }
    } catch {
      // ignore quietly
    }
  };

  return (
    <div className="bg-white rounded-2xl border-[1.5px] border-[#111111] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_6px_0_#111111] group relative">
      {/* Edge-to-Edge Top Image Stage */}
      <div>
        <Link
          to={`/products/${product.slug}`}
          className="block relative aspect-square bg-[#F4F6F9] overflow-hidden border-b border-black/10"
        >
          <img
            src={product.primary_image || "/images/placeholder-product.svg"}
            alt={product.name}
            width={400}
            height={400}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isOutOfStock ? "opacity-50 grayscale" : ""
            }`}
          />

          {/* Top-Left Badge */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {isOutOfStock ? (
              <span className="px-2 py-0.5 rounded-full bg-[#111111] text-white text-[9px] sm:text-[10px] font-display font-extrabold uppercase tracking-wide shadow-sm">
                Sold Out
              </span>
            ) : isLowStock ? (
              <span className="px-2 py-0.5 rounded-full bg-[#FFE600] text-[#111111] border border-[#111111] text-[9px] sm:text-[10px] font-display font-extrabold uppercase tracking-wide">
                Only {stock} Left
              </span>
            ) : hasPriceDrop ? (
              <span className="px-2 py-0.5 rounded-full bg-[#D91E2A] text-white text-[9px] sm:text-[10px] font-display font-extrabold uppercase tracking-wide shadow-sm">
                Price Drop
              </span>
            ) : null}
          </div>

          {/* Top-Right Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={`Save ${product.name} to wishlist`}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 border border-black/15 flex items-center justify-center text-gray-500 hover:text-[#D91E2A] shadow-sm transition-colors z-10 cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                wishlisted ? "fill-[#D91E2A] text-[#D91E2A]" : ""
              }`}
            />
          </button>
        </Link>
      </div>

      {/* Crisp White Content Stage */}
      <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
        {/* Title */}
        <Link
          to={`/products/${product.slug}`}
          className="block font-display font-extrabold text-[12px] sm:text-[13px] text-[#111111] hover:text-[#D91E2A] transition-colors leading-snug line-clamp-2 min-h-[2.2rem]"
        >
          {product.name}
        </Link>

        <div className="space-y-2">
          {/* Quick Qty Selector Row: [ 1 ] [ 2 ] [ 4 ] [ Qty ] (Active = Crisp Red!) */}
          <div className="grid grid-cols-4 gap-1">
            {[1, 2, 4].map((q) => {
              const disabled = isOutOfStock || q > stock;
              const active = !customQtyMode && selectedQty === q && !isOutOfStock;
              return (
                <button
                  key={q}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectPresetQty(q)}
                  title={disabled ? `Only ${stock} available` : `Select quantity ${q}`}
                  className={`h-6 sm:h-7 rounded-md text-[10px] sm:text-[11px] font-display font-extrabold border transition-all flex items-center justify-center ${
                    disabled
                      ? "bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed line-through"
                      : active
                      ? "bg-[#D91E2A] text-white border-[#D91E2A] cursor-pointer"
                      : "bg-white text-[#111111] border-gray-300 hover:border-[#111111] cursor-pointer"
                  }`}
                >
                  {q}
                </button>
              );
            })}

            {customQtyMode && !isOutOfStock ? (
              <input
                type="number"
                min={1}
                max={stock}
                value={customQtyInput}
                onChange={(e) => handleCustomQtyChange(e.target.value)}
                onBlur={() => {
                  const n = Math.min(Math.max(1, parseInt(customQtyInput || "1", 10) || 1), stock);
                  setCustomQtyInput(String(n));
                  setSelectedQty(n);
                }}
                aria-label="Custom quantity"
                className="h-6 sm:h-7 rounded-md text-[10px] sm:text-[11px] font-display font-bold border border-[#D91E2A] text-center text-[#111111] bg-white focus:outline-none px-0.5"
                autoFocus
              />
            ) : (
              <button
                type="button"
                disabled={isOutOfStock || stock <= 1}
                onClick={() => {
                  setCustomQtyMode(true);
                  setCustomQtyInput(String(selectedQty));
                }}
                title={stock <= 1 ? `Max ${stock} unit available` : "Enter custom quantity"}
                className={`h-6 sm:h-7 rounded-md text-[10px] font-display font-bold border transition-all flex items-center justify-center ${
                  isOutOfStock || stock <= 1
                    ? "bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-600 border-gray-300 hover:border-[#111111] hover:text-[#111111] cursor-pointer"
                }`}
              >
                Qty
              </button>
            )}
          </div>

          {/* Inline Error Toast if stock limit hit */}
          {cardError && (
            <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-[#D91E2A] bg-red-50 border border-red-200 rounded-md px-1.5 py-0.5">
              <span className="truncate flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                {cardError}
              </span>
              <button
                type="button"
                onClick={openCart}
                className="underline font-bold flex-shrink-0 cursor-pointer"
              >
                Bag
              </button>
            </div>
          )}

          {/* Dawbu Signature Side-by-Side Row: Price (Left) + Rounded ADD Pill (Right) */}
          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <div className="min-w-0 leading-tight">
              {hasPriceDrop && product.compare_price && (
                <span className="block font-body text-[10px] text-gray-400 line-through truncate">
                  {formatRupeesDot(product.compare_price)}
                </span>
              )}
              <span className="block font-display font-extrabold text-xs sm:text-[13px] text-[#D91E2A] truncate">
                {formatRupeesDot(product.base_price)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={isOutOfStock || adding}
              className={`px-3 sm:px-4 h-7 sm:h-8 rounded-full font-display font-extrabold text-[11px] uppercase tracking-wide transition-all flex items-center justify-center gap-1 flex-shrink-0 ${
                isOutOfStock
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : addedSuccess
                  ? "bg-[#16A34A] text-white cursor-pointer"
                  : "bg-[#D91E2A] hover:bg-[#B81620] text-white active:scale-95 cursor-pointer"
              }`}
            >
              {isOutOfStock ? (
                "OUT"
              ) : adding ? (
                "..."
              ) : addedSuccess ? (
                <>
                  <Check className="w-3 h-3" /> OK
                </>
              ) : (
                "ADD"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
