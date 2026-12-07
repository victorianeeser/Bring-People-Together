import { DOODLES } from './doodles.js';

// Inline SVG stickers, carried over from the 11/10 rough draft. Each one is drawn in three layers:
// a white cut-out edge, a color fill printed a little off, and a wobbly ink line. Most have a little face.
// Pass a color to recolor the fill (used by the color swatches in the edit panel).

const INK = '#1B1A17';
const BLUE = '#BFD4FD';
const TEAL = '#A8E2DC';
const PEACH = '#FFC7B8';
const PINK = '#FBD5F8';
const LILAC = '#D9D4F7';
const MIST = '#D3F1EE';
const CHEEK = '#FF9BA8';

// Keepsake brand stickers: the real artwork exported from the Figma sticker set (Branding page, "Sticker set").
// They're shown as images, so they keep their own colors (no recoloring).
const brand = (file, label) => ({
  label, brand: true,
  svg: () => `<img class="brand-sticker" src="./brand/stickers/${file}.svg" alt="" draggable="false">`,
});
export const BRAND_STICKERS = {
  'k-heart': brand('heart', 'Heart'),
  'k-star': brand('star', 'Star'),
  'k-smiley': brand('smiley', 'Smiley'),
  'k-sun': brand('sun', 'Sun'),
  'k-flower': brand('flower', 'Flower'),
  'k-polaroid': brand('polaroid', 'Polaroid'),
  'k-we-did-it': brand('we-did-it', 'We did it! label'),
  'k-best-day': brand('best-day-ever', 'Best day ever label'),
  'k-done': brand('done', 'Check mark'),
  'k-together': brand('together', 'Together speech bubble'),
  'k-leaf-star': brand('leaf-star', 'Keepsake mark'),
  'k-tape': brand('tape', 'Pink tape'),
  'k-bff': brand('bff', 'BFF badge'),
  'k-you': brand('you-are-here', 'You are here cursor'),
  'k-rainbow': brand('rainbow', 'Rainbow'),
  'k-camera': brand('camera', 'Camera'),
};

// Keepsake board "Elements": tape, stars and the hand-drawn doodles, also exported from Figma.
const element = (file, label) => ({
  label, brand: true,
  svg: () => `<img class="brand-sticker" src="./brand/elements/${file}.svg" alt="" draggable="false">`,
});
export const BRAND_ELEMENTS = {
  'e-tape-olive': element('tape-olive', 'Olive tape'),
  'e-tape-pink': element('tape-pink', 'Pink tape strip'),
  'e-star': element('star-berry', 'Berry star'),
  'e-star-small': element('star-small', 'Small berry star'),
  'e-mark': { label: 'Keepsake drop', brand: true, svg: () => '<img class="brand-sticker" src="./brand/mark.svg" alt="" draggable="false">' },
  'e-notebook': element('notebook', 'Little notebook'),
  'e-heart': element('doodle-heart', 'Hand-drawn heart'),
  'e-loop': element('doodle-loop', 'Hand-drawn circle'),
  'e-doodle-star': element('doodle-star', 'Hand-drawn star'),
  'e-sparkle': element('doodle-sparkle', 'Hand-drawn sparkle'),
  'e-arrow': element('doodle-arrow', 'Hand-drawn arrow'),
  'e-underline': element('underline', 'Hand-drawn underline'),
  'e-flower': element('doodle-flower', 'Hand-drawn flower'),
  'e-swirl': element('doodle-swirl', 'Hand-drawn swirl'),
  'e-burst': element('doodle-burst', 'Hand-drawn burst'),
};
// 12/7: the little notebook stays for pages that already have it, but isn't in the tray (it didn't match the doodles).
const NOT_IN_TRAY = new Set(['e-notebook']);

// Vacation stickers, started as the Florida beach set (12/2 crit: stickers for our Florida trip story).
// Drawn in the same style as the brand set: white cut-out edge, dark outline, soft shadow.
export const FLORIDA_STICKERS = {
  'fl-palm': brand('florida-palm', 'Palm tree'),
  'fl-flamingo': brand('florida-flamingo', 'Flamingo'),
  'fl-orange': brand('florida-orange', 'Florida orange'),
  'fl-umbrella': brand('florida-umbrella', 'Beach umbrella'),
  'fl-shell': brand('florida-shell', 'Seashell'),
  'fl-starfish': brand('florida-starfish', 'Starfish'),
  'fl-wave': brand('florida-wave', 'Wave'),
  'fl-flipflops': brand('florida-flipflops', 'Flip-flops'),
  'fl-sunglasses': brand('florida-sunglasses', 'Sunglasses'),
  'fl-label': brand('florida-label', 'Florida, sunshine state label'),
  'fl-suitcase': brand('vacation-suitcase', 'Suitcase'),
  'fl-plane': brand('vacation-plane', 'Airplane'),
  // 12/7: four more
  'fl-beachball': brand('vacation-beachball', 'Beach ball'),
  'fl-icecream': brand('vacation-icecream', 'Ice cream cone'),
  'fl-sunhat': brand('vacation-sunhat', 'Sun hat'),
  'fl-postcard': brand('vacation-postcard', 'Postcard'),
  'fl-sandcastle': brand('vacation-sandcastle', 'Sandcastle'),
  'fl-sailboat': brand('vacation-sailboat', 'Sailboat'),
  'fl-coconut': brand('vacation-coconut', 'Coconut drink'),
  'fl-crab': brand('vacation-crab', 'Crab'),
};

// Stickers saved before the branding (in the demo books and older pages) draw as their Keepsake match.
const OLD_TO_BRAND = {
  star: 'k-star', heart: 'k-heart', sun: 'k-sun', flower: 'k-flower', smiley: 'k-smiley', sparkle: 'k-leaf-star',
  bestday: 'k-best-day', us: 'k-polaroid', yay: 'k-we-did-it', 'washi-pink': 'e-tape-pink', 'washi-blue': 'e-tape-olive', 'washi-mint': 'e-tape-olive',
};

export const STICKER_COLORS = { Blue: BLUE, Teal: TEAL, Peach: PEACH, Pink: PINK, Lilac: LILAC, White: '#FFFFFF' };

const doodle = (path, fill, extra = '', viewBox = '0 0 100 100') => `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">
    <path d="${path}" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>
    <path d="${path}" fill="${fill}" transform="translate(1.6 2.2)"/>
    <path d="${path}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${extra}
  </svg>`;

const face = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})">
    <ellipse cx="-16" cy="4" rx="4.6" ry="3" fill="${CHEEK}" opacity=".7"/>
    <ellipse cx="16" cy="4" rx="4.6" ry="3" fill="${CHEEK}" opacity=".7"/>
    <circle cx="-9" cy="-2" r="3.4" fill="${INK}"/>
    <circle cx="9" cy="-2" r="3.4" fill="${INK}"/>
    <circle cx="-8" cy="-3.2" r="1.1" fill="#fff"/>
    <circle cx="10" cy="-3.2" r="1.1" fill="#fff"/>
    <path d="M-4.5 3.5C-3 8 3 8 4.5 3.5" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
  </g>`;

// Word labels use plain bold sans for now; branding will bring back a handwriting font.
function word(label, text, fill, w) {
  const path = `M16 9C${w * 0.35} 6 ${w * 0.65} 11 ${w - 16} 8C${w - 8} 8 ${w - 6} 15 ${w - 6} 24C${w - 4} 36 ${w - 7} 47 ${w - 8} 52C${w - 9} 60 ${w - 14} 60 ${w - 20} 60C${w * 0.65} 63 ${w * 0.35} 58 18 60C10 60 7 56 7 48C5 36 8 23 7 18C7 12 10 9 16 9Z`;
  const t = `<text x="${w / 2}" y="44" text-anchor="middle" transform="rotate(-2 ${w / 2} 34)" font-family="Avenir, 'Avenir Next', Nunito, sans-serif" font-weight="800" font-size="28" fill="${INK}">${text}</text>`;
  return { label, svg: (c = fill) => doodle(path, c, t, `0 0 ${w} 68`) };
}

function washi(label, fill) {
  return {
    label,
    svg: (c = fill) => `<svg viewBox="0 0 200 48" aria-hidden="true" focusable="false">
      <path d="M4 6l6-4 6 4 6-4 6 4h140l6-4 6 4 6-4 6 4v36l-6 4-6-4-6 4-6-4H28l-6 4-6-4-6 4-6-4z" fill="${c}" opacity=".82"/>
      <path d="M30 8v32M62 8v32M94 8v32M126 8v32M158 8v32" stroke="#FFFFFF" stroke-width="7" opacity=".45"/></svg>`,
  };
}

const shape = (label, fill, path, extra = '', viewBox) => ({ label, svg: (c = fill) => doodle(path, c, extra, viewBox) });

export const STICKERS = {
  star: shape('Star', PINK, 'M50 11C53 12 57 27 61 34C66 37 86 36 89 41C90 46 75 57 71 63C71 70 78 86 74 89C69 91 56 80 50 78C43 80 30 91 26 88C22 85 29 69 29 62C25 56 10 46 11 40C14 35 33 37 39 34C43 27 46 12 50 11Z', face(50, 54, 0.9)),
  heart: shape('Heart', PEACH, 'M50 86C37 76 11 59 10 36C10 21 22 12 33 14C41 15 47 21 50 29C54 20 61 13 70 13C82 13 91 24 90 38C88 60 62 77 50 86Z', face(50, 46, 1)),
  sun: shape('Sun', PEACH, 'M50 27C63 26 74 37 73 50C73 63 62 74 50 73C37 74 26 63 27 50C27 37 38 27 50 27Z M50 8L51 19 M80 20L73 27 M92 50L81 51 M79 80L72 72 M50 92L50 81 M21 80L28 73 M8 50L19 49 M20 21L28 28', face(50, 50, 0.85)),
  sparkle: shape('Sparkle', BLUE, 'M50 9C53 30 62 44 90 50C63 56 54 68 50 91C46 68 37 56 10 50C38 44 47 31 50 9Z M82 16L82 28 M76 22L88 22 M18 74L18 84 M13 79L23 79'),
  yay: word('YAY! label', 'YAY!', PEACH, 136),
  flower: shape('Flower', PINK, 'M40.6 37.1C30 3 70 3 59.4 37.1C88.5 16.5 100.9 54.5 65.2 54.9C93.8 76.2 61.4 99.8 50 66C38.6 99.8 6.2 76.2 34.8 54.9C-.9 54.5 11.5 16.5 40.6 37.1Z', `<circle cx="50" cy="49" r="15" fill="#fff" stroke="${INK}" stroke-width="3"/>${face(50, 49, 0.55)}`),
  smiley: shape('Smiley', TEAL, 'M50 11C72 10 90 28 89 50C90 72 71 90 50 89C28 90 10 71 11 50C10 28 28 12 50 11Z', face(50, 50, 1.5)),
  moon: shape('Moon', BLUE, 'M60 10C38 8 14 26 13 52C12 76 33 92 56 90C70 89 83 81 88 70C66 76 44 62 44 41C44 28 50 17 60 10Z M76 22L76 32 M71 27L81 27', `<path d="M20 50c2 3 6 3 8 0M36 56c2 3 6 3 8 0M28 66c2 4 6 4 8 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="20" cy="60" rx="4" ry="2.6" fill="${CHEEK}" opacity=".85"/><ellipse cx="45" cy="66" rx="4" ry="2.6" fill="${CHEEK}" opacity=".85"/>`),
  bolt: shape('Lightning bolt', PEACH, 'M60 9C47 24 33 41 21 56C30 56 38 55 46 55C43 67 39 79 36 91C51 74 66 57 80 40C71 40 63 41 55 41C57 30 58 20 60 9Z', face(49, 48, 0.42)),
  crown: shape('Crown', TEAL, 'M14 78C12 60 10 42 9 28C17 36 26 44 32 47C38 38 44 26 50 15C56 26 62 38 68 47C74 44 84 35 91 27C90 42 88 61 86 78C62 82 38 82 14 78Z', `<circle cx="50" cy="14" r="5" fill="${PINK}" stroke="${INK}" stroke-width="2.6"/><circle cx="9" cy="27" r="4.4" fill="${PEACH}" stroke="${INK}" stroke-width="2.6"/><circle cx="91" cy="26" r="4.4" fill="${PEACH}" stroke="${INK}" stroke-width="2.6"/>${face(50, 63, 0.9)}`),
  balloon: shape('Balloon', PEACH, 'M50 9C69 8 83 23 82 42C82 60 65 73 50 75C35 73 18 60 18 42C17 23 31 9 50 9Z M50 75L44 82L56 82Z M50 82L45 88 M45 88L52 94', `<path d="M30 30C32 23 37 19 43 18" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>${face(50, 44, 0.95)}`),
  cloud: shape('Cloud', MIST, 'M27 76C14 76 7 67 8 57C9 47 18 41 27 43C29 28 41 20 54 23C65 25 72 33 73 42C84 41 93 49 92 60C91 70 83 77 72 76C58 78 41 78 27 76Z', face(50, 54, 1)),
  music: shape('Music notes', BLUE, 'M36 72C36 82 16 86 14 76C12 66 34 60 36 72Z M82 62C82 72 62 76 60 66C58 56 80 50 82 62Z M35 26L82 14L82 28L35 40Z M36 72L35 26 M82 62L82 14'),
  bestday: word('BEST DAY label', 'BEST DAY', TEAL, 190),
  omg: word('OMG label', 'OMG', PINK, 112),
  us: word('US! label', 'US!', PEACH, 96),
  // Washi tape (used on a seed page)
  'washi-pink': washi('Pink washi tape', '#F4B6C2'),
  'washi-blue': washi('Blue washi tape', '#AFC8EE'),
  'washi-mint': washi('Mint washi tape', TEAL),
};

Object.assign(STICKERS, BRAND_STICKERS, BRAND_ELEMENTS, FLORIDA_STICKERS);

// The 16 Keepsake stickers shown in the edit panel, in the same order as the Figma sticker set.
export const TRAY = Object.keys(BRAND_STICKERS);
// Tape and doodles get their own row in the edit panel.
// 12/7: by thickness. The solid shapes first (the Keepsake drop leads), then thick lines to thin, so the arrow and underline end the row.
const ELEMENT_ORDER = ['e-tape-olive', 'e-tape-pink', 'e-mark', 'e-star', 'e-star-small', 'e-sparkle', 'e-burst', 'e-flower', 'e-swirl', 'e-heart', 'e-doodle-star', 'e-loop', 'e-arrow', 'e-underline'];
export const ELEMENT_TRAY = [...ELEMENT_ORDER, ...Object.keys(BRAND_ELEMENTS).filter((kind) => !ELEMENT_ORDER.includes(kind))].filter((kind) => BRAND_ELEMENTS[kind] && !NOT_IN_TRAY.has(kind));
// The Vacation set gets its own row too.
export const FLORIDA_TRAY = Object.keys(FLORIDA_STICKERS);

// Tape can be recolored (11/18 crit): it's drawn inline with the same zigzag shape as the board's tape.
const TAPE_PATH = 'M6.6 0H202.4L209 6.6L202.4 13.2L209 19.8L202.4 25.3L209 31.9L202.4 38.5L209 44L202.4 50.6H6.6L0 44L6.6 38.5L0 31.9L6.6 25.3L0 19.8L6.6 13.2L0 6.6L6.6 0Z';
const TAPE_DEFAULT = { 'e-tape-olive': '#B9D18C', 'e-tape-pink': '#FF9797' };
export const isTape = (kind) => Boolean(TAPE_DEFAULT[OLD_TO_BRAND[kind] || kind]);
// Washi texture (same as brand/elements/tape-*.svg): slightly rough edges, fibers along the tape, paper grain.
const WASHI_FILTER = '<filter id="washi-tape" x="-3%" y="-8%" width="106%" height="116%" color-interpolation-filters="sRGB"> <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" result="edge"/> <feDisplacementMap in="SourceGraphic" in2="edge" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="rough"/> <feTurbulence type="fractalNoise" baseFrequency="0.011 0.38" numOctaves="2" seed="5" result="fib"/> <feColorMatrix in="fib" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.35 -0.66" result="light"/> <feComposite in="light" in2="rough" operator="in" result="lightIn"/> <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="9" result="g"/> <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.32  0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 -0.7 0.3" result="grain"/> <feComposite in="grain" in2="rough" operator="in" result="grainIn"/> <feMerge><feMergeNode in="rough"/><feMergeNode in="grainIn"/><feMergeNode in="lightIn"/></feMerge> </filter>';
const tapeSvg = (color) => `<svg class="tape-svg" viewBox="0 0 209 50.6" aria-hidden="true" focusable="false"><defs>${WASHI_FILTER}</defs><path d="${TAPE_PATH}" fill="${color}" fill-opacity=".88" filter="url(#washi-tape)"/></svg>`;

// 12/7: the doodles and stars are drawn inline (from doodles.js) so their color can be changed.
export const isDoodle = (kind) => Boolean(DOODLES[OLD_TO_BRAND[kind] || kind]);
const doodleSvg = (k, color) => {
  const d = DOODLES[k];
  const c = color && /^#[0-9a-f]{6}$/i.test(color) ? color : d.color;
  return `<svg class="doodle-svg" viewBox="${d.vb}" fill="none" aria-hidden="true" focusable="false">${d.body.replaceAll('COLOR', c)}</svg>`;
};

// The color a tape or doodle has before anyone picks one.
export const stickerDefaultColor = (kind) => { const k = OLD_TO_BRAND[kind] || kind; return TAPE_DEFAULT[k] || DOODLES[k]?.color || null; };
export const isBrandSticker = (kind) => Boolean(STICKERS[OLD_TO_BRAND[kind] || kind]?.brand);
export const stickerSvg = (kind, color) => {
  const k = OLD_TO_BRAND[kind] || kind;
  if (TAPE_DEFAULT[k]) return tapeSvg(color && /^#[0-9a-f]{6}$/i.test(color) ? color : TAPE_DEFAULT[k]);
  if (DOODLES[k]) return doodleSvg(k, color);
  const s = STICKERS[k] || STICKERS['k-star'];
  return s.brand ? s.svg() : s.svg(color || undefined);
};
