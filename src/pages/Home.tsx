import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { ProductCard, StoreProduct } from "../components/shop/ProductCard";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Gift,
} from "lucide-react";

const HERO_SLIDES = [
  {
    id: "drop",
    bgClass: "bg-gradient-to-br from-[#0C4A38] via-[#093D2E] to-[#062B20]",
    accentText: "text-emerald-200",
    headlineColor: "text-white",
    accentPill: "Code: WELCOME10 • 10% OFF",
    ctaBg: "bg-[#FFE600] text-[#111111]",
    eyebrow: "BENGALURU 3D STUDIO",
    title: "Tactile Desk Toys",
    subtitle: "48-joint articulated dragons, kinetic gear cubes & minimalist desk gear.",
    ctaLabel: "Shop Drops",
    ctaLink: "/shop",
    image: "/images/products/dragon-1.jpg",
    productName: "Articulated Cyber Dragon",
    productPrice: "Rs. 1,299",
    productLink: "/products/articulated-cyber-dragon",
  },
  {
    id: "combo",
    bgClass: "bg-gradient-to-br from-[#141821] via-[#1C2230] to-[#11151E]",
    accentText: "text-amber-300",
    headlineColor: "text-white",
    accentPill: "Code: TOYZ20 • ₹200 OFF",
    ctaBg: "bg-[#E51E2B] text-white",
    eyebrow: "FREE SHIPPING ABOVE ₹999",
    title: "Build Your Desk Pack",
    subtitle: "Stack articulated collectibles & fidgets with 24–48h Bengaluru express dispatch.",
    ctaLabel: "Explore Bestsellers",
    ctaLink: "/shop?sort=featured",
    image: "/images/products/rex-1.jpg",
    productName: "Mecha Flexi Rex",
    productPrice: "Rs. 899",
    productLink: "/products/mecha-flexi-rex",
  },
  {
    id: "giveaway",
    bgClass: "bg-gradient-to-br from-[#4C1D3D] via-[#3B152F] to-[#290D20]",
    accentText: "text-pink-200",
    headlineColor: "text-white",
    accentPill: "Monthly Free Drop Live",
    ctaBg: "bg-[#FFE600] text-[#111111]",
    eyebrow: "COLLECTOR SURVEY GIVEAWAY",
    title: "Win A Free Toy Drop",
    subtitle: "Take our 2-minute survey for a chance to win & unlock an instant discount code.",
    ctaLabel: "Enter Giveaway",
    ctaLink: "/survey",
    image: "/images/products/cube-1.jpg",
    productName: "Kinetic Fidget Gear Cube",
    productPrice: "Rs. 499",
    productLink: "/products/kinetic-fidget-gear-cube",
  },
];

const HOME_FAQS = [
  {
    q: "What are 3D printed articulated toys and how do they move without assembly?",
    a: "Our articulated dragons, dinosaurs, and kinetic serpents are engineered using print-in-place additive manufacturing. Each interlocking hinge is printed simultaneously with 0.12–0.16mm clearances so every model bends and flexes right out of the box with zero assembly.",
  },
  {
    q: "Why is THE TOYZ DEPT. 100% prepaid with no COD?",
    a: "Eliminating Cash on Delivery prevents transit damage from RTO handling, cuts out unnecessary fees, and keeps collector pricing lower while guaranteeing fast 24–48h dispatch via Shiprocket air express.",
  },
  {
    q: "How fast is shipping from Bengaluru across India?",
    a: "Orders placed before 2:30 PM are prioritized for next/same-day studio dispatch from Bengaluru via BlueDart, Delhivery, and DTDC. Orders ₹999+ qualify for 100% Free Express Shipping.",
  },
  {
    q: "What materials do you print with?",
    a: "We use bio-based silk PLA+ and tough PETG — non-toxic, odorless, durable, and finished with vibrant dual-tone pigments.",
  },
  {
    q: "How do I join the Free Drop Giveaway?",
    a: "Visit /survey and complete our quick 2-minute product survey to get an instant coupon plus a raffle ticket for our monthly free articulated toy giveaway.",
  },
];

const POLKA_PATTERN_STYLE: React.CSSProperties = {
  backgroundColor: "#E51E2B",
  backgroundImage:
    "radial-gradient(rgba(255, 255, 255, 0.16) 4px, transparent 4px)",
  backgroundSize: "34px 34px",
};

function OrganicWaveDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div
      className={`w-full overflow-hidden leading-none select-none ${
        flip ? "rotate-180" : ""
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-20 block"
      >
        <defs>
          <pattern
            id={flip ? "wave-dots-flip" : "wave-dots"}
            width="34"
            height="34"
            patternUnits="userSpaceOnUse"
          >
            <rect width="34" height="34" fill="#E51E2B" />
            <circle cx="17" cy="17" r="4" fill="rgba(255,255,255,0.16)" />
          </pattern>
        </defs>
        <path
          d="M0,78 C120,115 240,115 360,72 C480,28 600,10 720,42 C840,74 960,112 1080,68 C1200,24 1320,18 1440,56 L1440,110 L0,110 Z"
          fill={`url(#${flip ? "wave-dots-flip" : "wave-dots"})`}
        />
      </svg>
    </div>
  );
}

export function HomePage() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [arrivalTab, setArrivalTab] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const prodRes = await api.getProducts();
        setProducts(prodRes.products || []);
      } catch (err) {
        console.error("Failed to load home data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const scrollCarousel = (dir: "left" | "right") => {
    if (!carouselRef.current) return;
    const offset = dir === "left" ? -460 : 460;
    carouselRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const isFlagOn = (val: any, defaultVal = false) =>
    val === undefined || val === null ? defaultVal : Boolean(Number(val));

  const heroProducts = products.filter((p) => isFlagOn(p.show_in_hero, false));
  const HERO_THEMES = [
    {
      bgClass: "bg-gradient-to-br from-[#0C4A38] via-[#093D2E] to-[#062B20]",
      accentText: "text-emerald-200",
      headlineColor: "text-white",
      accentPill: "Code: WELCOME10 • 10% OFF",
      ctaBg: "bg-[#FFE600] text-[#111111]",
      eyebrow: "FEATURED HERO DROP",
    },
    {
      bgClass: "bg-gradient-to-br from-[#141821] via-[#1C2230] to-[#11151E]",
      accentText: "text-amber-300",
      headlineColor: "text-white",
      accentPill: "Code: TOYZ20 • ₹200 OFF",
      ctaBg: "bg-[#E51E2B] text-white",
      eyebrow: "STUDIO SPOTLIGHT",
    },
    {
      bgClass: "bg-gradient-to-br from-[#4C1D3D] via-[#3B152F] to-[#290D20]",
      accentText: "text-pink-200",
      headlineColor: "text-white",
      accentPill: "Free Shipping Above ₹999",
      ctaBg: "bg-[#FFE600] text-[#111111]",
      eyebrow: "LIMITED PRECISION DROP",
    },
  ];

  const activeHeroSlides =
    heroProducts.length > 0
      ? heroProducts.map((p, idx) => {
          const theme = HERO_THEMES[idx % HERO_THEMES.length];
          return {
            id: p.id,
            ...theme,
            eyebrow: p.category_name ? `${p.category_name.toUpperCase()} // HERO DROP` : theme.eyebrow,
            title: p.name,
            subtitle:
              p.short_description ||
              "Precision engineered in Bengaluru with 0.12mm tolerances & fast 24–48h dispatch.",
            ctaLabel: "View Drop",
            ctaLink: `/products/${p.slug}`,
            image: p.primary_image || "/images/products/dragon-1.jpg",
            productName: p.name,
            productPrice: `Rs. ${Math.round(p.base_price / 100).toLocaleString("en-IN")}`,
            productLink: `/products/${p.slug}`,
          };
        })
      : HERO_SLIDES;

  const mostSearched = products.filter((p) => isFlagOn(p.show_in_most_searched, true));
  const fanFavourites = products.filter((p) => isFlagOn(p.show_in_fan_favourites, true));
  const arrivalsPool = products.filter((p) => isFlagOn(p.show_in_new_arrivals, true));

  const filteredArrivals = arrivalsPool.filter((p) => {
    if (arrivalTab === "all") return true;
    if (arrivalTab === "collectibles") return p.category_slug === "collectibles";
    if (arrivalTab === "desk-objects") return p.category_slug === "desk-objects";
    if (arrivalTab === "home-stuff") return p.category_slug === "home-stuff";
    if (arrivalTab === "price-drop") return Boolean(p.compare_price && p.compare_price > p.base_price);
    if (arrivalTab === "under-999") return p.base_price < 99900;
    return true;
  });

  const safeSlideIdx = activeHeroSlides.length > 0 ? activeSlide % activeHeroSlides.length : 0;
  const slide = activeHeroSlides[safeSlideIdx] || HERO_SLIDES[0];

  return (
    <div className="bg-white min-h-screen">
      {/* ── 1. SLEEK COMPACT STUDIO HERO CAROUSEL ─────────────────────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-3">
        <div
          className={`relative rounded-2xl sm:rounded-3xl overflow-hidden ${slide.bgClass} text-white transition-all duration-500 border-[1.5px] border-[#111111] shadow-[0_4px_0_#111111]`}
        >
          <div className="p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-12 gap-4 sm:gap-8 items-center">
              {/* Left Graphic Copy */}
              <div className="col-span-7 space-y-2.5 sm:space-y-4">
                <span
                  className={`inline-block px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/12 ${slide.accentText} font-display font-bold text-[9px] sm:text-[11px] uppercase tracking-widest`}
                >
                  {slide.eyebrow}
                </span>

                <h1
                  className={`font-display font-extrabold text-xl sm:text-4xl lg:text-5xl leading-[1.06] tracking-tight ${slide.headlineColor}`}
                >
                  {slide.title}
                </h1>

                <p className="font-body text-[11px] sm:text-sm lg:text-base text-white/85 max-w-xl leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                  <Link
                    to={slide.ctaLink}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full ${slide.ctaBg} border-[1.5px] border-[#111111] shadow-[0_2px_0_#111111] hover:brightness-95 font-display font-extrabold text-[11px] sm:text-xs uppercase tracking-wide transition-all`}
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <span className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white font-mono font-bold text-xs">
                    {slide.accentPill}
                  </span>
                </div>
              </div>

              {/* Right Showcase Card */}
              <div className="col-span-5 flex justify-end sm:justify-center">
                <Link
                  to={slide.productLink}
                  className="bg-white text-[#111111] rounded-xl sm:rounded-2xl overflow-hidden border-[1.5px] border-[#111111] shadow-[0_4px_0_#111111] max-w-[140px] sm:max-w-[250px] w-full hover:-translate-y-1 transition-transform block"
                >
                  <div className="aspect-square bg-[#F4F6F9] overflow-hidden border-b border-black/10 relative">
                    <img
                      src={slide.image}
                      alt={slide.productName}
                      width={500}
                      height={500}
                      className="w-full h-full object-cover"
                    />
                    <span className="hidden sm:inline-block absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#D91E2A] text-white text-[10px] font-display font-extrabold uppercase">
                      Featured
                    </span>
                  </div>
                  <div className="p-2 sm:p-3">
                    <p className="font-display font-extrabold text-[10px] sm:text-xs truncate leading-tight">
                      {slide.productName}
                    </p>
                    <span className="font-display font-extrabold text-[11px] sm:text-sm text-[#D91E2A]">
                      {slide.productPrice}
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveSlide((prev) => (prev - 1 + activeHeroSlides.length) % activeHeroSlides.length)
            }
            aria-label="Previous hero slide"
            className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-[#111111] border border-[#111111] items-center justify-center shadow-sm hover:bg-[#FFE600] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % activeHeroSlides.length)}
            aria-label="Next hero slide"
            className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-[#111111] border border-[#111111] items-center justify-center shadow-sm hover:bg-[#FFE600] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {activeHeroSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  safeSlideIdx === idx ? "w-5 bg-[#FFE600]" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. QUICK ADD-ONS / MOST SEARCHED CAROUSEL (Dawbu Style) ─── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-2 relative">
        <div className="mb-4">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FFE600] text-[#111111] border-[1.5px] border-[#111111] shadow-[0_2px_0_#111111] font-display font-extrabold text-[10px] uppercase tracking-wider mb-2.5">
            QUICK ADD-ONS
          </span>
          <h2 className="font-display font-black text-2xl sm:text-4xl uppercase tracking-tighter text-[#111111]">
            MOST <span className="text-[#E51E2B]">SEARCHED</span>
          </h2>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scrollCarousel("left")}
            aria-label="Scroll left"
            className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full border-[1.5px] border-[#111111] bg-white hover:bg-[#FFE600] items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#111111]" />
          </button>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div
              ref={carouselRef}
              className="flex gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar py-2 scroll-smooth snap-x"
            >
              {mostSearched.map((prod) => (
                <div
                  key={prod.id}
                  className="w-[166px] sm:w-[198px] flex-shrink-0 snap-start"
                >
                  <ProductCard product={prod} />
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => scrollCarousel("right")}
            aria-label="Scroll right"
            className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full border-[1.5px] border-[#111111] bg-white hover:bg-[#FFE600] items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-[#111111]" />
          </button>
        </div>
      </section>

      {/* ── 3. FAN FAVOURITES (POLKA-DOT CRIMSON WITH ORGANIC WAVES) ── */}
      <section className="-mt-2">
        <OrganicWaveDivider />

        <div style={POLKA_PATTERN_STYLE} className="py-6 sm:py-10 px-3 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 sm:mb-8">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFE600] text-[#111111] border-[1.5px] border-[#111111] shadow-[0_2px_0_#111111] font-display font-extrabold text-[10px] uppercase tracking-wider mb-3">
                BESTSELLER COLLECTION
              </span>
              <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tighter leading-none">
                <span className="text-[#111111]">FAN </span>
                <span className="text-white">FAVOURITES</span>
              </h2>
              <p className="font-body text-xs sm:text-sm text-white/95 font-medium mt-2">
                The builds everyone keeps adding to cart.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
              {fanFavourites.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFE600] hover:brightness-95 text-[#111111] border-[1.5px] border-[#111111] shadow-[0_3px_0_#111111] font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide transition-all"
              >
                <span>View Full Drop Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <OrganicWaveDivider flip />
      </section>

      {/* ── 4. GRAB FAST / NEW ARRIVALS WITH CATEGORY PILL TABS ──────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-5">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FFE600] text-[#111111] border-[1.5px] border-[#111111] shadow-[0_2px_0_#111111] font-display font-extrabold text-[10px] uppercase tracking-wider mb-2.5">
            GRAB FAST
          </span>
          <h2 className="font-display font-black text-2xl sm:text-4xl uppercase tracking-tighter text-[#111111]">
            NEW <span className="text-[#E51E2B]">ARRIVALS</span>
          </h2>
        </div>

        {/* Interactive Category Pill Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-5">
          {[
            { id: "all", label: "All Drops" },
            { id: "collectibles", label: "Collectibles & Dragons" },
            { id: "desk-objects", label: "Desk Gear & Fidgets" },
            { id: "home-stuff", label: "Home Decor" },
            { id: "price-drop", label: "Price Drop Special" },
            { id: "under-999", label: "Under Rs. 999" },
          ].map((tab) => {
            const active = arrivalTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setArrivalTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-display font-bold border-[1.5px] transition-all flex-shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#E51E2B] text-white border-[#111111] shadow-[0_2px_0_#111111]"
                    : "bg-white text-[#111111] border-[#111111]/40 hover:border-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
          {filteredArrivals.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* ── 5. STUDIO TRUST BAR & COLLECTOR IMPRESSIONS ─────────────── */}
      <section className="bg-[#F8F9FA] border-y border-gray-200 py-10 sm:py-14 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-8">
            <div className="bg-white rounded-2xl border-[1.5px] border-[#111111] p-4 flex items-center gap-3 shadow-[0_3px_0_#111111]">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E51E2B] flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-[#111111]">
                  Free Shipping ₹999+
                </p>
                <p className="text-[11px] text-gray-500">Pan-India Shiprocket Express</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border-[1.5px] border-[#111111] p-4 flex items-center gap-3 shadow-[0_3px_0_#111111]">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-[#111111]">
                  0.12mm Precision
                </p>
                <p className="text-[11px] text-gray-500">Printed fresh in Bengaluru</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border-[1.5px] border-[#111111] p-4 flex items-center gap-3 shadow-[0_3px_0_#111111]">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-[#111111]">
                  100% Prepaid Studio
                </p>
                <p className="text-[11px] text-gray-500">Razorpay UPI &amp; Cards</p>
              </div>
            </div>

            <Link
              to="/survey"
              className="bg-[#FFE600] text-[#111111] rounded-2xl border-[1.5px] border-[#111111] p-4 flex items-center gap-3 shadow-[0_3px_0_#111111] hover:-translate-y-0.5 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-[#E51E2B] border border-[#111111] flex items-center justify-center flex-shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm">
                  Win A Free Drop!
                </p>
                <p className="text-[11px] font-bold">Take 2-min survey →</p>
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                title: '"10/10 Desk Security"',
                body: '"My coworker reached for my Cyber Dragon during standup and I nearly bit his hand off. The dual-color green shift is mesmerizing."',
                author: "Aditya K. • Bengaluru",
              },
              {
                title: '"Meeting Survival Tool"',
                body: '"I haven\'t listened to a single word in our 9 AM Zoom calls because I was spinning this gear cube. Aggressively satisfying."',
                author: "Sneha M. • Gurugram",
              },
              {
                title: '"+500 Desk Aura Instantly"',
                body: '"The Mecha Flexi Rex stands guard beside my dual monitors. Arrived in 2 days from Bengaluru packed cleanly."',
                author: "Tanmay P. • Pune",
              },
            ].map((rev) => (
              <div
                key={rev.author}
                className="bg-white rounded-2xl border-[1.5px] border-[#111111] p-5 space-y-2.5 shadow-[0_3px_0_#111111]"
              >
                <div className="flex items-center gap-0.5 text-[#E51E2B]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#E51E2B]" />
                  ))}
                </div>
                <h3 className="font-display font-extrabold text-sm text-[#111111]">{rev.title}</h3>
                <p className="font-body text-xs text-gray-600 leading-relaxed">{rev.body}</p>
                <p className="text-[11px] font-display font-bold text-[#16A34A] pt-1">
                  ✓ Verified Collector • {rev.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. COMPACT FAQ SECTION ───────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-3 sm:px-6 py-10 sm:py-14 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FFE600] text-[#111111] border-[1.5px] border-[#111111] shadow-[0_2px_0_#111111] font-display font-extrabold text-[10px] uppercase tracking-wider">
            GOT QUESTIONS?
          </span>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white border-[1.5px] border-[#111111] rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 font-display font-bold text-xs sm:text-sm text-[#111111] hover:text-[#E51E2B] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="w-7 h-7 rounded-full bg-gray-100 border border-[#111111]/20 flex items-center justify-center flex-shrink-0">
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Structured Schema.org FAQPage for Google Search */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: HOME_FAQS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: f.a,
              },
            })),
          }),
        }}
      />
    </div>
  );
}
