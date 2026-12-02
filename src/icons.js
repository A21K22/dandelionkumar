// Line-drawn icons for cards whose symbol isn't a plain text glyph.
// In cards.js, set glyph: 'svg:pin' (etc.) to use one of these.
const SVG = {
  pin: `<path d="M32 58 C32 58 14 39 14 25.5 A18 18 0 0 1 50 25.5 C50 39 32 58 32 58 Z"/><circle cx="32" cy="25.5" r="7"/>`,
  ballot: `<g transform="rotate(-8 32 20)"><path d="M24 31 V7.5 Q24 6 25.5 6 H38.5 Q40 6 40 7.5 V31"/><path d="M27.5 17.5 l4 4 l7 -8.5"/></g>
           <path d="M10 33 H22.5 M41.5 33 H54"/><path d="M10 33 L12 56 H52 L54 33"/><path d="M22.5 33 V35.5 H41.5 V33"/>`,
  phone: `<path d="M8 22 C8 14 20 10 32 10 C44 10 56 14 56 22 L56 25 C56 27 54 28 52 28 L44 28 C42 28 41 27 41 25 L41 21 C38 20 35 19.5 32 19.5 C29 19.5 26 20 23 21 L23 25 C23 27 22 28 20 28 L12 28 C10 28 8 27 8 25 Z"/>
          <path d="M22 28 L18 50 C17.6 52.5 19 54 21.5 54 H42.5 C45 54 46.4 52.5 46 50 L42 28"/><circle cx="32" cy="40" r="7"/><circle cx="32" cy="40" r="1.6"/>`,
  bottle: `<path d="M27 6 H37 V20 C37 24 46 27 46 36 V54 C46 56.5 44.5 58 42 58 H22 C19.5 58 18 56.5 18 54 V36 C18 27 27 24 27 20 Z"/>
           <path d="M27 11 H37"/><rect x="22.5" y="37" width="19" height="12" rx="1.5"/><path d="M26 43 H38"/>`,
  shoe: `<path d="M9 44 C7.5 39 8.5 33 10.5 28 L14 19.5 C15 16.8 18 16.3 20 18.2 L23.5 22 C26 24.2 29.5 23.6 31 21 L34.5 14.8 C35.6 12.8 38.6 12.6 39.8 14.6 L46.5 26 C48.5 29.4 52 31.4 56 32.8 C59.6 34.2 61 38 60 42 L59.4 44 Z"/>
         <path d="M8 44.5 C7.5 49 9.5 51 13.5 51 H54 C58.5 51 60.6 48.5 60 44"/><path d="M37.5 20.5 l5.5 -2.4 M40.5 25.5 l5.5 -2.4 M43.5 30.3 l5.5 -2.4"/><path d="M15 21 L18.5 16"/>`,
};

export function iconHTML(glyph, cls = '') {
  if (typeof glyph === 'string' && glyph.startsWith('svg:')) {
    const body = SVG[glyph.slice(4)] || '';
    return `<svg class="ico ${cls}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }
  return `<span class="ico glyph ${cls}">${String(glyph).replace(/[&<>]/g, '')}</span>`;
}
