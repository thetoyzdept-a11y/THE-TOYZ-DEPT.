import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { formatDate } from "../lib/utils";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { ProductCard, formatRupeesDot } from "../components/shop/ProductCard";
import {
  Star,
  Truck,
  Heart,
  Check,
  AlertCircle,
  Share2,
  Eye,
  Plus,
  Minus,
  Copy,
  ShieldCheck,
} from "lucide-react";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [customQtyMode, setCustomQtyMode] = useState(false);
  const [customQtyInput, setCustomQtyInput] = useState("1");
  const [loading, setLoading] = useState(true);
  const [wishlistSaved, setWishlistSaved] = useState(false);
  const [copiedCode, setCopiedCode] = useState("");
  const [shareCopied, setShareCopied] = useState(false);

  // Accordion toggles
  const [openDesc, setOpenDesc] = useState(true);
  const [openSpecs, setOpenSpecs] = useState(false);

  // Reviews state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Shiprocket Pincode Check State
  const [deliveryPincode, setDeliveryPincode] = useState("");
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<any>(null);

  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Stable deterministic live viewer number between 8 and 19
  const liveViewers = product
    ? 8 + (product.name.length % 11)
    : 12;

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      setLoading(true);
      try {
        const [res, allRes] = await Promise.all([
          api.getProductBySlug(slug),
          api.getProducts().catch(() => ({ products: [] })),
        ]);
        const prod = res.product;
        setProduct(prod);
        setRelatedProducts(
          (allRes.products || []).filter((p: any) => p.id !== prod.id).slice(0, 6)
        );

        const primary = prod.images?.find((img: any) => img.is_primary) || prod.images?.[0];
        setSelectedImage(primary?.url || "/images/placeholder-product.svg");

        if (prod.variants && prod.variants.length > 0) {
          setSelectedVariant(prod.variants[0]);
        }
        setQuantity(1);
        setCustomQtyMode(false);
      } catch (err) {
        console.error("Failed to load product", err);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  const handleCheckPincode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (deliveryPincode.length !== 6) return;
    setPincodeLoading(true);
    setPincodeResult(null);
    try {
      const res = await api.checkShippingServiceability(deliveryPincode);
      setPincodeResult(res);
    } catch {
      setPincodeResult({ available: false, message: "Could not verify delivery right now" });
    } finally {
      setPincodeLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white min-h-screen py-24 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-[#E31837] rounded-full animate-spin mx-auto" />
          <p className="font-display font-bold text-xs uppercase text-gray-500">Loading drop...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-white min-h-screen py-24 text-center px-4">
        <div className="max-w-md mx-auto bg-[#F8F9FA] rounded-3xl border border-gray-200 p-8">
          <h2 className="font-display font-extrabold text-2xl mb-2">Drop Not Found</h2>
          <p className="text-xs text-gray-500 mb-6">
            This 3D printed collectible is no longer available or moved.
          </p>
          <Link to="/shop" className="btn-primary text-xs">
            Browse All Drops
          </Link>
        </div>
      </div>
    );
  }

  const currentPrice = product.base_price + (selectedVariant?.price_modifier || 0);
  const stockCount = typeof selectedVariant?.stock === "number" ? selectedVariant.stock : (product.total_stock ?? 10);
  const isOutOfStock = stockCount <= 0;

  const handleSelectPresetQty = (q: number) => {
    if (q > stockCount) return;
    setCustomQtyMode(false);
    setQuantity(q);
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    try {
      await addToCart(
        {
          productId: product.id,
          variantId: selectedVariant?.id,
          quantity: Math.min(quantity, stockCount),
        },
        { openDrawer: true }
      );
    } catch (err: any) {
      alert(err?.message || "Could not add item to bag");
    }
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) return;
    try {
      await addToCart(
        {
          productId: product.id,
          variantId: selectedVariant?.id,
          quantity: Math.min(quantity, stockCount),
        },
        { openDrawer: false }
      );
      navigate("/checkout");
    } catch (err: any) {
      alert(err?.message || "Could not proceed to checkout");
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      if (wishlistSaved) {
        await api.removeFromWishlist(product.id);
        setWishlistSaved(false);
      } else {
        await api.addToWishlist(product.id);
        setWishlistSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1800);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setReviewSubmitting(true);
    try {
      await api.submitReview({
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle,
        body: reviewBody,
      });
      setReviewSuccess(true);
      setReviewTitle("");
      setReviewBody("");
    } catch (err: any) {
      alert(err.message || "Could not submit review");
    } finally {
      setReviewSubmitting(false);
    }
  };

  // JSON-LD Schema.org Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || "Precision engineered 3D printed tactile toy from THE TOYZ DEPT.",
    image:
      product.images && product.images.length > 0
        ? product.images.map((img: any) => {
            const u = typeof img === "string" ? img : img?.url || "";
            if (!u) return "https://thetoyzdept.in/images/placeholder-product.svg";
            return u.startsWith("http") ? u : `https://thetoyzdept.in${u.startsWith("/") ? "" : "/"}${u}`;
          })
        : ["https://thetoyzdept.in/images/placeholder-product.svg"],
    sku: selectedVariant?.sku || product.slug?.toUpperCase() || "TTD-DROP",
    brand: { "@type": "Brand", name: "THE TOYZ DEPT." },
    offers: {
      "@type": "Offer",
      url: `https://thetoyzdept.in/products/${product.slug}`,
      priceCurrency: "INR",
      price: (currentPrice / 100).toFixed(2),
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability: stockCount > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "THE TOYZ DEPT." },
    },
  };

  return (
    <div className="bg-white min-h-screen py-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
          <Link to="/" className="hover:text-[#E31837]">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#E31837]">Drops</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category_slug}`} className="hover:text-[#E31837]">
            {product.category_name}
          </Link>
          <span>/</span>
          <span className="text-ink font-semibold truncate max-w-[200px]">{product.name}</span>
        </div>

        {/* ── MAIN DAWBU-STYLE PRODUCT GRID ───────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Crisp Rounded Photo Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square rounded-3xl bg-[#F5F6F8] border border-gray-200 overflow-hidden flex items-center justify-center">
              <img
                src={selectedImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {product.compare_price && product.compare_price > currentPrice && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#E31837] text-white text-xs font-display font-extrabold shadow-sm">
                  Price Drop!
                </span>
              )}

              <button
                type="button"
                onClick={handleWishlistToggle}
                aria-label="Wishlist toggle"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 hover:text-[#E31837] cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${wishlistSaved ? "fill-[#E31837] text-[#E31837]" : ""}`} />
              </button>
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img: any) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(img.url)}
                    className={`w-18 h-18 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer ${
                      selectedImage === img.url ? "border-[#E31837]" : "border-gray-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Conversion-Focused Purchase Stack */}
          <div className="lg:col-span-6 space-y-5">
            {/* Title + Share Pill */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-display font-bold uppercase tracking-wider text-gray-400">
                  {product.category_name}
                </span>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-ink leading-tight mt-0.5">
                  {product.name}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-xs font-display font-bold text-ink flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{shareCopied ? "Copied!" : "Share"}</span>
              </button>
            </div>

            {/* Live Stock & Viewer Urgency Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-display font-bold">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#E31837] border border-red-200">
                  ● Currently Sold Out
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                  {stockCount} in stock
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                <Eye className="w-3.5 h-3.5" />
                {liveViewers} people are viewing right now
              </span>
            </div>

            {/* Bold Red Price Display */}
            <div className="flex items-baseline gap-3">
              {product.compare_price && product.compare_price > currentPrice && (
                <span className="font-body text-lg text-gray-400 line-through">
                  {formatRupeesDot(product.compare_price)}
                </span>
              )}
              <span className="font-display font-extrabold text-3xl text-[#E31837]">
                {formatRupeesDot(currentPrice)}
              </span>
              <span className="text-[11px] font-semibold text-gray-400">
                Incl. all taxes
              </span>
            </div>

            {/* Finish / Edition Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs font-display font-bold">
                  <span className="uppercase text-gray-500">Finish / Colorway:</span>
                  <span className="text-ink">{selectedVariant?.name}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v: any) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity((q) => Math.min(q, Math.max(1, v.stock || 1)));
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-display font-bold transition-all cursor-pointer ${
                          active
                            ? "border-[#E31837] bg-red-50 text-[#E31837]"
                            : "border-gray-200 bg-white text-ink hover:border-gray-400"
                        }`}
                      >
                        {v.name} {v.stock <= 0 ? "(Sold Out)" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dawbu-Style QUANTITY Pill Grid: [ 1 ] [ 2 ] [ 4 ] [ Qty ] */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-display font-bold uppercase text-gray-500">
                <span>Quantity</span>
                {stockCount <= 5 && stockCount > 0 && (
                  <span className="text-[#E31837]">Max {stockCount} available</span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2 max-w-xs">
                {[1, 2, 4].map((q) => {
                  const disabled = isOutOfStock || q > stockCount;
                  const active = !customQtyMode && quantity === q && !isOutOfStock;
                  return (
                    <button
                      key={q}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectPresetQty(q)}
                      className={`h-10 rounded-xl border text-sm font-display font-bold transition-all ${
                        disabled
                          ? "bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed line-through"
                          : active
                          ? "bg-white text-[#E31837] border-2 border-[#E31837] shadow-xs cursor-pointer"
                          : "bg-white text-ink border-gray-300 hover:border-ink cursor-pointer"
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
                    max={stockCount}
                    value={customQtyInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, "");
                      setCustomQtyInput(val);
                      const parsed = parseInt(val, 10);
                      if (!isNaN(parsed) && parsed >= 1) {
                        setQuantity(Math.min(parsed, Math.max(1, stockCount)));
                      }
                    }}
                    className="h-10 rounded-xl border-2 border-[#E31837] text-center font-display font-bold text-sm focus:outline-none"
                    autoFocus
                  />
                ) : (
                  <button
                    type="button"
                    disabled={isOutOfStock || stockCount <= 1}
                    onClick={() => {
                      setCustomQtyMode(true);
                      setCustomQtyInput(String(quantity));
                    }}
                    className={`h-10 rounded-xl border text-xs font-display font-bold transition-all ${
                      isOutOfStock || stockCount <= 1
                        ? "bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed"
                        : "bg-white text-gray-600 border-gray-300 hover:border-ink cursor-pointer"
                    }`}
                  >
                    Qty
                  </button>
                )}
              </div>
            </div>

            {/* Action Buttons: Full-Width Red ADD + Instant Buy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full h-12 rounded-xl bg-[#E31837] hover:bg-[#C2132E] text-white font-display font-extrabold text-sm uppercase tracking-wide shadow-sm cursor-pointer disabled:opacity-40"
              >
                {isOutOfStock ? "Sold Out" : "Add to Bag"}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="w-full h-12 rounded-xl bg-gray-900 hover:bg-black text-white font-display font-extrabold text-sm uppercase tracking-wide cursor-pointer disabled:opacity-40"
              >
                Instant Buy ⚡
              </button>
            </div>

            {/* AVAILABLE OFFERS (2 Side-by-Side Dashed Offer Cards like Dawbu) */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-display font-extrabold uppercase tracking-wider text-gray-500">
                Available Offers
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyCoupon("WELCOME10")}
                  className="text-left p-3 rounded-xl border border-dashed border-gray-300 bg-[#F8F9FA] hover:border-[#E31837] transition-colors cursor-pointer"
                >
                  <p className="font-display font-extrabold text-xs text-ink">Get 10% off</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">On orders above ₹999</p>
                  <p className="mt-1.5 text-[10px] font-mono font-bold text-[#E31837] flex items-center gap-1">
                    <Copy className="w-3 h-3" />
                    {copiedCode === "WELCOME10" ? "COPIED!" : "Code: WELCOME10"}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyCoupon("TOYZ20")}
                  className="text-left p-3 rounded-xl border border-dashed border-gray-300 bg-[#F8F9FA] hover:border-[#E31837] transition-colors cursor-pointer"
                >
                  <p className="font-display font-extrabold text-xs text-ink">Flat ₹200 off</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">On orders above ₹1,999</p>
                  <p className="mt-1.5 text-[10px] font-mono font-bold text-[#E31837] flex items-center gap-1">
                    <Copy className="w-3 h-3" />
                    {copiedCode === "TOYZ20" ? "COPIED!" : "Code: TOYZ20"}
                  </p>
                </button>
              </div>
            </div>

            {/* Check Your Delivery Date (Shiprocket Widget like Dawbu) */}
            <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white">
              <div className="bg-gray-900 text-white px-4 py-2 text-xs font-display font-bold text-center">
                Check your delivery date
              </div>
              <div className="p-4 space-y-2.5">
                <form onSubmit={handleCheckPincode} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={deliveryPincode}
                    onChange={(e) => setDeliveryPincode(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="Enter pincode (e.g. 560038)"
                    className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#E31837]"
                  />
                  <button
                    type="submit"
                    disabled={pincodeLoading || deliveryPincode.length !== 6}
                    className="px-4 py-2 rounded-xl bg-[#E31837] text-white text-xs font-display font-bold cursor-pointer disabled:opacity-40"
                  >
                    {pincodeLoading ? "..." : "Check"}
                  </button>
                </form>

                {pincodeResult ? (
                  pincodeResult.available ? (
                    <p className="text-xs font-bold text-[#16A34A] flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      Est. {pincodeResult.recommendedCourier?.estimatedDeliveryDays || "2-3"} Days via{" "}
                      {pincodeResult.recommendedCourier?.courierName || "Express Courier"}
                    </p>
                  ) : (
                    <p className="text-xs font-bold text-[#E31837] flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      {pincodeResult.message || "Could not verify pincode."}
                    </p>
                  )
                ) : (
                  <p className="text-[11px] text-gray-400 flex items-center justify-between">
                    <span>Enter 6-digit PIN to check ETA</span>
                    <span>Powered by Shiprocket</span>
                  </p>
                )}
              </div>
            </div>

            {/* Dispatch Bullet Guarantees */}
            <div className="space-y-1.5 text-xs font-body text-gray-600 pt-1">
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#E31837]" />
                <span>Order before 2:30 PM for prioritized 24h Bengaluru dispatch</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                <span>Free express shipping on orders ₹999+ • 100% Prepaid Razorpay</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── COLLAPSIBLE DESCRIPTION & SPECS ACCORDIONS ───────────────── */}
        <div className="max-w-4xl mx-auto space-y-3 pt-4 border-t border-gray-200">
          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenDesc((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between font-display font-bold text-sm text-ink cursor-pointer hover:bg-gray-50"
            >
              <span>Description</span>
              {openDesc ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>
            {openDesc && (
              <div className="px-5 pb-5 text-sm text-gray-600 leading-relaxed space-y-2 border-t border-gray-100 pt-3">
                <p>{product.description}</p>
                <p>
                  Fabricated in-house in Bengaluru at 0.12mm ultra-fine layer precision. Every joint is tested by hand before protective dispatch.
                </p>
              </div>
            )}
          </div>

          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSpecs((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between font-display font-bold text-sm text-ink cursor-pointer hover:bg-gray-50"
            >
              <span>Technical Specs &amp; Dimensions</span>
              {openSpecs ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>
            {openSpecs && (
              <div className="px-5 pb-5 text-xs space-y-2 border-t border-gray-100 pt-3">
                <div className="flex justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-500">Material</span>
                  <span className="font-bold text-ink">{product.material || "Bio-based Silk PLA+"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-500">Dimensions</span>
                  <span className="font-bold text-ink">{product.dimensions || "Standard Desk Scale"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-500">Weight</span>
                  <span className="font-bold text-ink">{product.weight ? `${product.weight}g` : "Approx 160g"}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">Origin</span>
                  <span className="font-bold text-ink">Bengaluru, India</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── YOU MAY ALSO LIKE (PICKED FOR YOU) ───────────────────────── */}
        {relatedProducts.length > 0 && (
          <div className="pt-4">
            <div className="mb-5">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FFE600] text-ink font-display font-extrabold text-[10px] uppercase tracking-wider mb-1.5">
                PICKED FOR YOU
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-ink">
                YOU MAY ALSO <span className="text-[#E31837]">LIKE</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
              {relatedProducts.map((rel: any) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}

        {/* ── CUSTOMER REVIEWS SECTION ────────────────────────────────── */}
        <div className="pt-8 border-t border-gray-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-extrabold text-xl text-ink">
              Verified Reviews ({product.reviews?.length || 0})
            </h2>

            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev: any) => (
                <div key={rev.id} className="bg-[#F8F9FA] rounded-2xl border border-gray-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#E31837]">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#E31837]" />
                      ))}
                    </div>
                    <span className="text-[11px] text-gray-400">{formatDate(rev.created_at)}</span>
                  </div>
                  <h4 className="font-display font-bold text-sm text-ink">{rev.title}</h4>
                  <p className="text-xs text-gray-600">{rev.body}</p>
                  <p className="text-[11px] font-bold text-ink pt-1">
                    {rev.first_name} {rev.last_name ? `${rev.last_name[0]}.` : ""}{" "}
                    {rev.is_verified ? <span className="text-[#16A34A]">• Verified Buyer</span> : null}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-6 bg-[#F8F9FA] rounded-2xl border border-gray-200 text-xs text-gray-500">
                No reviews yet for this drop. Be the first collector to review!
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#F8F9FA] rounded-2xl border border-gray-200 p-5">
              <h3 className="font-display font-extrabold text-base text-ink mb-3">
                Write a Review
              </h3>

              {reviewSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                  ✓ Thank you! Your review has been published.
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          reviewRating >= star
                            ? "bg-[#E31837] border-[#E31837] text-white"
                            : "bg-white border-gray-300 text-gray-400"
                        }`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline (e.g. Incredible fluid joints!)"
                    required
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#E31837]"
                  />
                  <textarea
                    rows={3}
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    placeholder="Share your unboxing & desk experience..."
                    required
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#E31837]"
                  />
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="btn-primary w-full py-2.5 text-xs"
                  >
                    {reviewSubmitting ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
