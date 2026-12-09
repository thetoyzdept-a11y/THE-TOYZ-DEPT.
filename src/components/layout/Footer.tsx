import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Instagram } from "lucide-react";
import { BUSINESS_PROFILE } from "../../config/business";

export function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail("");
    }
  };

  return (
    <footer className="mt-12 pb-20 sm:pb-16 bg-[#0B0B0B] text-white">
      {/* ── Dawbu-Style Pastel Pink Newsletter Banner ────────────────── */}
      <div className="bg-white pt-4 px-3 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto rounded-3xl bg-[#FAD1E6] px-6 py-10 sm:py-14 text-center">
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-ink uppercase tracking-tight mb-2">
            SUBSCRIBE TO OUR EMAILS
          </h2>
          <p className="font-body text-xs sm:text-sm text-gray-700 mb-6">
            Be the first to know about new 3D printed drops, restocks &amp; exclusive codes.
          </p>

          {subscribed ? (
            <div className="max-w-md mx-auto bg-white rounded-full px-6 py-3.5 text-sm font-display font-bold text-[#16A34A] inline-flex items-center justify-center gap-2 shadow-sm">
              <Check className="w-4 h-4" />
              <span>You're on the VIP drop list!</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="max-w-md mx-auto bg-white rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-sm border border-pink-200"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email address for newsletter"
                className="flex-1 bg-transparent text-sm text-ink placeholder-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="w-10 h-10 rounded-full bg-[#E31837] hover:bg-[#C2132E] text-white flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── Dark Quick-Links Footer ──────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="flex items-center justify-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-xl bg-[#E31837] flex items-center justify-center text-white font-display font-extrabold text-base">
            T
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-white">
            THE TOYZ DEPT<span className="text-[#E31837]">.</span>
          </span>
        </div>

        <h3 className="font-display font-bold text-sm text-white mb-4">Quick links</h3>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-gray-300 font-body mb-6">
          <Link to="/track-order" className="hover:text-white transition-colors">
            Track Your Order
          </Link>
          <Link to="/privacy-policy" className="hover:text-white transition-colors">
            Privacy policy
          </Link>
          <Link to="/contact" className="hover:text-white transition-colors">
            Contact Information
          </Link>
          <Link to="/terms" className="hover:text-white transition-colors">
            Terms of service
          </Link>
          <Link to="/refund-policy" className="hover:text-white transition-colors">
            Refund and Return policy
          </Link>
          <Link to="/shipping" className="hover:text-white transition-colors">
            Shipping policy
          </Link>
          <Link to="/about" className="hover:text-white transition-colors">
            About Studio
          </Link>
          <Link to="/survey" className="text-[#FFE600] font-bold hover:underline">
            Win A Free Drop
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          <a
            href={BUSINESS_PROFILE.social.instagram}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-[#E31837] text-white text-xs font-display font-semibold transition-colors"
          >
            <Instagram className="w-4 h-4" />
            <span>@thetoyzdept</span>
          </a>
          <span className="text-xs text-gray-400">
            📍 Bengaluru, Karnataka • 100% Prepaid Precision Studio
          </span>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500">
          <p>© {new Date().getFullYear()} THE TOYZ DEPT. (thetoyzdept.in) • All Rights Reserved.</p>
          <p>Dispatched Pan-India via Shiprocket • Razorpay Verified</p>
        </div>
      </div>
    </footer>
  );
}
