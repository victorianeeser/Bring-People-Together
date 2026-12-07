// Who "you" are in this browser: a random id plus the name you typed when you joined.
// Kept in localStorage so a reload keeps you as the same person.

const KEY = 'scrapbook.identity';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

const saved = load();

export const ME = saved.id || `me-${Math.random().toString(36).slice(2, 10)}`;
export let ME_NAME = saved.name || '';

let chosenColor = saved.color || ''; // 12/7: the color you picked when you joined

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ id: ME, name: ME_NAME, ...(chosenColor ? { color: chosenColor } : {}) }));
  } catch {
    // Private mode: you stay the same person until the tab closes.
  }
}
if (!saved.id) persist();

export function setMyName(name) {
  ME_NAME = name;
  persist();
}

export const hasName = () => Boolean(ME_NAME);

// Your live color: your cursor, your outline on things you've selected, and your circle in "who's here".
// Bright enough for white text, and picked from your id so it stays the same on every visit.
// Only Keepsake brand colors (11/21): berry, maroon, taupe, olive, pink, butter, sage.
// Light ones get dark letters (inkFor in ui.js), so every color stays readable.
export const LIVE_COLORS = ['#D06B6B', '#510C0D', '#9B9090', '#B9D18C', '#FF9797', '#F2CF72', '#BCD4C9'];
const hash = [...ME].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export let MY_COLOR = chosenColor || LIVE_COLORS[hash % LIVE_COLORS.length];

// 12/7: you pick your color when you join (same brand colors and order as the tape).
export const PICK_COLORS = { Rose: '#E1CFCD', Pink: '#FF9797', Berry: '#D06B6B', Maroon: '#510C0D', Butter: '#F2CF72', Olive: '#B9D18C', Sage: '#BCD4C9', Taupe: '#9B9090' };
export const hasChosenColor = () => Boolean(chosenColor);
export function setMyLiveColor(color) {
  chosenColor = color;
  MY_COLOR = color;
  persist();
}
