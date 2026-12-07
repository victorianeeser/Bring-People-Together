// Rendering pages and spreads to HTML. Used by the open book, the overview, and the open/close animation.

import { CATEGORIES, SEASONS, fontCss, pageBg, bgOpacity, bgSize, tocSpreadsFor, categoriesOf, categoryBadge } from './model.js';
import { photoLookHtml } from './photolook.js';
import { stickerSvg, STICKERS } from './stickers.js';
import { photoUrl } from './storage.js';
import { esc, inkFor, brandColor } from './ui.js';
import { isHidden, adderOf } from './moderation.js';

// The book as a list of spreads. With a bucket list on, the table of contents is spread 0.
export function spreadsOf(book) {
  const list = book.spreads.map((spread) => ({ kind: 'spread', spread }));
  const toc = Array.from({ length: tocParts(book) }, (_, part) => ({ kind: 'toc', part }));
  return [...toc, ...list];
}

// 12/3: a long bucket list gets more spreads. The first spread holds 5 ideas a page (under the heading and
// season tabs); each extra spread holds 7 a page.
const TOC_FIRST = 5;
const TOC_PAGE = 7;
export function tocParts(book) {
  if (!book.hasBucketList) return 0;
  return tocSpreadsFor(book.bucketList.filter((item) => !isHidden(item)).length);
}
// Where a spread is, as a key everyone shares (presence, follow): the spread's id, or "contents" for the
// bucket list ("contents-1", "contents-2"… for its extra spreads).
export const entryKey = (entry) => (!entry ? '' : entry.kind === 'spread' ? entry.spread.id : entry.part ? `contents-${entry.part}` : 'contents');
export const indexOfKey = (book, key) => spreadsOf(book).findIndex((entry) => entryKey(entry) === key);

export const spreadPageNumbers = (index) => [index * 2 + 1, index * 2 + 2];
// 12/3: how page numbers show everywhere on screen: "3 - 4" (a short dash with thin spaces)
export const pageRange = (index) => {
  const [a, b] = spreadPageNumbers(index);
  return `${a}\u2009-\u2009${b}`;
};
export const ppLabel = (index) => {
  const [a, b] = spreadPageNumbers(index);
  return `pp. ${a}–${b}`;
};

// The background a spread's pages use: the bucket list has its own, every other spread has its own.
export function spreadBg(book, index) {
  const entry = spreadsOf(book)[index];
  if (!entry) return 'paper';
  // The bucket list is always plain paper (11/21: its background can't be changed anymore).
  return entry.kind === 'toc' ? 'paper' : pageBg(entry.spread.bg);
}

// The opacity and size of a spread's background, as CSS variables for its pages.
export function spreadBgVars(book, index) {
  const entry = spreadsOf(book)[index];
  const spread = entry?.kind === 'spread' ? entry.spread : null;
  return `--bg-op:${bgOpacity(spread)};--bg-scale:${bgSize(spread)}`;
}

export function spreadTitle(book, index) {
  const entry = spreadsOf(book)[index];
  if (!entry) return '';
  return entry.kind === 'toc' ? 'Our bucket list' : entry.spread.title || 'Untitled spread';
}

export function itemStyle(item) {
  // --w: the width it may grow to. Notes shrink to fit their text up to that width (see styles.css).
  return `left:${item.x}%;top:${item.y}%;width:${item.width}%;--w:${item.width}%;transform:rotate(${item.rotation || 0}deg);z-index:${item.z || 1}`;
}

// Notes use the note font in FONTS (model.js): Avenir.
// Sizes were set for handwriting, which runs larger, so they're scaled down.
export const textFontSize = (item) => `${(item.size || 7) * 0.6}cqw`;

export function itemLabel(item) {
  if (item.type === 'photo') return item.video ? 'Video' : 'Photo';
  if (item.type === 'text') return item.content.trim() ? `Note: ${item.content.trim().slice(0, 40)}` : 'Empty note';
  return `${STICKERS[item.kind]?.label || 'Sticker'} sticker`;
}

// Note options: alignment (left / center / right) and a label behind the text (paper, tag, rose, tape).
export const NOTE_ALIGNS = ['left', 'center', 'right'];
export const NOTE_LABELS = { none: 'None', paper: 'Paper', tag: 'Tag', rose: 'Rose', tape: 'Tape' };
const noteClass = (item) => `${NOTE_ALIGNS.includes(item.align) && item.align !== 'left' ? ` align-${item.align}` : ''}${NOTE_LABELS[item.label] && item.label !== 'none' ? ` label-${item.label}` : ''}`;

// In the open book, items can be selected (and reached with Tab), so they get a role and label.
// In the open book each item also shows who added it (on hover and when selected), in their color.
function itemHtml(item, interactive, book) {
  const adder = interactive && book ? adderOf(book, item) : null;
  const lockedClass = item.locked ? ' is-locked' : ''; // locked in place: can't be moved by accident
  const credit = adder ? ` data-by="${esc(adder.name)}"` : '';
  const creditStyle = adder ? `;--by:${esc(brandColor(adder.color))};--by-ink:${inkFor(adder.color)}` : '';
  const attrs = `data-id="${esc(item.id)}"${credit} style="${itemStyle(item)}${creditStyle}${item.type === 'text' ? `;${fontCss(item)};font-size:${textFontSize(item)};color:${esc(item.color || '#2B2B2B')}` : ''}"`
    + (interactive ? ` tabindex="0" role="button" aria-pressed="false" aria-label="${esc(itemLabel(item))}${adder ? `, added by ${esc(adder.name)}` : ''}"` : '');
  if (item.type === 'photo') {
    const fill = item.photoKey && item.video
      ? `<video class="photo-img" data-photo-key="${esc(item.photoKey)}" muted loop playsinline autoplay draggable="false"></video>`
      : item.photoKey
      ? `<img class="photo-img" data-photo-key="${esc(item.photoKey)}" alt="" draggable="false">`
      : item.slot
      ? `<span class="photo-fill slot-fill" style="--ar:1 / ${item.aspect || 0.78}"><span class="slot-label">+ Add photo</span></span>`
      : `<span class="photo-fill" style="--ar:1 / ${item.aspect || 0.78};background:${esc(item.placeholder || '#DDD6CA')}"></span>`;
    const badge = item.video ? '<span class="video-badge" aria-hidden="true"></span>' : '';
    return `<div class="pi pi-photo frame-is-${esc(item.frame || 'polaroid')}${lockedClass}${item.slot && !item.photoKey ? ' is-slot' : ''}" ${attrs}>${photoLookHtml(item, fill)}${badge}</div>`;
  }
  if (item.type === 'text') {
    return `<div class="pi pi-text${lockedClass}${noteClass(item)}" ${attrs} data-placeholder="Write something">${esc(item.content)}</div>`;
  }
  return `<div class="pi pi-sticker${lockedClass}" ${attrs}>${stickerSvg(item.kind, item.color)}</div>`;
}

// Reported items are left out (see moderation.js).
export const pageItemsHtml = (page, interactive = false, book = null) =>
  [...page.items].filter((item) => !isHidden(item)).sort((a, b) => (a.z || 0) - (b.z || 0)).map((item) => itemHtml(item, interactive, book)).join('');

// Table of contents: the bucket list. In the open book it's interactive (buttons);
// in thumbnails and the opening cover it's a plain copy, so nothing nests inside other buttons.
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

export const spreadIndexOf = (book, spreadId) => spreadsOf(book).findIndex((e) => e.kind === 'spread' && e.spread.id === spreadId);

function tocEntryHtml(book, item, interactive, season = null) {
  const members = Object.fromEntries(book.members.map((m) => [m.id, m]));
  const adder = members[item.addedBy];
  const going = item.whosIn.map((id) => members[id]).filter(Boolean);
  const spreadIndex = spreadIndexOf(book, item.spreadId);
  const page = spreadIndex > 0 ? spreadPageNumbers(spreadIndex)[0] : null;
  const done = item.status === 'done';
  const face = (m) => `<span class="avatar" style="--avatar:${esc(brandColor(m.color))};--avatar-ink:${inkFor(m.color)}" title="${esc(m.name)}">${esc(String(m.name || '?').trim().charAt(0).toUpperCase())}</span>`;
  const title = interactive
    ? `<button type="button" class="toc-title toc-open" data-action="toc-item" data-id="${esc(item.id)}" aria-haspopup="dialog">${esc(item.title)}<span class="visually-hidden">${done ? ', done' : ''}</span></button>`
    : `<span class="toc-title">${esc(item.title)}</span>`;
  const link = done && page
    ? (interactive
      ? `<button type="button" class="toc-link" data-action="toc-link" data-index="${spreadIndex}" aria-label="Go to page ${page}, ${esc(item.title)}">p. ${page} →</button>`
      : `<span class="toc-link">p. ${page} →</span>`)
    : '';
  return `
    <li class="toc-entry ${done ? 'is-done' : ''}">
      <span class="toc-mark" aria-hidden="true">${done ? CHECK : ''}</span>
      <span class="toc-main">
        ${title}
        <span class="toc-meta">
          <span class="cat-badges">${categoriesOf(item).map(categoryBadge).join('')}</span>${esc(categoriesOf(item).join(', '))}${season ? '' : ` · ${esc(item.season || 'Someday')}`}
          ${adder ? `<span class="toc-by">added by ${face(adder)}</span>` : ''}
          ${link ? `<span class="toc-sep" aria-hidden="true">·</span>${link}` : ''}
        </span>
      </span>
      <span class="avatars toc-going" aria-label="${going.length} in">${going.slice(0, 3).map(face).join('')}${going.length > 3 ? `<span class="avatar toc-more-faces">+${going.length - 3}</span>` : ''}</span>

    </li>`;
}

// Ideas in season order (Summer, Fall, Winter, Spring, Someday), optionally just one season.
// 12/3: done ideas go to the end, so what's still to do stays together.
export function sortedIdeas(book, season = null) {
  const rank = (i) => { const r = SEASONS.indexOf(i.season || 'Someday'); return r < 0 ? SEASONS.length : r; };
  return book.bucketList
    .map((item, order) => ({ item, order }))
    .filter(({ item }) => !isHidden(item))
    .filter(({ item }) => !season || (item.season || 'Someday') === season)
    .sort((a, b) => (a.item.status === 'done') - (b.item.status === 'done') || rank(a.item) - rank(b.item) || a.order - b.order)
    .map(({ item }) => item);
}

function seasonTabsHtml(season, interactive) {
  const tab = (value, label) => {
    const on = (season || null) === value;
    return interactive
      ? `<button type="button" class="season-tab" data-action="toc-season" data-season="${value || ''}" aria-pressed="${on}">${label}</button>`
      : `<span class="season-tab" aria-pressed="${on}">${label}</span>`;
  };
  return `<div class="season-tabs" role="group" aria-label="Show ideas for">${tab(null, 'All')}${SEASONS.map((s) => tab(s, s)).join('')}</div>`;
}

// single (phones, 11/23): one page at a time, so a spread's ideas go on one scrolling page.
// part: which bucket list spread (0 = the first, with the heading and season tabs).
function tocHtml(book, interactive, season = null, single = false, part = 0) {
  const items = sortedIdeas(book, season);
  const parts = tocParts(book);
  const per = part === 0 ? TOC_FIRST : TOC_PAGE;
  const start = part === 0 ? 0 : TOC_FIRST * 2 + (part - 1) * TOC_PAGE * 2;
  const isLast = part === parts - 1;
  let left = items.slice(start, start + per);
  let right = items.slice(start + per, isLast ? undefined : start + per * 2);
  if (single) { left = [...left, ...right]; right = []; }
  // "Add an idea" goes right after the last idea shown (on the first spread when there are none)
  const shownTo = start + left.length + right.length;
  const endsHere = (left.length || right.length || part === 0) && (isLast || shownTo >= items.length) && (part === 0 || start < items.length);
  const add = !endsHere ? '' : interactive
    ? '<button type="button" class="toc-add" data-action="add-idea">Add an idea</button>'
    : '<span class="toc-add">Add an idea</span>';
  const addLeft = single || left.length < per;
  const empty = part === 0 && !items.length
    ? `<p class="toc-empty">${season ? `Nothing for ${season.toLowerCase() === 'someday' ? 'someday' : season} yet.` : 'Nothing here yet. Add the first thing your group wants to do.'}</p>`
    : '';
  const list = (arr) => `<ul class="toc-list">${arr.map((i) => tocEntryHtml(book, i, interactive, season)).join('')}</ul>`;
  const more = `${part > 0 ? ' toc-more' : ''}`;
  const head = part === 0 ? `<h2 class="toc-heading">Our bucket list</h2>${book.bucketList.length ? seasonTabsHtml(season, interactive) : ''}` : '';
  return {
    left: `<div class="toc${more}">${head}${empty}${list(left)}${addLeft ? add : ''}</div>`,
    right: `<div class="toc toc-right${more}">${list(right)}${addLeft ? '' : add}</div>`,
  };
}

// HTML for both pages of spread `index`.
export function spreadPagesHtml(book, index, { interactive = false, season = null, single = false } = {}) {
  const entry = spreadsOf(book)[index];
  if (!entry) return { left: '', right: '' };
  if (entry.kind === 'toc') return tocHtml(book, interactive, season, single, entry.part || 0);
  const { spread } = entry;
  const isEmpty = ![...spread.leftPage.items, ...spread.rightPage.items].some((item) => !isHidden(item));
  const hint = isEmpty && interactive
    ? `<p class="page-empty"><strong>${esc(spread.title || 'nothing here yet')}</strong>start with a photo,<br>a note or a sticker</p>`
    : '';
  // 12/3: the "← bucket list" link is now a tab on the book's top edge (book.js), so it's not drawn on the page
  return { left: pageItemsHtml(spread.leftPage, interactive, book), right: hint + pageItemsHtml(spread.rightPage, interactive, book) };
}

// Uploaded photos live in IndexedDB; fill them in after the HTML is on the page.
export function hydratePhotos(root) {
  root.querySelectorAll('img[data-photo-key]:not([src]), video[data-photo-key]:not([src])').forEach(async (el) => {
    const url = await photoUrl(el.dataset.photoKey).catch(() => null);
    if (!url) return;
    el.src = url;
    if (el.tagName === 'VIDEO' && el.autoplay) el.play?.().catch(() => {});
  });
}
