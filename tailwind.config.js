/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#111827",
          light: "#1F2937",
          muted: "#6B7280",
          soft: "#374151",
        },
        cream: {
          DEFAULT: "#FFFFFF",
          light: "#F8F9FA",
          dark: "#F1F3F5",
          darker: "#E5E7EB",
        },
        lime: {
          DEFAULT: "#FFE600",
          light: "#FFF176",
          dark: "#FACC15",
          darker: "#16A34A",
        },
        coral: {
          DEFAULT: "#E31837",
          light: "#FF3B57",
          dark: "#C8102E",
          darker: "#9F0D24",
        },
        dawbu: {
          red: "#E31837",
          "red-dark": "#C2132E",
          yellow: "#FFE600",
          green: "#0B5D3B",
          "green-bright": "#16A34A",
          pink: "#FAD1E6",
          surface: "#F5F6F8",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Space Grotesk"', "system-ui", "-apple-system", "sans-serif"],
        body: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        "brutal-xs": "0 1px 2px 0 rgba(17, 24, 39, 0.06)",
        "brutal-sm": "0 2px 6px -1px rgba(17, 24, 39, 0.08), 0 1px 2px -1px rgba(17, 24, 39, 0.04)",
        brutal: "0 4px 12px -2px rgba(17, 24, 39, 0.08), 0 2px 4px -2px rgba(17, 24, 39, 0.04)",
        "brutal-lg": "0 10px 25px -5px rgba(17, 24, 39, 0.1), 0 4px 10px -4px rgba(17, 24, 39, 0.06)",
        "brutal-xl": "0 20px 35px -8px rgba(17, 24, 39, 0.16), 0 8px 16px -6px rgba(17, 24, 39, 0.08)",
        "brutal-lime": "0 4px 14px rgba(255, 230, 0, 0.35)",
        "brutal-coral": "0 4px 14px rgba(227, 24, 55, 0.28)",
        "brutal-cream": "0 4px 14px rgba(255, 255, 255, 0.4)",
        pop: "0 6px 20px -4px rgba(17, 24, 39, 0.12)",
      },
      borderRadius: {
        brutal: "12px",
      },
      borderWidth: {
        brutal: "1.5px",
        "brutal-thick": "2px",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        marquee: "marquee 24s linear infinite",
        "fade-in": "fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        float: "float 4s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scale-in": "scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [],
};
