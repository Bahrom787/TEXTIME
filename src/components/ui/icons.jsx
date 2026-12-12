// Small line icons in the style of lucide (drawn inline, no extra library).
const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
}

export const FactoryIcon = () => <svg {...base}><path d="M3 21V10l6 4V10l6 4V6l6 4v11H3Z" /><path d="M7 17h2M12 17h2M17 17h2" /></svg>
export const ShirtIcon = () => <svg {...base}><path d="M8 3 4 5 2 10l4 1.5V21h12v-9.5L22 10l-2-5-4-2a4 4 0 0 1-8 0Z" /></svg>
export const LayersIcon = () => <svg {...base}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></svg>
export const ShieldCheckIcon = () => <svg {...base}><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
export const SlidersIcon = () => <svg {...base}><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>
export const SparkIcon = () => <svg {...base}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>
export const ArrowIcon = () => <svg {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>

