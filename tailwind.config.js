/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#000000",
        primary: {
          DEFAULT: "#FF6B00", // Vibrant Orange
          hover: "#FF8533",
          glow: "rgba(255, 107, 0, 0.4)",
        },
        secondary: {
          DEFAULT: "#CC4400", // Deep Burnt Orange
          hover: "#E65C00",
          glow: "rgba(204, 68, 0, 0.4)",
        },
        alert: {
          DEFAULT: "#FFCC00", // Amber/Gold Alert
          glow: "rgba(255, 204, 0, 0.4)",
        },
        glass: {
          DEFAULT: "rgba(255, 107, 0, 0.02)",
          border: "rgba(255, 107, 0, 0.15)",
          highlight: "rgba(255, 107, 0, 0.05)",
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
      backgroundImage: {
        'mesh-gradient': 'radial-gradient(at 0% 0%, hsla(25, 100%, 50%, 0.1) 0, transparent 50%), radial-gradient(at 100% 0%, hsla(15, 100%, 40%, 0.05) 0, transparent 50%)',
      },
      animation: {
        'slow-drift': 'drift 20s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float-slow': 'float 7s ease-in-out infinite',
      },
      keyframes: {
        drift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(2%, 2%) scale(1.05)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.02)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      }
    },
  },
  plugins: [],
}
