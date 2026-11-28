// Line-drawn icons for cards whose symbol isn't a plain text glyph.
// In cards.js, set glyph: 'svg:pin' (etc.) to use one of these.
const SVG = {
  pin: `<path d="M32 58 C32 58 14 39 14 25.5 A18 18 0 0 1 50 25.5 C50 39 32 58 32 58 Z"/><circle cx="32" cy="25.5" r="7"/>`,
  ballot: `<g transform="rotate(-8 32 20)"><path d="M24 31 V7.5 Q24 6 25.5 6 H38.5 Q40 6 40 7.5 V31"/><path d="M27.5 17.5 l4 4 l7 -8.5"/></g>
           <path d="M10 33 H22.5 M41.5 33 H54"/><path d="M10 33 L12 56 H52 L54 33"/><path d="M22.5 33 V35.5 H41.5 V33"/>`,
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
