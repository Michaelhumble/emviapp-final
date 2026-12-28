
const { fontFamily } = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', ...fontFamily.sans],
        inter: ['Inter', ...fontFamily.sans],
        playfair: ['Playfair Display', 'serif'],
      },
      colors: {
        'champagne': 'hsl(var(--premium-gold))',
        'champagne-ink': 'hsl(var(--premium-gold-ink))',
        'royal-purple': 'hsl(var(--premium-purple))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
          hover: 'hsl(var(--primary-hover))',
        },
        // EmviApp Futuristic Pearl identity
        pearl: 'hsl(var(--pearl))',
        obsidian: 'hsl(var(--obsidian))',
        platinum: 'hsl(var(--platinum))',
        ultraviolet: 'hsl(var(--ultraviolet))',
        'aurora-rose': 'hsl(var(--aurora-rose))',
        sunshine: 'hsl(var(--sunshine))',
        'soft-violet': 'hsl(var(--soft-violet))',
        'soft-rose': 'hsl(var(--soft-rose))',
        'soft-gold': 'hsl(var(--soft-gold))',
        'ink-secondary': 'hsl(var(--ink-secondary))',
        'footer-muted': 'hsl(var(--footer-muted))',
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        'emvi-dark': '#1A1F2C',
        'emvi-offwhite': '#eee',
        'emvi-accent': '#9b87f5',
        'emvi-brown': '#9A7B69',
      },
      boxShadow: {
        pearl: 'var(--shadow-pearl)',
        'pearl-lift': 'var(--shadow-pearl-lift)',
        sunshine: 'var(--shadow-sunshine)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: 0 },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: 0 },
        },
        'fade-in': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.3s ease-in-out',
      },
      backgroundSize: {
        '200': '200%',
      },
      backgroundPosition: {
        '0': '0%',
        '100': '100%',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
