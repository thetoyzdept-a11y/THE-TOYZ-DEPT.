import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import { ProductCard, StoreProduct } from "../components/shop/ProductCard";
import { Search, ArrowUpDown, X } from "lucide-react";

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get("category") || "";
  const searchQuery = searchParams.get("search") || "";
  const selectedSort = searchParams.get("sort") || "featured";

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          api.getProducts({
            category: selectedCategory || undefined,
            search: searchQuery || undefined,
            sort: selectedSort,
          }),
          api.getCategories(),
        ]);
        setProducts(prodRes.products || []);
        setCategories(catRes.categories || []);
      } catch (err) {
        console.error("Failed to load products", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedCategory, searchQuery, selectedSort]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const getCategoryTitle = () => {
    if (selectedCategory === "collectibles") return "Collectibles & Articulated Beasts";
    if (selectedCategory === "desk-objects") return "Desk Gear & Fidget Toys";
    if (selectedCategory === "home-stuff") return "Brutalist Home Decor";
    return "All 3D Printed Drops";
  };

  return (
    <div className="bg-white min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        {/* ── Page Header ───────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-gray-200 pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium mb-1">
              <Link to="/" className="hover:text-[#E31837]">Home</Link>
              <span>/</span>
              <span className="text-ink font-semibold">Shop</span>
              {selectedCategory && (
                <>
                  <span>/</span>
                  <span className="text-[#E31837] capitalize">{selectedCategory.replace("-", " ")}</span>
                </>
              )}
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-ink tracking-tight">
              {getCategoryTitle()}
            </h1>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE600] text-ink font-display font-extrabold text-xs self-start sm:self-auto">
            {products.length} Drops Available
          </span>
        </div>

        {/* ── Category Pill Filter Tabs + Search & Sort ─────────────── */}
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => updateParam("category", "")}
              className={`px-4 py-2 rounded-full text-xs font-display font-bold border transition-all flex-shrink-0 cursor-pointer ${
                selectedCategory === ""
                  ? "bg-[#E31837] text-white border-[#E31837]"
                  : "bg-white text-ink border-gray-300 hover:border-[#E31837]"
              }`}
            >
              All Drops
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam("category", cat.slug)}
                className={`px-4 py-2 rounded-full text-xs font-display font-bold border transition-all flex-shrink-0 cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-[#E31837] text-white border-[#E31837]"
                    : "bg-white text-ink border-gray-300 hover:border-[#E31837]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => updateParam("search", e.target.value)}
                placeholder="Search dragons, cubes, planters..."
                aria-label="Search drops"
                className="w-full bg-[#F5F6F8] border border-gray-200 rounded-full px-4 py-2.5 pl-10 text-xs sm:text-sm text-ink focus:outline-none focus:bg-white focus:border-[#E31837]"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => updateParam("search", "")}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-ink cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-display font-bold text-gray-500 flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
              </span>
              <select
                value={selectedSort}
                onChange={(e) => updateParam("sort", e.target.value)}
                aria-label="Sort products"
                className="bg-white border border-gray-300 rounded-full px-3.5 py-2 text-xs font-display font-bold text-ink focus:outline-none focus:border-[#E31837] cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Drops</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── 6-Column Dawbu Product Grid ───────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center bg-[#F8F9FA] rounded-3xl border border-gray-200 px-6">
            <h3 className="font-display font-extrabold text-xl text-ink mb-2">
              No Matching Drops Found
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">
              Try a different keyword or clear your filters to browse all 3D printed collectibles.
            </p>
            <button type="button" onClick={clearAllFilters} className="btn-primary text-xs">
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
