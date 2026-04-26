/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'medical-dark': '#0a1628',
        'medical-blue': '#0066cc',
        'medical-light-blue': '#3399ff',
        'medical-cyan': '#00ccff',
        'medical-green': '#00cc99',
        'medical-yellow': '#ffcc00',
        'medical-red': '#ff4444',
        'medical-purple': '#9966ff',
        'medical-card': '#132238',
        'medical-card-hover': '#1a2f4d',
        'medical-border': '#2a4a6a',
      },
      fontFamily: {
        'medical': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'medical': '0 4px 20px rgba(0, 102, 204, 0.15)',
        'medical-hover': '0 8px 30px rgba(0, 102, 204, 0.25)',
        'medical-glow': '0 0 20px rgba(0, 102, 204, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
