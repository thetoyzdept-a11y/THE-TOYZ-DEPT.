import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MessageCircle,
  X,
  Send,
  RefreshCw,
  Sun,
  Moon,
  ExternalLink,
  Truck,
  Gift,
  ChevronUp,
} from "lucide-react";
import { api } from "../../lib/api";
import { useCart } from "../../context/CartContext";
import { BUSINESS_PROFILE } from "../../config/business";

interface Message {
  role: "assistant" | "user";
  content: string;
  time?: string;
}

const QUICK_PROMPTS = [
  "🐉 Best dragon drop?",
  "⚡ Best ADHD desk fidget?",
  "🚚 Shipping time & PIN check?",
  "🎁 How to win a free drop?",
];

export function ToyzAIWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const { isOpen: isCartOpen } = useCart();

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Namaste! I'm ToyzBot from THE TOYZ DEPT. Looking for an articulated dragon, need order tracking, or want a gift recommendation? Ask me anything!",
      time: "Just now",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpenHelp = () => setIsOpen(true);
    window.addEventListener("toyz:open-help", handleOpenHelp);
    return () => window.removeEventListener("toyz:open-help", handleOpenHelp);
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Hide on admin, checkout, or when shopping bag drawer is open
  if (isCartOpen || location.pathname.startsWith("/admin") || location.pathname.startsWith("/checkout")) {
    return null;
  }

  const phoneDigits = BUSINESS_PROFILE.contact.phone.replace(/[^0-9]/g, "");
  const waUrl = `https://wa.me/91${phoneDigits.slice(-10)}?text=${encodeURIComponent(
    "Hi THE TOYZ DEPT! I need help with an order or product drop."
  )}`;

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: Message = {
      role: "user",
      content: text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await api.sendAiChat(history, {
        currentPath: location.pathname,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply || "Tell me what you're looking for and I'll find the perfect drop!",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection hiccup! You can also reach our studio directly on WhatsApp using the quick button above.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Bottom-Right Need Help? + Scroll Top (Matches Dawbu Screenshot) ── */}
      {!isOpen && (
        <div className="fixed bottom-[138px] lg:bottom-4 right-3 sm:right-5 z-30 flex flex-col items-end gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 p-3 lg:px-4 lg:py-2.5 rounded-full bg-[#E12D58] hover:bg-[#C81E46] text-white shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
            aria-label="Need help? Open AI support assistant"
          >
            <MessageCircle className="w-5 h-5 lg:w-4 lg:h-4" />
            <span className="hidden lg:inline font-display font-bold text-xs text-white">
              Need help?
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="hidden lg:flex w-9 h-9 rounded-full bg-[#111111] hover:bg-black text-white items-center justify-center shadow-md border border-white/15 cursor-pointer"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Dark/Light Sleek Assistant Window ───────────────────────── */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 z-50 w-[calc(100vw-32px)] sm:w-[370px] h-[510px] max-h-[82vh] rounded-3xl shadow-brutal-xl flex flex-col overflow-hidden border transition-colors ${
            darkTheme
              ? "bg-[#111318] border-gray-800 text-white"
              : "bg-white border-gray-200 text-ink"
          }`}
        >
          {/* Header */}
          <div
            className={`px-4 py-3.5 flex items-center justify-between border-b ${
              darkTheme ? "border-gray-800 bg-[#181A20]" : "border-gray-100 bg-gray-50"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#E31837] text-white flex items-center justify-center font-display font-extrabold text-sm shadow-sm">
                T
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-extrabold text-sm">ToyzBot AI</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <p className={`text-[10px] ${darkTheme ? "text-gray-400" : "text-gray-500"}`}>
                  THE TOYZ DEPT. Studio Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setDarkTheme((d) => !d)}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  darkTheme ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-200 text-gray-600"
                }`}
                aria-label="Toggle chat theme"
                title={darkTheme ? "Switch to Light mode" : "Switch to Dark mode"}
              >
                {darkTheme ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  darkTheme ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-200 text-gray-600"
                }`}
                aria-label="Close help assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Utility Shortcuts (Track Order / WhatsApp / Free Drop) */}
          <div
            className={`px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-b text-[11px] font-display font-bold ${
              darkTheme ? "border-gray-800 bg-[#14161C]" : "border-gray-100 bg-white"
            }`}
          >
            <Link
              to="/track-order"
              onClick={() => setIsOpen(false)}
              className="px-2.5 py-1 rounded-full bg-[#E31837]/15 text-[#E31837] flex items-center gap-1 flex-shrink-0 hover:bg-[#E31837] hover:text-white transition-colors"
            >
              <Truck className="w-3 h-3" /> Track Order
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center gap-1 flex-shrink-0 hover:bg-emerald-500 hover:text-white transition-colors"
            >
              WhatsApp <ExternalLink className="w-3 h-3" />
            </a>
            <Link
              to="/survey"
              onClick={() => setIsOpen(false)}
              className="px-2.5 py-1 rounded-full bg-[#FFE600] text-ink flex items-center gap-1 flex-shrink-0"
            >
              <Gift className="w-3 h-3" /> Win Free Drop
            </Link>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, idx) => {
              const isBot = m.role === "assistant";
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${isBot ? "items-start" : "items-end"} space-y-1`}
                >
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl max-w-[85%] leading-relaxed ${
                      isBot
                        ? darkTheme
                          ? "bg-[#1E212B] text-gray-100 rounded-tl-sm"
                          : "bg-gray-100 text-ink rounded-tl-sm"
                        : "bg-[#E31837] text-white font-semibold rounded-tr-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                  {m.time && (
                    <span
                      className={`text-[9px] px-1 ${
                        darkTheme ? "text-gray-500" : "text-gray-400"
                      }`}
                    >
                      {m.time}
                    </span>
                  )}
                </div>
              );
            })}

            {loading && (
              <div
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs ${
                  darkTheme ? "bg-[#1E212B] text-gray-300" : "bg-gray-100 text-gray-600"
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#E31837] animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Pills */}
          <div
            className={`px-3 py-2 border-t flex gap-1.5 overflow-x-auto no-scrollbar ${
              darkTheme ? "border-gray-800 bg-[#14161C]" : "border-gray-100 bg-gray-50"
            }`}
          >
            {QUICK_PROMPTS.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(p)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex-shrink-0 transition-colors cursor-pointer ${
                  darkTheme
                    ? "bg-[#1E212B] text-gray-200 hover:bg-[#E31837] hover:text-white"
                    : "bg-white border border-gray-200 text-ink hover:border-[#E31837]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className={`p-3 border-t flex gap-2 ${
              darkTheme ? "border-gray-800 bg-[#181A20]" : "border-gray-100 bg-white"
            }`}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about drops, delivery, orders..."
              className={`flex-1 rounded-full px-4 py-2 text-xs focus:outline-none ${
                darkTheme
                  ? "bg-[#111318] border border-gray-700 text-white placeholder-gray-500 focus:border-[#E31837]"
                  : "bg-gray-100 border border-gray-200 text-ink placeholder-gray-400 focus:border-[#E31837]"
              }`}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#E31837] hover:bg-[#C2132E] text-white flex items-center justify-center disabled:opacity-40 cursor-pointer flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
