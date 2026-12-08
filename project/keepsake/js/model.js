// The data model: constants, factories, and pure helpers. No DOM code here.

// 12/7: three more (Active, Party, Music) so there are 8, two even rows. The colors still mark ideas on the
// bucket list; the Add an idea form shows an icon for each instead.
// Each gets a light brand color (some repeat) so the dark icon on it stays readable.
export const CATEGORIES = {
  Adventure: '#B9D18C',
  Active: '#F2CF72',
  Trip: '#BCD4C9',
  Food: '#FF9797',
  Chill: '#E1CFCD',
  Party: '#FF9797',
  Music: '#BCD4C9',
  Creative: '#F2CF72',
  Other: '#D6D3D1', // 12/8: you type what kind it is (saved as otherCategory)
};

// Line icons (24×24) for each category.
export const CATEGORY_ICONS = {
  Adventure: '<path d="M3 19 9.5 8l4 6.5L16 11l5 8Z"/><path d="m8 10.6 1.5 1.4 1.4-1.3"/>',
  Active: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12"/>',
  Trip: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M8 7.5v12M16 7.5v12"/>',
  Food: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z"/><path d="M9 3.5c-1 1.2 1 2.3 0 3.8M13 3.5c-1 1.2 1 2.3 0 3.8"/>',
  Chill: '<path d="M4.5 9.5h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z"/><path d="M15.5 11h1.8a2.4 2.4 0 0 1 0 4.8h-2.1M8 3.5v3M11.5 3.5v3"/>',
  Party: '<path d="m4 20 4.6-11.4 6.8 6.8Z"/><path d="M13 4.5l.8 2M19.5 11l-2 .8M17.5 4.5l-1.8 2.8M15 9.5l1.2-1.2"/>',
  Music: '<path d="M9 17.5V6l10.5-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/>',
  Creative: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 2-1 2-2 0-1.2-1-1.4-1-2.4s.8-1.6 2-1.6h1.8a3.7 3.7 0 0 0 3.7-3.7c0-4.1-3.8-7.3-8.5-7.3Z"/><circle cx="8" cy="11" r="1.1" fill="currentColor"/><circle cx="11" cy="7.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/>',
  Other: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0Z"/><circle cx="8" cy="8" r="1.4"/>',
};

// 12/7: an idea can have more than one category. Older ideas only have \`category\`.
export const categoriesOf = (item) => {
  const list = Array.isArray(item?.categories) ? item.categories.filter((c) => CATEGORIES[c]) : [];
  return list.length ? list : [CATEGORIES[item?.category] ? item.category : 'Adventure'];
};
// 12/8: the words to show for an idea's categories ("Other" shows what the person typed instead).
export const categoryNames = (item) => categoriesOf(item).map((c) => (c === 'Other' && String(item?.otherCategory || '').trim()) || c);
// 12/8: cost is Free, $, $$, $$$ or an exact amount like "$25".
export const isCostAmount = (cost) => /^\$\d/.test(String(cost || ''));
// The category's line icon, in the text color (the form, the bucket list, the idea popup).
export const categoryBadge = (name) => `<svg class="cat-icon" viewBox="0 0 24 24" aria-hidden="true">${CATEGORY_ICONS[name] || ''}</svg>`;

export const COSTS = ['Free', '$', '$$', '$$$'];

// Bucket list items are sorted and filtered by season, in this order.
export const SEASONS = ['Summer', 'Fall', 'Winter', 'Spring', 'Someday'];

// Guesses a season from a free-text "when" (used for older saved items that have no season).
export function guessSeason(when = '') {
  const w = when.toLowerCase();
  if (/summer|june|july|august|beach/.test(w)) return 'Summer';
  if (/fall|autumn|september|october|november|halloween|thanksgiving/.test(w)) return 'Fall';
  if (/winter|december|january|february|over break|christmas|holiday/.test(w)) return 'Winter';
  if (/spring|march|april|may|finals|graduation/.test(w)) return 'Spring';
  return 'Someday';
}

// Avatar colors for members, used in order for new people.
// Keepsake person colors: taupe, berry, olive first (Maya, Tori, Leandra on the brand board), then the sticker colors.
export const MEMBER_COLORS = ['#9B9090', '#D06B6B', '#B9D18C', '#FF9797', '#F2CF72', '#BCD4C9', '#E1CFCD', '#510C0D']; // brand colors only

// Invite codes: 6 letters and numbers, without ones that are easy to mix up (0/O, 1/I/L).
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const normalizeCode = (code) => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const randomCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
// The same code every time for the same book id (for older books saved before codes existed).
export function codeFromId(id) {
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return Array.from({ length: 6 }, (_, i) => CODE_CHARS[(h >>> (i * 5)) % CODE_CHARS.length]).join('');
}

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// Note fonts: notes are Avenir only. Figma Hand is kept for the logo, the bucket list heading and book titles,
// so notes saved in Figma Hand (Kalam), Miniver, Inter or older fonts all show in Avenir.
// 11/22: three note fonts. Figma Hand (shown as Kalam) is always lowercase, like everywhere else.
export const FONTS = {
  avenir: { label: 'Avenir', role: 'Clean', family: 'var(--display)', weight: 500, size: 0.82 },
  kalam: { label: 'Figma Hand', role: 'Big moments', family: 'var(--big)', weight: 400, size: 1, lowercase: true },
  script: { label: 'Script', role: 'Handwritten', family: 'var(--script)', weight: 400, size: 1.05 },
};
// Note colors and tape colors, from the brand palette.
export const TEXT_COLORS = { Maroon: '#510C0D', Berry: '#D06B6B', Taupe: '#7D6463', Olive: '#7E9A4E', Pink: '#FF9797', Ink: '#2B2B2B' };
// 12/7: in color order (pinks to reds, yellow, greens, then the neutrals). Grey is only in the photo tape list (an even 9 + None).
export const TAPE_COLORS = { Rose: '#E1CFCD', Pink: '#FF9797', Berry: '#D06B6B', Maroon: '#510C0D', Butter: '#F2CF72', Olive: '#B9D18C', Sage: '#BCD4C9', Grey: '#D6D3D1', Taupe: '#9B9090' };
// Notes saved in Miniver (before 11/21) show in Script, which is Miniver again.
export const fontOf = (item) => FONTS[item?.font] || (item?.font === 'miniver' ? FONTS.script : FONTS.avenir);
export const fontCss = (item) => `font-family:${fontOf(item).family};font-weight:${fontOf(item).weight || 400};text-transform:${fontOf(item).lowercase ? 'lowercase' : 'none'}`;

// Preset covers. `ink` is the title color that reads well on `color`.
export const COVER_PRESETS = [
  // Same ids as before (so saved books keep their cover), now in the Keepsake palette.
  // 11/21: each one its own notebook. spine: rings / cloth / none. label: paper / pill / stamp / tag / band.
  // place: where the title label sits (top / center / bottom). tapePos / doodlePos: their usual spots.
  { id: 'terracotta-dots', color: '#D06B6B', pattern: 'dots', ink: '#510C0D', tape: 'olive', doodle: 'elements/doodle-heart',
    spine: 'rings', label: 'paper', place: 'bottom' },
  { id: 'sun-arch', color: '#F2CF72', pattern: 'arch', ink: '#510C0D', tape: 'none', doodle: 'elements/doodle-sparkle',
    spine: 'none', label: 'pill', place: 'top', doodlePos: { x: 18, y: 36 } },
  { id: 'night-stars', color: '#510C0D', pattern: 'stars', ink: '#510C0D', tape: 'pink', doodle: 'elements/star-small',
    spine: 'cloth', label: 'stamp', place: 'center', tapePos: { x: 30, y: 7 }, doodlePos: { x: 80, y: 66 } },
  { id: 'sage-stripes', color: '#B9D18C', pattern: 'stripes', ink: '#510C0D', tape: 'pink', doodle: 'elements/doodle-star',
    spine: 'rings', label: 'tag', place: 'top', tapePos: { x: 66, y: 90 }, doodlePos: { x: 82, y: 40 } },
  { id: 'lilac-waves', color: '#9B9090', pattern: 'waves', ink: '#510C0D', tape: 'none', doodle: 'elements/doodle-loop',
    spine: 'none', label: 'band', place: 'bottom', doodlePos: { x: 30, y: 20 } },
  { id: 'cream-checker', color: '#E1CFCD', pattern: 'checker', ink: '#510C0D', tape: 'olive', doodle: 'mark',
    spine: 'cloth', label: 'paper', place: 'center', tapePos: { x: 62, y: 34 }, doodlePos: { x: 80, y: 80 } },
  { id: 'blush-confetti', color: '#FF9797', pattern: 'confetti', ink: '#510C0D', tape: 'olive', doodle: 'elements/doodle-heart',
    spine: 'none', label: 'paper', place: 'top', tapePos: { x: 50, y: 10 }, doodlePos: { x: 78, y: 82 } },
  { id: 'teal-grid', color: '#BCD4C9', pattern: 'grid', ink: '#510C0D', tape: 'pink', doodle: 'elements/doodle-sparkle',
    spine: 'rings', label: 'pill', place: 'bottom', tapePos: { x: 70, y: 9 }, doodlePos: { x: 30, y: 30 } },
];

// Page backgrounds (bucket list and any spread), in the Keepsake palette.
// Grouped for the Page tab (11/21: more choices, like small, medium and large dots). Old ids keep working.
export const PAGE_BG_GROUPS = [
  ['Plain', { paper: 'Paper', mint: 'Mint', sage: 'Sage' }],
  ['Dots', { 'dots-sm': 'Small dots', dots: 'Medium dots', 'dots-lg': 'Large dots', 'dots-berry': 'Berry dots', 'dots-rose': 'Blue dots', 'dots-butter': 'Butter dots' }],
  ['Grid', { 'grid-sm': 'Small grid', grid: 'Medium grid', 'grid-lg': 'Large grid' }],
  ['Lines', { 'lined-sm': 'Narrow lines', lined: 'Medium lines', 'lined-lg': 'Wide lines' }],
  ['Patterns', { gingham: 'Gingham', 'gingham-lg': 'Big gingham', 'gingham-sage': 'Sage gingham', stripes: 'Pink stripes', 'stripes-butter': 'Butter stripes', 'stripes-sage': 'Sage stripes' }],
];
// 12/3: Rose, Blush and Butter left the Page tab, but pages that already use them still show them.
const RETIRED_PLAIN = { rose: 'Rose', blush: 'Blush', butter: 'Butter' };
export const PAGE_BACKGROUNDS = Object.assign({}, ...PAGE_BG_GROUPS.map(([, items]) => items), RETIRED_PLAIN);
// Plain colors have no pattern, so only their opacity can change (not their size).
export const PLAIN_BGS = new Set([...Object.keys(PAGE_BG_GROUPS[0][1]), ...Object.keys(RETIRED_PLAIN)]);
// A page's background settings: opacity 0.1–1 and pattern size 0.5–2.5 (1 = as drawn).
export const bgOpacity = (spread) => clampNum(spread?.bgOpacity, 0.1, 1, 1);
export const bgSize = (spread) => clampNum(spread?.bgSize, 0.5, 2.5, 1);
function clampNum(v, lo, hi, fallback) { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback; }
export const pageBg = (value) => (PAGE_BACKGROUNDS[value] ? value : 'paper');

export const coverPreset = (id) => COVER_PRESETS.find((p) => p.id === id) || COVER_PRESETS[0];

// Edit cover: a cover can also be built piece by piece ({ type: 'custom', color, pattern, tape, doodle }),
// and a photo cover can pick its own tape and sticker. Everything in the Keepsake palette and brand kit.
export const COVER_COLORS = { Berry: '#D06B6B', Pink: '#FF9797', Rose: '#E1CFCD', Butter: '#F2CF72', Olive: '#B9D18C', Sage: '#BCD4C9', Taupe: '#9B9090', Maroon: '#510C0D', Grey: '#D6D3D1' }; // 12/7: Grey (same as the photo tape) makes it an even 9
export const COVER_PATTERNS = { none: 'Plain', dots: 'Dots', stripes: 'Stripes', grid: 'Grid', checker: 'Gingham', waves: 'Waves', stars: 'Stars', confetti: 'Confetti', arch: 'Sunrise' };
export const COVER_TAPES = { olive: 'Olive', pink: 'Pink', none: 'No tape' };
export const COVER_DOODLES = {
  'elements/doodle-heart': 'Heart', 'elements/doodle-sparkle': 'Sparkle', 'elements/doodle-star': 'Star',
  'elements/star-small': 'Small star', 'elements/doodle-loop': 'Loop', mark: 'Keepsake mark', none: 'None',
};

// Everything needed to draw a cover, whichever kind it is. `seed` keeps random patterns the same each time.
export function coverStyle(cover, seed = 'cover') {
  // tapePos / doodlePos: where you dragged them, as the center point in % of the cover (unset = the usual spot).
  const place = { tapePos: cover?.tapePos || null, doodlePos: cover?.doodlePos || null };
  // The notebook's look (spine, label style, label spot); edited covers keep the look they started from.
  const look = { spine: cover?.spine || 'rings', label: cover?.label || 'paper', place: cover?.place || 'bottom' };
  // 11/22: the title's format, a page paper instead of a pattern, and how strong / big the background is.
  const fmt = {
    titleAlign: cover?.titleAlign || null, titleSize: Number(cover?.titleSize) || 1, titleColor: cover?.titleColor || null, labelColor: cover?.labelColor || null,
    paper: cover?.paper || null, bgOpacity: cover?.bgOpacity ?? 1, bgSize: Number(cover?.bgSize) || 1,
  };
  if (cover?.type === 'custom') {
    return { id: seed, color: fmt.paper ? '#FFFDFB' : (cover.color || COVER_COLORS.Berry), pattern: fmt.paper ? 'none' : (cover.pattern || 'none'), ink: '#510C0D', tape: cover.tape || 'olive', doodle: cover.doodle || 'none', ...look, ...place, ...fmt };
  }
  if (cover?.type === 'photo') {
    return { id: seed, color: '#510C0D', pattern: 'none', ink: '#510C0D', tape: cover.tape || 'pink', doodle: cover.doodle || 'elements/doodle-heart', ...look, ...place, ...fmt, paper: null };
  }
  const preset = coverPreset(cover?.presetId);
  return { ...preset, tapePos: place.tapePos || preset.tapePos || null, doodlePos: place.doodlePos || preset.doodlePos || null };
}

export const uid = (prefix = 'id') => `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

export function createBook({ title, cover, members, hasBucketList }) {
  return {
    id: uid('book'),
    title,
    cover: cover || { type: 'preset', presetId: COVER_PRESETS[0].id },
    members,
    hasBucketList: Boolean(hasBucketList),
    code: randomCode(), // friends join the book with this code
    bucketList: [],
    // Without a bucket list the book starts with one blank spread.
    spreads: hasBucketList ? [] : [createSpread()],
    createdAt: new Date().toISOString(),
  };
}

export function createSpread(title = '', linkedItemId = null) {
  return { id: uid('spread'), title, linkedItemId, leftPage: { items: [] }, rightPage: { items: [] } };
}

export function createBucketItem(fields) {
  return {
    id: uid('item'),
    title: '',
    addedBy: null,
    addedAt: new Date().toISOString(),
    location: '',
    when: '',
    date: '', // 12/8: an optional day, "2026-12-12"
    cost: 'Free',
    category: 'Adventure',
    season: 'Someday',
    notes: '',
    whosIn: [],
    status: 'idea',
    spreadId: null,
    ...fields,
  };
}

// Positions and sizes are percentages of the page, so items scale with it.
export function createPageItem(type, props) {
  return { id: uid('pi'), type, x: 10, y: 10, width: 30, rotation: 0, z: 1, ...props };
}

// The table of contents (when on) is pages 1–2 and isn't stored in `spreads`.
// 12/3: a long bucket list takes more spreads: 10 ideas on the first, 14 on each one after.
// 12/8: the first bucket list spread holds 13 ideas (6 left, 7 right), the next ones 7 a page (pages.js).
export const tocSpreadsFor = (ideas) => (ideas <= 13 ? 1 : 1 + Math.ceil((ideas - 13) / 14));
// An idea's optional date ("2026-12-12") as "Dec 12", read as a local day so it never shifts a day.
export const formatIdeaDate = (day) => {
  const [y, m, d] = String(day || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(y !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
};
export const tocSpreads = (book) => (book.hasBucketList ? tocSpreadsFor(book.bucketList.length) : 0);
export const spreadCount = (book) => book.spreads.length + tocSpreads(book);
export const pageCount = (book) => spreadCount(book) * 2;

// Page numbers for a spread in `book.spreads`, e.g. [3, 4].
export function pagesForSpread(book, spreadIndex) {
  const first = (spreadIndex + tocSpreads(book)) * 2 + 1;
  return [first, first + 1];
}

export function photoKeysInBook(book) {
  const keys = [];
  if (book.cover?.type === 'photo' && book.cover.photoKey) keys.push(book.cover.photoKey);
  for (const spread of book.spreads) {
    for (const page of [spread.leftPage, spread.rightPage]) {
      for (const item of page.items) if (item.type === 'photo' && item.photoKey) keys.push(item.photoKey);
    }
  }
  return keys;
}
