/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(225 10% 97%)',
        accent: 'hsl(150 70% 50%)',
        primary: 'hsl(220 70% 50%)',
        surface: 'hsl(0 0% 100%)',
        textPrimary: 'hsl(220 10% 15%)',
        textSecondary: 'hsl(220 10% 40%)',
        purple: {
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        }
      },
      borderRadius: {
        lg: '16px',
        md: '10px',
        sm: '6px',
      },
      spacing: {
        lg: '20px',
        md: '12px',
        sm: '8px',
        xl: '32px',
      },
      boxShadow: {
        card: '0 8px 24px hsla(0 0% 0% / 0.12)',
        dropdown: '0 4px 12px hsla(0 0% 0% / 0.2)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.22,1,0.36,1)',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.22,1,0.36,1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      }
    },
  },
  plugins: [],
}