import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { api } from "../../lib/api";
import { formatINR } from "../../lib/utils";
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Search,
  LogOut,
  Package,
  MapPin,
  Heart,
  Shield,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Boxes,
  Gift,
  Compass,
  Cpu,
  Home as HomeIcon,
} from "lucide-react";

const CATEGORY_STRIP = [
  {
    label: "All Drops",
    to: "/shop",
    badgeBg: "bg-red-50 text-[#E31837]",
    icon: Sparkles,
  },
  {
    label: "3D Collectibles",
    to: "/shop?category=collectibles",
    badgeBg: "bg-amber-50 text-amber-600",
    icon: Compass,
  },
  {
    label: "Desk Gear",
    to: "/shop?category=desk-objects",
    badgeBg: "bg-blue-50 text-blue-600",
    icon: Cpu,
  },
  {
    label: "Home Decor",
    to: "/shop?category=home-stuff",
    badgeBg: "bg-emerald-50 text-emerald-700",
    icon: HomeIcon,
  },
  {
    label: "Best Sellers",
    to: "/shop?sort=featured",
    badgeBg: "bg-yellow-50 text-yellow-700",
    icon: Package,
  },
  {
    label: "Under ₹799",
    to: "/shop?sort=price-asc",
    badgeBg: "bg-purple-50 text-purple-600",
    icon: Boxes,
  },
  {
    label: "Win Free Drop",
    to: "/survey",
    badgeBg: "bg-pink-50 text-[#E31837]",
    icon: Gift,
  },
];

export function Header() {
  const { user, logout, isAdmin } = useAuth();
  const { cart, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  // Keyboard shortcut Cmd+K / Ctrl+K for Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    const handleOpenSearchEvent = () => setSearchOpen(true);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("toyz:open-search", handleOpenSearchEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("toyz:open-search", handleOpenSearchEvent);
    };
  }, [searchOpen]);

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setSuggestions([]);
  }, [location.pathname, location.search]);

  // Live Typo-Tolerant Auto-Suggest using DSA fuzzy search
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSuggestionsLoading(true);
      try {
        const res = await api.getProductSuggestions(searchQuery.trim());
        setSuggestions(res.suggestions || []);
      } catch {
        setSuggestions([]);
      } finally {
        setSuggestionsLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const cartCount = cart?.itemCount || 0;

  const accountDisplayName =
    user?.firstName &&
    user.firstName.trim().toLowerCase() !== "the" &&
    user.firstName.trim().length > 1
      ? user.firstName
      : "Account";

  const isCurrent = (path: string, exactSearch = "") => {
    if (exactSearch) {
      return location.pathname === path && location.search.includes(exactSearch);
    }
    return location.pathname === path && !location.search;
  };

  return (
    <>
      {/* ── Top Announcement Marquee (Dawbu Crimson Red) ─────────────── */}
      <div className="bg-[#E31837] text-white py-1.5 sm:py-2 overflow-hidden whitespace-nowrap select-none flex font-display font-bold text-[11px] sm:text-xs tracking-wide">
        <div className="inline-flex gap-8 sm:gap-14 animate-marquee">
          <span>Free Shipping on Orders Above ₹999</span>
          <span>100% Prepaid Precision Studio // Dispatched in 24-48H</span>
          <Link to="/survey" className="underline text-[#FFE600] hover:text-white font-extrabold">
            🎁 Win a Free 3D Printed Drop — Take 2-Min Survey!
          </Link>
          <span>Use Code WELCOME10 for 10% OFF Above ₹999</span>
          <span>Use Code TOYZ20 for ₹200 OFF Above ₹1,999</span>
        </div>
        <div className="inline-flex gap-8 sm:gap-14 animate-marquee" aria-hidden="true">
          <span>Free Shipping on Orders Above ₹999</span>
          <span>100% Prepaid Precision Studio // Dispatched in 24-48H</span>
          <span className="underline text-[#FFE600] font-extrabold">
            🎁 Win a Free 3D Printed Drop — Take 2-Min Survey!
          </span>
          <span>Use Code WELCOME10 for 10% OFF Above ₹999</span>
          <span>Use Code TOYZ20 for ₹200 OFF Above ₹1,999</span>
        </div>
      </div>

      {/* ── Main Navigation Header ───────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Mobile Bar (< lg): Left icons | Centered Logo | Right icons (matches Dawbu mobile nav) */}
          <div className="flex lg:hidden items-center justify-between h-14 relative">
            {/* Left Group: Hamburger, Home, Giveaway, Search */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-1.5 rounded-lg text-ink hover:bg-gray-100 cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                to="/"
                className={`p-1.5 rounded-lg transition-colors ${
                  location.pathname === "/" ? "text-[#E31837]" : "text-ink hover:bg-gray-100"
                }`}
                aria-label="Home"
              >
                <HomeIcon className="w-5 h-5" />
              </Link>
              <Link
                to="/survey"
                className={`p-1.5 rounded-lg transition-colors ${
                  location.pathname === "/survey" ? "text-[#E31837]" : "text-ink hover:bg-gray-100"
                }`}
                aria-label="Win a free drop"
                title="Win a free drop"
              >
                <Gift className="w-5 h-5" />
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-1.5 rounded-lg text-ink hover:bg-gray-100 cursor-pointer"
                aria-label="Search drops"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Center Emblem (Absolute centered vertically & horizontally) */}
            <Link
              to="/"
              className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center group"
              aria-label="THE TOYZ DEPT. Home"
            >
              <div className="w-7 h-7 rounded-lg bg-[#E31837] flex items-center justify-center text-white font-display font-extrabold text-sm shadow-sm">
                T
              </div>
              <span className="font-display font-extrabold text-[8px] tracking-widest text-ink uppercase mt-0.5 leading-none">
                TOYZ DEPT
              </span>
            </Link>

            {/* Right Group: Account, Wishlist, Shopping Bag */}
            <div className="flex items-center gap-1">
              <Link
                to={user ? "/account" : "/login"}
                className="p-1.5 rounded-lg text-ink hover:bg-gray-100"
                aria-label={user ? "Account" : "Sign In"}
              >
                <User className="w-5 h-5" />
              </Link>
              <Link
                to={user ? "/account?tab=wishlist" : "/login"}
                className="p-1.5 rounded-lg text-ink hover:bg-gray-100"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>
              <button
                type="button"
                onClick={openCart}
                className="relative p-1.5 rounded-lg text-ink hover:bg-gray-100 cursor-pointer"
                aria-label={`Shopping bag with ${cartCount} items`}
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E31837] text-white text-[9px] font-display font-extrabold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Desktop Bar (lg+) */}
          <div className="hidden lg:flex items-center justify-between h-16 gap-3">
            {/* Left: Brand Icon & Name */}
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <Link
                to="/"
                className="group flex items-center gap-2.5 flex-shrink-0 whitespace-nowrap"
                aria-label="THE TOYZ DEPT. Home"
              >
                <div className="w-9 h-9 rounded-xl bg-[#E31837] flex items-center justify-center text-white font-display font-extrabold text-lg shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
                  T
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-display font-extrabold text-xl tracking-tight text-ink whitespace-nowrap">
                    THE TOYZ DEPT<span className="text-[#E31837]">.</span>
                  </span>
                  <span className="font-mono text-[9px] tracking-widest text-gray-400 uppercase font-bold">
                    BENGALURU // 3D DROPS
                  </span>
                </div>
              </Link>
            </div>

            {/* Center: Clean Horizontal Nav Links */}
            <nav className="hidden lg:flex items-center gap-4 xl:gap-6 font-display font-semibold text-[13px] text-gray-700 whitespace-nowrap">
              <Link
                to="/"
                className={`py-1.5 transition-colors ${
                  isCurrent("/") ? "text-[#E31837] font-bold" : "hover:text-[#E31837]"
                }`}
              >
                Home
              </Link>
              <Link
                to="/shop"
                className={`py-1.5 transition-colors ${
                  isCurrent("/shop") ? "text-[#E31837] font-bold" : "hover:text-[#E31837]"
                }`}
              >
                New Arrivals
              </Link>
              <Link
                to="/shop?category=collectibles"
                className={`py-1.5 transition-colors ${
                  isCurrent("/shop", "category=collectibles")
                    ? "text-[#E31837] font-bold"
                    : "hover:text-[#E31837]"
                }`}
              >
                Collectibles
              </Link>
              <Link
                to="/shop?category=desk-objects"
                className={`py-1.5 transition-colors ${
                  isCurrent("/shop", "category=desk-objects")
                    ? "text-[#E31837] font-bold"
                    : "hover:text-[#E31837]"
                }`}
              >
                Desk Gear
              </Link>
              <Link
                to="/shop?category=home-stuff"
                className={`py-1.5 transition-colors ${
                  isCurrent("/shop", "category=home-stuff")
                    ? "text-[#E31837] font-bold"
                    : "hover:text-[#E31837]"
                }`}
              >
                Home Decor
              </Link>
              <Link
                to="/survey"
                className="px-2.5 py-1 bg-[#FFE600] text-[#111111] font-display font-black text-xs -rotate-1 hover:rotate-0 transition-transform"
              >
                WIN FREE DROP!
              </Link>
              <Link
                to="/track-order"
                className={`py-1.5 transition-colors ${
                  isCurrent("/track-order") ? "text-[#E31837] font-bold" : "hover:text-[#E31837]"
                }`}
              >
                Track Order
              </Link>
              <Link
                to="/contact"
                className={`py-1.5 transition-colors ${
                  isCurrent("/contact") ? "text-[#E31837] font-bold" : "hover:text-[#E31837]"
                }`}
              >
                Bulk Inquiry
              </Link>
            </nav>

            {/* Right Action Icons (Desktop lg+) */}
            <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 rounded-full hover:bg-gray-100 text-ink transition-colors cursor-pointer"
                aria-label="Search drops"
                title="Search catalog (⌘K)"
              >
                <Search className="w-5 h-5" />
              </button>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-900 text-[#FFE600] text-xs font-display font-bold uppercase hover:bg-black transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </Link>
              )}

              <Link
                to={user ? "/account?tab=wishlist" : "/login"}
                className="hidden sm:flex p-2 rounded-full hover:bg-gray-100 text-ink transition-colors"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>

              {user ? (
                <div className="relative group">
                  <Link
                    to="/account"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-gray-100 text-ink transition-colors"
                    aria-label="Customer Account"
                  >
                    <User className="w-5 h-5" />
                    <span className="hidden md:inline font-display font-semibold text-xs truncate max-w-[80px]">
                      {accountDisplayName}
                    </span>
                  </Link>

                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-2xl border border-gray-200 shadow-brutal-lg hidden group-hover:block z-50 overflow-hidden">
                    <div className="p-3 bg-gray-50 border-b border-gray-100">
                      <p className="font-display font-bold text-xs truncate text-ink">
                        {user.firstName} {user.lastName || ""}
                      </p>
                      <p className="font-mono text-[10px] text-gray-500 truncate">{user.email}</p>
                    </div>
                    <div className="py-1 font-display text-xs font-semibold divide-y divide-gray-100">
                      <Link
                        to="/account?tab=orders"
                        className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50"
                      >
                        <Package className="w-3.5 h-3.5 text-gray-500" /> Orders & Invoices
                      </Link>
                      <Link
                        to="/account?tab=wishlist"
                        className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#E31837]" /> Wishlist
                      </Link>
                      <Link
                        to="/account?tab=addresses"
                        className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50"
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-500" /> Addresses
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-[#FFE600] font-bold"
                        >
                          <Shield className="w-3.5 h-3.5" /> Admin Console
                        </Link>
                      )}
                      <button
                        onClick={() => logout()}
                        className="w-full text-left px-4 py-2.5 text-[#E31837] hover:bg-red-50 flex items-center justify-between cursor-pointer"
                      >
                        <span>Sign Out</span>
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="p-2 rounded-full hover:bg-gray-100 text-ink transition-colors flex items-center gap-1"
                  aria-label="Sign In"
                  title="Sign In"
                >
                  <User className="w-5 h-5" />
                </Link>
              )}

              <button
                type="button"
                onClick={openCart}
                className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-[#E31837] hover:text-white text-ink transition-colors cursor-pointer"
                aria-label={`Shopping bag with ${cartCount} items`}
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-display font-bold text-xs">{cartCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Category Icon Bar Strip (Desktop lg+ so mobile matches clean top nav) ── */}
        <div className="hidden lg:block border-t border-gray-100 bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-start sm:justify-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar py-2">
              {CATEGORY_STRIP.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex flex-col items-center gap-1 flex-shrink-0 group cursor-pointer min-w-[60px]"
                  >
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${item.badgeBg} flex items-center justify-center border border-gray-200/70 group-hover:scale-105 group-hover:border-[#E31837]/40 transition-all shadow-sm`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="font-display font-semibold text-[10px] sm:text-[11px] text-gray-700 group-hover:text-[#E31837] whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* ── Search Modal Overlay ─────────────────────────────────────── */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-brutal-xl w-full max-w-2xl p-6 relative animate-scale-in">
            <button
              onClick={() => setSearchOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Close search modal"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display font-extrabold text-xl mb-1 text-ink">
              Search 3D Drops
            </h3>
            <p className="font-body text-xs text-gray-500 mb-4">
              Search dragons, gear cubes, desk planters, fidgets & gifts...
            </p>
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try 'dragon', 'gear cube', 'planter'..."
                  className="input-brutal pl-10"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
              <button type="submit" className="btn-primary py-3 px-6">
                Search
              </button>
            </form>

            {(suggestions.length > 0 || suggestionsLoading) && (
              <div className="mt-4 border border-gray-200 rounded-xl bg-gray-50 divide-y divide-gray-200 max-h-64 overflow-y-auto">
                {suggestionsLoading ? (
                  <div className="p-4 text-center font-body text-xs text-gray-500">
                    Searching catalog...
                  </div>
                ) : (
                  suggestions.map((item) => (
                    <Link
                      key={item.id}
                      to={`/products/${item.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between p-3 hover:bg-white transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.primaryImage}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover border border-gray-200"
                        />
                        <div>
                          <p className="font-display font-bold text-xs text-ink">{item.name}</p>
                          <p className="font-body text-[11px] text-gray-500">{item.categoryName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.basePrice && (
                          <span className="font-display font-bold text-xs text-[#E31837]">
                            {formatINR(item.basePrice)}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="text-gray-400 font-semibold self-center">Trending:</span>
              {["Dragon", "Flexi Rex", "Gear Cube", "Planter", "Cable Dock"].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/shop?search=${encodeURIComponent(term)}`);
                  }}
                  className="px-3 py-1 bg-gray-100 rounded-full hover:bg-[#E31837] hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile Slide-Over Menu Drawer ────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-white h-full shadow-brutal-xl flex flex-col justify-between p-6 z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <span className="font-display font-extrabold text-lg text-ink">
                  THE TOYZ DEPT<span className="text-[#E31837]">.</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-5 flex flex-col gap-1.5 font-display font-bold text-sm">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>Home</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>All 3D Drops</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/shop?category=collectibles"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>Collectibles & Dragons</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/shop?category=desk-objects"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>Desk Gear & Fidgets</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/shop?category=home-stuff"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>Home Decor</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/survey"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl bg-[#FFE600] text-ink flex items-center justify-between"
                >
                  <span>🎁 Win A Free Drop!</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>Track Your Order</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>Bulk Inquiry / Support</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              </nav>
            </div>

            <div className="pt-5 border-t border-gray-200 space-y-2.5">
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-primary w-full text-xs"
                  >
                    My Account ({accountDisplayName})
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="btn-secondary w-full text-xs text-[#E31837]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full text-xs"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
