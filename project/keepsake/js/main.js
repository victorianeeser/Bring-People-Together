// Entry point: a small hash router between the library and an open book,
// with a subtle open/close transition (transitions.js).
// The full 3D version is in opening.js, turned off for now.

import { mountLibrary, showInLibrary } from './library.js';
import { mountBook } from './book.js';
import { openTransition, closeTransition } from './transitions.js';
import { isAnimating, setAnimating, initDevPanel } from './animation.js';
import { startLive, ensureMe, getBook, getBooks, subscribe, setMyColor, isMine, wasRemoved } from './state.js';
import { ME, ME_NAME, MY_COLOR, LIVE_COLORS, PICK_COLORS, hasName, setMyName, hasChosenColor, setMyLiveColor } from './identity.js';
import { ROOM, liveEnabled, onStatus, onPresence, startPresence, setPresenceBook, onSaveError } from './sync.js';
import { esc, inkFor, brandColor, toast } from './ui.js';
import { getFollow, setFollow, stopFollow, onFollow } from './follow.js';
import { track, EVENTS } from './analytics.js';

// A change the shared database wouldn't take: say so, instead of it quietly vanishing.
onSaveError(() => toast("Couldn't save your last change. Check your connection, then try it again."));

const app = document.getElementById('app');
const backdrop = document.getElementById('backdrop');
let current = null; // { type, id, root, cleanup, api }
let skipHash = null;

const bookIdFromHash = () => {
  const match = location.hash.match(/^#\/book\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
};

function newRoot(hidden = false) {
  const root = document.createElement('div');
  root.className = 'view';
  if (hidden) root.style.visibility = 'hidden';
  app.append(root);
  return root;
}

function setHash(hash) {
  if (location.hash === hash || (hash === '#/' && !location.hash)) return;
  skipHash = hash;
  location.hash = hash;
}

function teardown() {
  current?.cleanup?.();
  current?.root.remove();
  current = null;
}

// Plain mount: first load, and browser back/forward.
function mountFromHash() {
  teardown();
  const id = bookIdFromHash();
  const root = newRoot();
  if (id) {
    const api = mountBook(root, id);
    current = { type: 'book', id, root, api, cleanup: api.cleanup };
    backdrop.style.opacity = '1';
    api.focus();
  } else {
    current = { type: 'library', root, cleanup: mountLibrary(root) };
    backdrop.style.opacity = '0';
  }
}

async function openBook({ id, el }) {
  if (isAnimating() || current?.type !== 'library') return;
  setAnimating(true);
  try {
    const root = newRoot(true);
    const api = mountBook(root, id);
    await openTransition({ coverEl: el, libraryRoot: current.root, bookRoot: root, backdrop });
    teardown();
    current = { type: 'book', id, root, api, cleanup: api.cleanup };
    setHash(`#/book/${encodeURIComponent(id)}`);
    api.focus();
  } catch (error) {
    recover(`#/book/${encodeURIComponent(id)}`, error);
  } finally {
    setAnimating(false);
  }
}

// If a transition fails, skip it and just show the destination.
function recover(hash, error) {
  console.warn('Transition skipped:', error);
  document.querySelectorAll('.flip-layer, .anim-layer').forEach((el) => el.remove());
  app.querySelectorAll('.view').forEach((el) => { if (el !== current?.root) el.remove(); });
  backdrop.getAnimations().forEach((a) => a.cancel());
  if (location.hash === hash) mountFromHash();
  else { skipHash = null; location.hash = hash; mountFromHash(); skipHash = hash; }
}

async function closeBook({ id }) {
  if (isAnimating() || current?.type !== 'book') return;
  setAnimating(true);
  try {
    showInLibrary(id);
    const root = newRoot(true);
    const cleanup = mountLibrary(root, { focus: false });
    const coverEl = root.querySelector('.slot.is-center .book') || root.querySelector('.grid-book[aria-current="true"] .book');
    await closeTransition({ coverEl, libraryRoot: root, bookRoot: current.root, backdrop });
    teardown();
    current = { type: 'library', root, cleanup };
    setHash('#/');
    (root.querySelector('.slot.is-center') || root.querySelector('.grid-book[aria-current="true"]'))?.focus({ preventScroll: true });
  } catch (error) {
    recover('#/', error);
  } finally {
    setAnimating(false);
  }
}

// A book link opened before the shared books loaded (or before you joined) shows "invite only" or "doesn't exist".
// Once the book is there and you're in it, show it.
subscribe(() => {
  if (current?.type !== 'book' || !(current.api?.locked || current.api?.missing) || isAnimating()) return;
  const book = getBook(current.id);
  if (book && isMine(book)) mountFromHash();
});

window.addEventListener('book:open', (event) => openBook(event.detail));
window.addEventListener('book:close', (event) => closeBook(event.detail));
window.addEventListener('hashchange', () => {
  if (skipHash && location.hash === skipHash) { skipHash = null; return; }
  skipHash = null;
  if (!isAnimating()) mountFromHash();
});

// Show focus rings only for keyboard users: keys turn them on, a click or tap turns them off.
const NAV_KEYS = new Set(['Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' ', 'Escape', 'Home', 'End', 'PageUp', 'PageDown']);
document.addEventListener('keydown', (event) => { if (NAV_KEYS.has(event.key)) document.documentElement.classList.add('kbd'); }, true);
document.addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'), true);

initDevPanel();
mountFromHash();

// ---------- live: your name, the shared room, and who's here ----------

function askName() {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.className = 'join-dialog';
    dialog.innerHTML = `
      <form method="dialog" class="join-form">
        <img class="join-logo" src="./brand/logo.svg" alt="keepsake">
        <p class="join-tag">every page, together</p>
        <p>Everyone with this link shares the same books${liveEnabled ? ` (room <strong>${esc(ROOM)}</strong>)` : ''}. What should your friends call you?</p>
        <label for="join-name" class="visually-hidden">Your name</label>
        <input id="join-name" name="name" maxlength="24" required autocomplete="given-name" placeholder="Your name">
        <!-- 12/7: pick your color (your circle, cursor and outline) -->
        <fieldset class="join-colors">
          <legend>Your color</legend>
          <div class="join-swatches">
            ${Object.entries(PICK_COLORS).map(([name, hex]) => `<label class="join-swatch" title="${name}"><input type="radio" name="color" value="${hex}" ${hex === MY_COLOR ? 'checked' : ''} aria-label="${name}"><span class="join-dot" style="background:${hex};color:${inkFor(hex)}"></span></label>`).join('')}
          </div>
        </fieldset>
        <button type="submit" class="pill-btn">Join</button>
      </form>`;
    document.body.append(dialog);
    dialog.addEventListener('cancel', (event) => event.preventDefault()); // a name is needed to join
    dialog.querySelector('form').addEventListener('submit', (event) => {
      const name = dialog.querySelector('#join-name').value.trim().slice(0, 24);
      if (!name) { event.preventDefault(); return; }
      setMyName(name);
      const color = dialog.querySelector('input[name="color"]:checked')?.value;
      if (color) setMyLiveColor(color);
      track(EVENTS.joinedScrapbook);
      dialog.close();
      dialog.remove();
      resolve(name);
    });
    dialog.showModal();
  });
}

const STATUS_TEXT = {
  off: 'Not live: only you see your changes',
  connecting: 'Connecting…',
  live: 'Live',
  error: "Can't reach the shared books. Changes are only saved on this computer.",
};

// Bottom-left bar: Live status, who's here, and Copy link. Click it to see who's here and where.
function whereText(p) {
  const book = p.book ? getBook(p.book) : null;
  if (!book) return 'In the library';
  // threats.md ("A second book without you"): never show which books other people are in,
  // not even that they're in one you're not in.
  if (!isMine(book)) return 'Online';
  const parts = [`In ${book.title}`];
  if (p.page) parts.push(p.page);
  if (p.editing) parts.push('editing');
  return parts.join(' · ');
}

function mountPresenceBar() {
  const bar = document.createElement('div');
  bar.className = 'presence-bar';
  bar.innerHTML = `
    <button type="button" class="presence-toggle" aria-expanded="false" aria-controls="presence-list"></button>
    <div class="presence-list" id="presence-list" role="region" aria-label="Who's here" hidden></div>
    <div class="follow-pill" role="status" hidden></div>`;
  document.body.append(bar);
  const toggle = bar.querySelector('.presence-toggle');
  const list = bar.querySelector('.presence-list');
  const followPill = bar.querySelector('.follow-pill');
  let status = 'off';
  let people = {};
  let libraryPick = ''; // the book picked in the library
  window.addEventListener('library:selected', (event) => { libraryPick = event.detail.id || ''; render(); });
  window.addEventListener('hashchange', () => render());

  const face = (p) => `<span class="presence-face" style="background:${esc(brandColor(p.color || '#9AA0AE'))};color:${inkFor(p.color || '#9AA0AE')}" aria-hidden="true">${esc(String(p.name || '?').trim().slice(0, 1).toUpperCase())}</span>`;

  function render() {
    const live = status === 'live';
    // 12/3: only people inside one of your books count (and you). People in the library or in books you're
    // not in aren't shown, so everyone listed can be followed.
    const inMyBook = (p) => { const b = p.book ? getBook(p.book) : null; return Boolean(b && isMine(b)); };
    const here = live ? Object.entries(people).map(([id, p]) => ({ id, ...p })).filter((p) => p.id === ME || inMyBook(p))
      .sort((a, b) => (b.id === ME) - (a.id === ME) || String(a.name).localeCompare(String(b.name))) : [];
    toggle.disabled = !live;
    // 12/3 testing: the count is per book. Inside a book it's who's in that book; in the library it's
    // who's in the book you've picked, so it changes as you click from book to book.
    const focusId = bookIdFromHash() || libraryPick;
    const focusBook = focusId ? getBook(focusId) : null;
    const focus = focusBook && isMine(focusBook) ? focusBook : null;
    const inBook = focus ? here.filter((p) => p.book === focus.id) : [];
    const elsewhere = focus ? here.filter((p) => p.book !== focus.id) : here;
    const count = live && focus ? ` · ${inBook.length}` : '';
    toggle.innerHTML = `
      <span class="presence-dot is-${status}" aria-hidden="true"></span>
      <span class="presence-text">${esc(STATUS_TEXT[status] || '')}${count}</span>
      ${live ? '<svg class="presence-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>' : ''}`;
    toggle.setAttribute('aria-label', live ? `Live${focus ? `, ${inBook.length} in ${focus.title}` : ''}. Show who's here` : STATUS_TEXT[status] || '');
    const row = (p) => {
      const who = `${face(p)}
        <span class="presence-who">
          <strong>${esc(p.name || 'Someone')}${p.id === ME ? ' <em>(you)</em>' : ''}</strong>
          <span>${esc(whereText(p))}</span>
        </span>`;
      if (p.id === ME) return `<li>${who}</li>`;
      const on = getFollow()?.id === p.id;
      return `<li><button type="button" class="presence-person${on ? ' is-following' : ''}" data-follow="${esc(p.id)}" aria-pressed="${on}"
        aria-label="${esc(`${on ? 'Stop following' : 'Follow'} ${p.name || 'them'}. ${whereText(p)}`)}">${who}<span class="follow-chip">${on ? 'following' : 'follow'}</span></button></li>`;
    };
    const group = (title, ps) => `<h2>${title} <span>${ps.length}</span></h2><ul>${ps.map(row).join('')}</ul>`;
    // 12/8: you sit at the top on your own, then only other people, grouped by book. Empty groups
    // are left out, with one short line instead.
    const me = here.find((p) => p.id === ME);
    const others = (ps) => ps.filter((p) => p.id !== ME);
    const othersIn = others(inBook);
    const othersElsewhere = others(elsewhere);
    const anyone = here.length > 1;
    const empty = focus ? `Nobody else is in ${esc(focus.title)} right now.` : 'Nobody else is in your books right now.';
    list.innerHTML = `
      ${me ? `<ul class="presence-me">${row(me)}</ul>` : ''}
      ${focus && othersIn.length ? group(`In ${esc(focus.title)}`, othersIn) : ''}
      ${othersElsewhere.length ? group(focus ? 'In your other books' : 'In your books', othersElsewhere) : ''}
      ${focus && !othersIn.length ? `<p class="presence-tip">${empty}</p>` : ''}
      ${!focus && !anyone ? `<p class="presence-tip">${empty}</p>` : ''}
      ${anyone ? `<p class="presence-tip">Click someone to follow them to the pages they're on.</p>` : ''}`;
    const f = getFollow();
    bar.classList.toggle('is-following', Boolean(f));
    followPill.hidden = !f;
    if (f) followPill.innerHTML = `Following <strong>${esc(String(f.name).toLowerCase())}</strong><button type="button" data-stop-follow aria-label="Stop following">stop</button>`;
    if (!live) setOpen(false);
  }

  function setOpen(open) {
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    bar.classList.toggle('is-open', open);
  }

  bar.addEventListener('click', (event) => {
    if (event.target.closest('.presence-toggle')) setOpen(list.hidden);
    if (event.target.closest('[data-stop-follow]')) { stopFollow(); return; }
    const person = event.target.closest('[data-follow]');
    if (person) {
      const id = person.dataset.follow;
      if (getFollow()?.id === id) { stopFollow(); return; }
      setFollow({ id, name: people[id]?.name });
      setOpen(false);
      goToFollowed();
    }
  });

  // Go to the book the person you're following is in. (The book view turns to their pages.)
  function goToFollowed() {
    const f = getFollow();
    if (!f) return;
    const p = people[f.id];
    if (!p) { toast(`${f.name} left`); stopFollow(); return; }
    const book = p.book ? getBook(p.book) : null;
    if (p.book && (!book || !isMine(book))) { toast(`You can't follow ${p.name || f.name} right now`); stopFollow(); return; }
    const want = book ? `#/book/${encodeURIComponent(book.id)}` : '#/';
    const there = book ? current?.type === 'book' && current.id === book.id : current?.type === 'library';
    if (!there && !isAnimating()) location.hash = want;
  }
  onFollow(() => render());
  document.addEventListener('pointerdown', (event) => { if (!bar.contains(event.target)) setOpen(false); });
  bar.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !list.hidden) { event.stopPropagation(); setOpen(false); toggle.focus(); }
  });
  onStatus((next) => { status = next; render(); });
  onPresence((next) => {
    people = next;
    render();
    goToFollowed();
    // Your circle in each book uses your live color, so you look the same everywhere.
    if (next[ME]?.color) setMyColor(next[ME].color);
  });
  subscribe(() => { if (!list.hidden) render(); }); // book titles can change
}

// threats.md "Getting removed from the book": a private, neutral note, shown once, only to the person.
// No announcement to the group. If they had the book open, they go back to the library.
const SEEN_KEY = 'keepsake.removedSeen';
function checkRemoved() {
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(SEEN_KEY)) || []; } catch { /* private mode */ }
  const book = getBooks().find((b) => wasRemoved(b) && !isMine(b) && !seen.includes(b.id));
  if (!book) return;
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, book.id])); } catch { /* private mode */ }
  if (bookIdFromHash() === book.id) location.hash = '#/';
  const dialog = document.getElementById('confirm');
  if (!dialog || dialog.open) { toast(`You're no longer in ${book.title}`); return; }
  dialog.innerHTML = `
    <form method="dialog" class="confirm-box">
      <h2 id="confirm-title">You're no longer in ${esc(book.title)}</h2>
      <p>You can still make your own books, or join another one with its code.</p>
      <div class="confirm-actions"><button class="pill-btn solid" value="ok">OK</button></div>
    </form>`;
  dialog.setAttribute('aria-labelledby', 'confirm-title');
  dialog.showModal();
}
subscribe(checkRemoved);

async function startLiveMode() {
  mountPresenceBar();
  if (!hasName()) await askName();
  ensureMe();
  if (!liveEnabled) return;
  startLive();
  // A color you picked stays yours (no swapping if someone else has it too).
  startPresence({ id: ME, name: ME_NAME, color: MY_COLOR, palette: hasChosenColor() ? null : LIVE_COLORS });
  setPresenceBook(bookIdFromHash());
  window.addEventListener('hashchange', () => setPresenceBook(bookIdFromHash()));
  // setHash() changes the hash without always firing our router, so check after transitions too.
  window.addEventListener('book:open', () => setTimeout(() => setPresenceBook(bookIdFromHash()), 1500));
  window.addEventListener('book:close', () => setTimeout(() => setPresenceBook(bookIdFromHash()), 1500));
}

startLiveMode();
