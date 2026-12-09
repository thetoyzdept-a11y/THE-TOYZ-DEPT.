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
    bgClass: "bg-[#0B5D3B]",
    accentPill: "Use Code WELCOME10",
    eyebrow: "BENGALURU 3D STUDIO DROPS",
    title: "Tactile Desk Toys",
    subtitle: "48-joint articulated dragons, kinetic gear cubes & brutalist desk companions.",
    ctaLabel: "Shop All Drops",
    ctaLink: "/shop",
    image: "/images/products/dragon-1.jpg",
    productName: "Articulated Cyber Dragon",
    productPrice: "Rs. 1,299",
    productLink: "/products/articulated-cyber-dragon",
  },
  {
    id: "combo",
    bgClass: "bg-[#E31837]",
    accentPill: "Use Code TOYZ20",
    eyebrow: "FLAT ₹200 OFF ABOVE ₹1,999",
    title: "Build Your Desk Pack",
    subtitle: "Stack dragons, fidget cubes & cable docks. Free express shipping over ₹999.",
    ctaLabel: "Explore Bestsellers",
    ctaLink: "/shop?sort=featured",
    image: "/images/products/rex-1.jpg",
    productName: "Mecha Flexi Rex",
    productPrice: "Rs. 899",
    productLink: "/products/mecha-flexi-rex",
  },
  {
    id: "giveaway",
    bgClass: "bg-[#111827]",
    accentPill: "FREE MONTHLY DROP",
    eyebrow: "COLLECTOR GIVEAWAY LIVE",
    title: "Win A Free Toy Drop",
    subtitle: "Take our 2-minute collector survey for a chance to win & unlock 15% off.",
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

function ScallopDivider({ fill = "#E31837", flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <div
      className={`w-full overflow-hidden leading-none select-none ${
        flip ? "rotate-180" : ""
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="w-full h-6 sm:h-9 block"
      >
        <path
          d="M0,40 L0,20 Q30,0 60,20 T120,20 T180,20 T240,20 T300,20 T360,20 T420,20 T480,20 T540,20 T600,20 T660,20 T720,20 T780,20 T840,20 T900,20 T960,20 T1020,20 T1080,20 T1140,20 T1200,20 L1200,40 Z"
          fill={fill}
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

  // Auto-advance hero banner subtly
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

  // Most searched = first 8 active products sorted cleanly
  const mostSearched = products.slice(0, 8);
  // Fan favourites = all active main drops (excluding or keeping full catalog grid)
  const fanFavourites = products.slice(0, 12);

  // Filtered New Arrivals by interactive tab
  const filteredArrivals = products.filter((p) => {
    if (arrivalTab === "all") return true;
    if (arrivalTab === "collectibles") return p.category_slug === "collectibles";
    if (arrivalTab === "desk-objects") return p.category_slug === "desk-objects";
    if (arrivalTab === "home-stuff") return p.category_slug === "home-stuff";
    if (arrivalTab === "price-drop") return Boolean(p.compare_price && p.compare_price > p.base_price);
    if (arrivalTab === "under-999") return p.base_price < 99900;
    return true;
  });

  const slide = HERO_SLIDES[activeSlide];

  return (
    <div className="bg-white min-h-screen">
      {/* ── 1. DAWBU-STYLE HERO BANNER CAROUSEL ──────────────────────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4">
        <div
          className={`relative rounded-3xl overflow-hidden ${slide.bgClass} text-white transition-colors duration-500 shadow-pop`}
        >
          {/* Decorative Dotted Stamp Frame */}
          <div className="m-2.5 sm:m-4 rounded-2xl border-2 border-dashed border-white/25 p-5 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              {/* Left Graphic Copy */}
              <div className="lg:col-span-7 text-center lg:text-left space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#FFE600] font-display font-extrabold text-[11px] uppercase tracking-widest">
                  {slide.eyebrow}
                </span>

                <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-[#FFE600] drop-shadow-sm">
                  {slide.title}
                </h1>

                <p className="font-body text-sm sm:text-base text-white/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-ink font-display font-extrabold text-xs sm:text-sm shadow-sm">
                    <span>{slide.accentPill}</span>
                  </div>

                  <Link
                    to={slide.ctaLink}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFE600] hover:brightness-95 text-ink font-display font-extrabold text-xs sm:text-sm transition-all shadow-sm"
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Showcase Toy Card */}
              <div className="lg:col-span-5 flex justify-center">
                <Link
                  to={slide.productLink}
                  className="bg-white text-ink rounded-2xl p-3 sm:p-4 max-w-[260px] sm:max-w-[300px] w-full shadow-brutal-xl hover:scale-[1.02] transition-transform block"
                >
                  <div className="aspect-square rounded-xl bg-[#F5F6F8] overflow-hidden mb-2.5 relative">
                    <img
                      src={slide.image}
                      alt={slide.productName}
                      width={500}
                      height={500}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#E31837] text-white text-[10px] font-display font-extrabold uppercase">
                      Featured Drop
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-bold text-xs sm:text-sm truncate">
                      {slide.productName}
                    </p>
                    <span className="font-display font-extrabold text-xs sm:text-sm text-[#E31837] flex-shrink-0">
                      {slide.productPrice}
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Left / Right Slide Arrows */}
          <button
            type="button"
            onClick={() =>
              setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            aria-label="Previous hero slide"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-ink items-center justify-center shadow-md hover:bg-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next hero slide"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-ink items-center justify-center shadow-md hover:bg-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeSlide === idx ? "w-6 bg-[#FFE600]" : "w-2 bg-white/45"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. QUICK ADD-ONS / MOST SEARCHED CAROUSEL ────────────────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FFE600] text-ink font-display font-extrabold text-[10px] uppercase tracking-wider mb-1.5">
              QUICK ADD-ONS
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-tight text-ink">
              MOST <span className="text-[#E31837]">SEARCHED</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel("left")}
              aria-label="Scroll left"
              className="w-9 h-9 rounded-full border border-gray-300 bg-white hover:border-ink flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel("right")}
              aria-label="Scroll right"
              className="w-9 h-9 rounded-full border border-gray-300 bg-white hover:border-ink flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth snap-x"
          >
            {mostSearched.map((prod) => (
              <div
                key={prod.id}
                className="w-[175px] sm:w-[210px] flex-shrink-0 snap-start"
              >
                <ProductCard product={prod} compact />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── 3. FAN FAVOURITES (BOLD CRIMSON SECTION WITH SCALLOP WAVE) ─ */}
      <section className="pt-4">
        <ScallopDivider fill="#E31837" />

        <div className="bg-[#E31837] py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 sm:mb-8">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FFE600] text-ink font-display font-extrabold text-[10px] uppercase tracking-wider mb-2">
                BESTSELLER COLLECTION
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white uppercase tracking-tight">
                FAN FAVOURITES
              </h2>
              <p className="font-body text-xs sm:text-sm text-white/90 mt-1">
                The 3D printed builds everyone keeps adding to cart.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
              {fanFavourites.map((prod) => (
                <ProductCard key={prod.id} product={prod} onDarkBackground />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFE600] hover:brightness-95 text-ink font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide shadow-md transition-all"
              >
                <span>View Full 12-Drop Archive</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <ScallopDivider fill="#E31837" flip />
      </section>

      {/* ── 4. GRAB FAST / NEW ARRIVALS WITH CATEGORY PILL TABS ──────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="mb-5">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FFE600] text-ink font-display font-extrabold text-[10px] uppercase tracking-wider mb-1.5">
            GRAB FAST
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-tight text-ink">
            NEW <span className="text-[#E31837]">ARRIVALS</span>
          </h2>
        </div>

        {/* Category Pill Filter Tabs (Dawbu Outlined/Filled Red Pills) */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4">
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
                className={`px-4 py-2 rounded-full text-xs font-display font-bold border transition-all flex-shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#E31837] text-white border-[#E31837] shadow-xs"
                    : "bg-white text-ink border-[#E31837]/50 hover:border-[#E31837] hover:text-[#E31837]"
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

      {/* ── 5. WHY COLLECTORS LOVE US & QUICK TRUST STRIP ─────────────── */}
      <section className="bg-[#F8F9FA] border-y border-gray-200 py-10 sm:py-14 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-10">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E31837] flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-ink">
                  Free Shipping ₹999+
                </p>
                <p className="text-[11px] text-gray-500">Pan-India Shiprocket Express</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-ink">
                  0.12mm Precision
                </p>
                <p className="text-[11px] text-gray-500">Printed fresh in Bengaluru</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-ink">
                  100% Prepaid Studio
                </p>
                <p className="text-[11px] text-gray-500">Razorpay UPI &amp; Cards</p>
              </div>
            </div>

            <Link
              to="/survey"
              className="bg-[#FFE600] rounded-2xl p-4 flex items-center gap-3 hover:brightness-95 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-[#E31837] flex items-center justify-center flex-shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm text-ink">
                  Win A Free Toy Drop!
                </p>
                <p className="text-[11px] text-gray-800 font-semibold">Take 2-min survey →</p>
              </div>
            </Link>
          </div>

          {/* Customer Reviews */}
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
                className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2.5"
              >
                <div className="flex items-center gap-0.5 text-[#E31837]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#E31837]" />
                  ))}
                </div>
                <h3 className="font-display font-extrabold text-sm text-ink">{rev.title}</h3>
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
        <div className="text-center space-y-1.5">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FFE600] text-ink font-display font-extrabold text-[10px] uppercase tracking-wider">
            GOT QUESTIONS?
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-ink">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 font-display font-bold text-xs sm:text-sm text-ink hover:text-[#E31837] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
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
