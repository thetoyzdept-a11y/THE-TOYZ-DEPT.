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
    ctaBg: "bg-[#FFE600] text-ink",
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
    ctaBg: "bg-[#E31837] text-white",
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
    ctaBg: "bg-[#FFE600] text-ink",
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

function ScallopDivider({ fill = "#D91B38", flip = false }: { fill?: string; flip?: boolean }) {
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
        className="w-full h-5 sm:h-8 block"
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

  const mostSearched = products.slice(0, 8);
  const fanFavourites = products.slice(0, 12);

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
      {/* ── 1. SLEEK COMPACT STUDIO HERO CAROUSEL ─────────────────────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-3">
        <div
          className={`relative rounded-2xl sm:rounded-3xl overflow-hidden ${slide.bgClass} text-white transition-all duration-500 shadow-md`}
        >
          <div className="p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-12 gap-4 sm:gap-8 items-center">
              {/* Left Graphic Copy */}
              <div className="col-span-7 sm:col-span-7 lg:col-span-7 space-y-2.5 sm:space-y-4">
                <span
                  className={`inline-block px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/12 ${slide.accentText} font-display font-bold text-[9px] sm:text-[11px] uppercase tracking-widest`}
                >
                  {slide.eyebrow}
                </span>

                <h1
                  className={`font-display font-extrabold text-xl sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight ${slide.headlineColor}`}
                >
                  {slide.title}
                </h1>

                <p className="font-body text-[11px] sm:text-sm lg:text-base text-white/85 max-w-xl leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                  <Link
                    to={slide.ctaLink}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full ${slide.ctaBg} hover:brightness-95 font-display font-extrabold text-[11px] sm:text-xs uppercase tracking-wide transition-all shadow-sm`}
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <span className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white font-mono font-bold text-xs">
                    {slide.accentPill}
                  </span>
                </div>
              </div>

              {/* Right Showcase Card (Compact on Mobile, Balanced on Desktop) */}
              <div className="col-span-5 sm:col-span-5 lg:col-span-5 flex justify-end sm:justify-center">
                <Link
                  to={slide.productLink}
                  className="bg-white text-ink rounded-xl sm:rounded-2xl p-2 sm:p-3 max-w-[140px] sm:max-w-[260px] w-full shadow-xl hover:scale-[1.02] transition-transform block"
                >
                  <div className="aspect-square rounded-lg sm:rounded-xl bg-[#F5F6F8] overflow-hidden mb-1.5 sm:mb-2 relative">
                    <img
                      src={slide.image}
                      alt={slide.productName}
                      width={500}
                      height={500}
                      className="w-full h-full object-cover"
                    />
                    <span className="hidden sm:inline-block absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#E31837] text-white text-[10px] font-display font-extrabold uppercase">
                      Featured
                    </span>
                  </div>
                  <p className="font-display font-bold text-[10px] sm:text-sm truncate leading-tight">
                    {slide.productName}
                  </p>
                  <span className="font-display font-extrabold text-[11px] sm:text-sm text-[#E31837]">
                    {slide.productPrice}
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Desktop Left / Right Slide Arrows */}
          <button
            type="button"
            onClick={() =>
              setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            aria-label="Previous hero slide"
            className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-ink items-center justify-center shadow-md hover:bg-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next hero slide"
            className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-ink items-center justify-center shadow-md hover:bg-white cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeSlide === idx ? "w-5 bg-[#FFE600]" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. QUICK ADD-ONS / MOST SEARCHED CAROUSEL ────────────────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-9">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-display font-extrabold text-[10px] uppercase tracking-wider mb-1">
              QUICK ADD-ONS
            </span>
            <h2 className="font-display font-extrabold text-xl sm:text-3xl uppercase tracking-tight text-ink">
              MOST <span className="text-[#E31837]">SEARCHED</span>
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCarousel("left")}
              aria-label="Scroll left"
              className="w-8 h-8 rounded-full border border-gray-300 bg-white hover:border-ink flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel("right")}
              aria-label="Scroll right"
              className="w-8 h-8 rounded-full border border-gray-300 bg-white hover:border-ink flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="flex gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth snap-x"
          >
            {mostSearched.map((prod) => (
              <div
                key={prod.id}
                className="w-[162px] sm:w-[205px] flex-shrink-0 snap-start"
              >
                <ProductCard product={prod} compact />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── 3. FAN FAVOURITES (STUDIO CRIMSON SECTION WITH SCALLOP WAVE) ─ */}
      <section className="pt-2">
        <ScallopDivider fill="#D91B38" />

        <div className="bg-[#D91B38] py-7 sm:py-12 px-3 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-5 sm:mb-7">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-white text-[#D91B38] font-display font-extrabold text-[10px] uppercase tracking-wider mb-1.5">
                BESTSELLER COLLECTION
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white uppercase tracking-tight">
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

            <div className="mt-7 text-center">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-gray-100 text-ink font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide shadow-md transition-all"
              >
                <span>View Full Drop Catalog</span>
                <ArrowRight className="w-4 h-4 text-[#D91B38]" />
              </Link>
            </div>
          </div>
        </div>

        <ScallopDivider fill="#D91B38" flip />
      </section>

      {/* ── 4. GRAB FAST / NEW ARRIVALS WITH CATEGORY PILL TABS ──────── */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-4">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-display font-extrabold text-[10px] uppercase tracking-wider mb-1">
            GRAB FAST
          </span>
          <h2 className="font-display font-extrabold text-xl sm:text-3xl uppercase tracking-tight text-ink">
            NEW <span className="text-[#E31837]">ARRIVALS</span>
          </h2>
        </div>

        {/* Category Pill Filter Tabs */}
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
                className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-display font-bold border transition-all flex-shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#E31837] text-white border-[#E31837] shadow-sm"
                    : "bg-white text-ink border-gray-300 hover:border-[#E31837] hover:text-[#E31837]"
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-8">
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
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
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
              className="bg-gray-900 text-white rounded-2xl p-4 flex items-center gap-3 hover:bg-black transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FFE600] text-ink flex items-center justify-center flex-shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-extrabold text-xs sm:text-sm">
                  Win A Free Drop!
                </p>
                <p className="text-[11px] text-[#FFE600] font-semibold">Take 2-min survey →</p>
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
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-display font-extrabold text-[10px] uppercase tracking-wider">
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
