/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        obsidian: '#0C0D24',
        'squid-ink': '#171A3A',
        'aws-orange': '#FF9900',
        'glass-border': 'rgba(255, 255, 255, 0.10)',
        'glass-elevated': 'rgba(30, 34, 72, 0.72)',
        'status-alert': '#EF4444',
        'status-ok': '#22C55E',
        'status-amber': '#F59E0B',
        'status-glacier': '#38BDF8',
      },
    },
  },
  plugins: [],
}
