// Open book view: the current spread, page-edge stacks, page turns, and the spread overview.

import { getBook, commit, subscribe, addSpread, removeSpread, isMine } from './state.js';
import { canChange } from './moderation.js';
import { openJoinBooks } from './join.js';
import { spreadsOf, entryKey, indexOfKey, tocParts, spreadPagesHtml, ppLabel, pageRange, spreadTitle, spreadBg, spreadBgVars, hydratePhotos, textFontSize } from './pages.js';
import { storeMedia, addToRoll, rollOf, tileHtml, MAX_VIDEO_MB } from './media.js';
const PENCIL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.5L15.8 4.7a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19 4 20z"/><path d="M14 6.5l3.5 3.5"/></svg>';
const ROLL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="13" rx="2.5"/><path d="M8.5 6l1.5-2.5h4L15.5 6"/><circle cx="12" cy="12.5" r="3.4"/></svg>';
import { ANIMATION, isAnimating, reducedMotion } from './animation.js';
import { ICONS, esc, announce, isTyping, dialogOpen, toast, inkFor, brandColor, confirmDialog } from './ui.js';
import { createIdeaPopover, openAddIdea } from './toc.js';
import { panelHtml, createEditor } from './editor.js';
import { ME, ME_NAME, MY_COLOR } from './identity.js';
import { getFollow, stopFollow, onFollow } from './follow.js';
import { setPresence, setCursor, onCursors, onPresence, isSynced } from './sync.js';
import { track, EVENTS } from './analytics.js';

const MAX_EDGES = 8;
const CHEVRON_LEFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const CHEVRON_RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';


export function mountBook(root, bookId) {
  const book = getBook(bookId);
  if (book) track(EVENTS.openedBook, { book: bookId === 'book-ixd415' ? 'IxD 415 class book' : 'other book' });
  if (!book) {
    root.innerHTML = `
      <div class="book-view missing">
        <p>This book doesn't exist anymore.</p>
        <a class="pill-btn" href="#/">Back to library</a>
      </div>`;
    return { missing: true, cleanup() {}, spreadRect: () => new DOMRect(), spreadEl: null, index: () => 0, focus() {} };
  }
  // Books are invite only: a link to a book you're not in doesn't open it. You need the book's code.
  if (!isMine(book)) {
    document.title = 'keepsake';
    root.innerHTML = `
      <div class="book-view missing locked">
        <img class="locked-mark" src="./brand/mark.svg" alt="">
        <h1>This book is invite only</h1>
        <p>Ask a friend in the book for its invite code, then join with it.</p>
        <div class="locked-actions">
          <a class="pill-btn" href="#/">Back to library</a>
          <button type="button" class="pill-btn solid" data-action="join-locked">Join with a code</button>
        </div>
      </div>`;
    const onJoin = (event) => {
      if (!event.target.closest('[data-action="join-locked"]')) return;
      openJoinBooks({ onJoined: () => window.dispatchEvent(new HashChangeEvent('hashchange')) });
    };
    root.addEventListener('click', onJoin);
    return { locked: true, cleanup() { root.removeEventListener('click', onJoin); }, spreadRect: () => new DOMRect(), spreadEl: null, index: () => 0, focus() { root.querySelector('[data-action="join-locked"]')?.focus(); } };
  }
  document.title = book.title;
  let index = 0; // a book always opens to its first spread (the bucket list, when it has one)
  let turning = false;
  // Phones (11/27): the book shows the two-page spread. To edit, you pick a page and the book
  // zooms in on it, so editing is one page at a time. The bucket list is always one full-width list.
  // `side` is the page you're editing.
  const phoneMQ = window.matchMedia('(max-width: 700px)');
  const isPhone = () => phoneMQ.matches;
  const isSingle = () => isPhone() && (editMode || spreadsOf(book)[index]?.kind === 'toc');
  let picking = false; // "Tap the page you want to edit"
  let side = 'left';
  let zoom = 1; // pinch-to-zoom while editing on a phone (1 = the whole page)

  root.innerHTML = `
    <div class="book-view">
      <header class="topbar book-top">
        <button type="button" class="icon-btn glass" data-action="back" aria-label="Back to library">${ICONS.back}</button>
        <div class="book-heading">
          <h1>${esc(book.title)}</h1>
          <p id="page-label" aria-live="polite"></p>
          <p class="page-sub" id="page-sub"></p>
        </div>
        <div class="book-top-right">
          <div class="book-here" aria-label="Who's in this book now"></div>
          <button type="button" class="icon-btn glass edit-btn" data-action="toggle-edit" aria-pressed="false" aria-label="Edit this spread" title="Edit">${PENCIL_ICON}</button>
          <button type="button" class="icon-btn glass add-idea-btn" data-action="add-idea" aria-label="Add an idea" title="Add an idea" hidden>${ICONS.plus}</button>
          <button type="button" class="icon-btn glass" data-action="camera-roll" aria-label="Camera roll: every photo and video in this book" title="Camera roll" aria-haspopup="dialog">${ROLL_ICON}</button>
          <button type="button" class="icon-btn glass" data-action="overview" aria-label="See all spreads" aria-haspopup="dialog">${ICONS.grid}</button>
        </div>
      </header>
      <main class="book-stage">
        <div class="spread-area">
          <!-- 12/3: a tab on the book's top edge back to the bucket list (was a pill on the page, over people's things) -->
          <button type="button" class="bl-tab" data-action="back-to-contents" aria-label="Back to the bucket list" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>bucket list</span></button>
          <button type="button" class="edges left" data-action="prev" aria-label="Previous spread"></button>
          <button type="button" class="edges right" data-action="next" aria-label="Next spread"></button>
          <div class="spread" id="spread" tabindex="-1">
            <div class="page left"><div class="page-inner" id="page-left"></div></div>
            <div class="page right"><div class="page-inner" id="page-right"></div></div>
          </div>
          <div class="pick-layer">
            <button type="button" data-action="pick-page" data-side="left"><span>Edit this page</span></button>
            <button type="button" data-action="pick-page" data-side="right"><span>Edit this page</span></button>
          </div>
          <div class="live-layer" aria-hidden="true"></div>
          <div class="by-layer"><span class="by-tag" aria-hidden="true" hidden></span><button type="button" class="sel-x" hidden aria-label="Remove">×</button><button type="button" class="sel-lock" hidden aria-label="Lock in place">${ICONS.unlock}</button></div>
          <!-- 11/30 crit: a folded corner on each outer page corner, a cue to turn the page like a real book -->
          <button type="button" class="page-curl left" data-action="curl-prev" aria-label="Turn back a page"><span class="curl-fold" aria-hidden="true"></span></button>
          <button type="button" class="page-curl right" data-action="curl-next" aria-label="Turn the page"><span class="curl-fold" aria-hidden="true"></span></button>
          <!-- 11/30 crit: the arrows sit on either side of the book, not under it -->
          <div class="turn-controls">
            <button type="button" class="icon-btn small turn-btn" data-action="prev" aria-label="Previous spread">${CHEVRON_LEFT}</button>
            <button type="button" class="icon-btn small turn-btn" id="next-btn" data-action="next" aria-label="Next spread">${CHEVRON_RIGHT}</button>
          </div>
        </div>
      </main>
      <nav class="phone-bar" aria-label="Pages">
        <button type="button" class="phone-btn" data-action="overview" aria-label="See all pages" aria-haspopup="dialog">${ICONS.grid}<span>All pages</span></button>
        <div class="phone-mid">
          <button type="button" class="pill-btn solid phone-edit" data-action="toggle-edit">Edit page</button>
          <span class="phone-dots" aria-hidden="true"></span>
          <span class="phone-page" aria-live="polite"></span>
        </div>
        <button type="button" class="phone-btn" id="phone-next" data-action="phone-next" aria-label="Next page">${CHEVRON_RIGHT}<span>Next</span></button>
      </nav>
      <div class="zoom-pill" hidden><span class="zoom-level">100%</span><button type="button" class="zoom-fit" data-action="zoom-fit">Fit page</button></div>
      <div class="added-chip" hidden role="status"><span class="added-text">Added</span><button type="button" data-action="add-another">+ Add another</button></div>
      ${panelHtml()}
      <dialog class="overview" id="overview" aria-labelledby="overview-title"></dialog>
      <dialog class="overview roll-dialog" id="roll" aria-labelledby="roll-title"></dialog>
    </div>`;

  const spreadEl = root.querySelector('#spread');
  // 11/30 crit: until someone has turned a page once, the corner gently lifts (12/8: the "turn the page" label was removed).
  const TURNED_KEY = 'keepsake.turnedPage';
  const hasTurned = () => { try { return localStorage.getItem(TURNED_KEY) === '1'; } catch { return true; } };
  root.querySelector('.book-view').classList.toggle('curl-hint-on', !hasTurned());
  function markTurned() {
    try { localStorage.setItem(TURNED_KEY, '1'); } catch { /* private mode */ }
    root.querySelector('.book-view')?.classList.remove('curl-hint-on');
  }
  const leftEl = root.querySelector('#page-left');
  const rightEl = root.querySelector('#page-right');
  const overview = root.querySelector('#overview');
  const total = () => spreadsOf(book).length;
  const currentSpread = () => {
    const entry = spreadsOf(book)[index];
    return entry?.kind === 'spread' ? entry.spread : null;
  };
  let editor = null;
  let liveReady = false; // the live cursor code below is set up after the first draw
  let editMode = false; // the Edit / Done pill turns editing on and off
  let tocSeason = null; // season tab on the bucket list page (null = All)
  let tocSort = 'season'; // 12/8: the bucket list's Sort menu (season, date, category, newest, az)

  function edgesHtml(count) {
    return Array.from({ length: count }, (_, i) => `<span class="edge" style="--k:${i + 1}"></span>`).join('');
  }

  function updateChrome() {
    const before = Math.min(MAX_EDGES, index);
    const after = Math.min(MAX_EDGES, total() - 1 - index);
    root.querySelector('.edges.left').innerHTML = edgesHtml(before);
    root.querySelector('.edges.right').innerHTML = edgesHtml(after);
    root.querySelectorAll('[data-action="prev"]').forEach((b) => { b.disabled = index === 0; });
    root.querySelectorAll('[data-action="next"]').forEach((b) => { b.disabled = index >= total() - 1; });
    root.querySelector('.page-curl.left').hidden = index === 0;
    root.querySelector('.page-curl.right').hidden = index >= total() - 1;
    // On the last spread, the arrow under the book becomes "+ Add pages" (11/21: add pages where you run out of them).
    const nextBtn = root.querySelector('#next-btn');
    const atEnd = index >= total() - 1;
    nextBtn.dataset.action = atEnd ? 'add-spread' : 'next';
    nextBtn.disabled = false;
    nextBtn.classList.toggle('is-add', atEnd);
    nextBtn.innerHTML = atEnd ? `${ICONS.plus}<span>Add pages</span>` : CHEVRON_RIGHT;
    nextBtn.setAttribute('aria-label', atEnd ? 'Add two pages at the end' : 'Next spread');
    nextBtn.title = atEnd ? 'Add pages' : '';
    // 12/3: just the numbers under the title ("1 - 2" with a short dash and thin spaces, instead of "pp. 1–2")
    root.querySelector('#page-label').textContent = pageRange(index);
    const pill = root.querySelector('.edit-btn');
    const canEdit = Boolean(currentSpread());
    pill.classList.toggle('is-off', !canEdit);
    // 12/3: on the bucket list page a plus (add an idea) takes the pencil's place, so the buttons don't shift
    const blTab = root.querySelector('.bl-tab');
    if (blTab) blTab.hidden = !book.hasBucketList || !canEdit;
    const addIdeaBtn = root.querySelector('.add-idea-btn');
    if (addIdeaBtn) addIdeaBtn.hidden = canEdit || !book.hasBucketList;
    pill.title = editMode ? 'Done editing' : 'Edit';
    pill.setAttribute('aria-pressed', editMode);
    pill.setAttribute('aria-label', editMode ? 'Done editing' : 'Edit this spread');
    spreadEl.classList.toggle('is-editing', editMode && Boolean(currentSpread()));
    spreadEl.setAttribute('aria-label', `${spreadTitle(book, index)}, ${ppLabel(index)}`);
    updatePhoneChrome();
  }

  // ---------- phones: one page at a time ----------
  const viewEl = root.querySelector('.book-view');
  function applySingle() {
    const on = isSingle();
    const entry = spreadsOf(book)[index];
    if (entry?.kind === 'toc') side = 'left';
    if (picking && (!isPhone() || entry?.kind !== 'spread' || editMode)) picking = false;
    viewEl.classList.toggle('phone', isPhone());
    viewEl.classList.toggle('single', on);
    viewEl.classList.toggle('picking', picking);
    spreadEl.dataset.side = side;
    spreadEl.classList.toggle('is-toc', entry?.kind === 'toc');
    editor?.setSingleSide(on && entry?.kind === 'spread' ? side : null);
  }
  // Page numbers count the scrapbook pages (the bucket list isn't numbered).
  // 12/3: phones number pages the same way as computers (the bucket list is pages 1 - 2)
  const pageCountPhone = () => spreadsOf(book).length * 2;
  const pageNoPhone = () => index * 2 + (side === 'right' ? 2 : 1);
  function updatePhoneChrome() {
    const panelTitle = root.querySelector('#edit-panel .panel-head h2');
    if (!isPhone()) { if (panelTitle) panelTitle.textContent = 'Edit spread'; return; }
    const entry = spreadsOf(book)[index];
    const isToc = entry?.kind === 'toc';
    root.querySelector('#page-sub').textContent = isToc ? '' : String(entry?.spread.title || '').toLowerCase();
    root.querySelector('.phone-page').textContent = isToc ? 'bucket list'
      : picking ? 'tap the page you want to edit'
      : `${pageRange(index)} of ${pageCountPhone()}`;
    if (panelTitle) panelTitle.textContent = isToc ? 'Edit' : `editing page ${pageNoPhone()}`;
    // Dots: the bucket list, then every spread. Long books show the dots around where you are.
    const count = total();
    const here = index;
    const MAX = 9;
    const start = Math.max(0, Math.min(here - Math.floor(MAX / 2), count - MAX));
    const dots = [];
    for (let i = start; i < Math.min(count, start + MAX); i++) dots.push(`<span class="phone-dot${i === here ? ' is-here' : ''}"></span>`);
    root.querySelector('.phone-dots').innerHTML = dots.join('');
    const edit = root.querySelector('.phone-edit');
    edit.classList.toggle('is-off', isToc);
    edit.textContent = editMode ? 'Done' : picking ? 'Cancel' : 'Edit page';
    edit.classList.toggle('is-cancel', picking);
    const next = root.querySelector('#phone-next');
    const atEnd = index >= total() - 1 && (isToc || !isSingle() || side === 'right');
    next.dataset.action = atEnd ? 'add-spread' : 'phone-next';
    next.innerHTML = atEnd ? `${ICONS.plus}<span>Add pages</span>` : `${CHEVRON_RIGHT}<span>Next</span>`;
    next.setAttribute('aria-label', atEnd ? 'Add two pages at the end' : 'Next pages');
    root.querySelectorAll('[data-action="prev"]').forEach((b) => { b.disabled = index === 0 && (!isSingle() || side === 'left'); });
  }

  // Turn one page: the other side of the same spread if there is one, otherwise the next or previous spread.
  async function pageStep(dir) {
    if (!isSingle()) { turnTo(index + dir); return; }
    const entry = spreadsOf(book)[index];
    if (entry?.kind === 'spread' && ((dir > 0 && side === 'left') || (dir < 0 && side === 'right'))) {
      await slide(dir, () => { side = dir > 0 ? 'right' : 'left'; showSpread(); });
      announce(`Page ${pageNoPhone()} of ${pageCountPhone()}`);
      return;
    }
    turnTo(index + dir, { landOn: dir > 0 ? 'left' : 'right' });
  }
  // The page slides out and the next one slides in (phones don't do the 3D page flip).
  async function slide(dir, swap) {
    if (reducedMotion()) { swap(); return; }
    turning = true;
    try {
      await spreadEl.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${dir * -24}%)`, opacity: 0 }], { duration: 150, easing: 'ease-in' }).finished;
      swap();
      await spreadEl.animate([{ transform: `translateX(${dir * 24}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'ease-out' }).finished;
    } finally { turning = false; }
  }

  let shownEntry = null; // the spread on screen, to find it again after a live update
  function showSpread() {
    shownEntry = spreadsOf(book)[index] || null;
    applySingle();
    const pages = spreadPagesHtml(book, index, { interactive: true, season: tocSeason, single: isSingle(), sort: tocSort });
    spreadEl.dataset.bg = spreadBg(book, index);
    for (const part of spreadBgVars(book, index).split(';')) { const [name, value] = part.split(':'); spreadEl.style.setProperty(name, value); }
    leftEl.innerHTML = pages.left;
    rightEl.innerHTML = pages.right;
    hydratePhotos(spreadEl);
    updateChrome();
    editor?.refresh();
    if (liveReady) { sharePlace(); paintLive(); paintHere(); }
  }

  // 12/8: switching a season tab or the sort redraws the bucket list page. Keep the season row's sideways
  // scroll (phones) and how far down the list you were, so nothing jumps.
  function keepTocPlace(redraw) {
    const rowX = spreadEl.querySelector('.season-tabs')?.scrollLeft || 0;
    const scrollers = [...spreadEl.querySelectorAll('.page-inner, .toc')].map((el) => [el, el.scrollTop]);
    redraw();
    const row = spreadEl.querySelector('.season-tabs');
    if (row) row.scrollLeft = rowX;
    for (const [el, top] of scrollers) if (el.isConnected) el.scrollTop = top;
  }

  function pageFace(html, side) {
    return `<div class="leaf-face ${side} page"><div class="page-inner">${html}</div><span class="shade" aria-hidden="true"></span></div>`;
  }

  async function turnTo(target, { landOn = 'left' } = {}) {
    if (turning || isAnimating() || target === index || target < 0 || target >= total()) return;
    if (isSingle()) {
      popover?.close({ refocus: false });
      editor?.deselect();
      await slide(target > index ? 1 : -1, () => { index = target; side = landOn; showSpread(); });
      announce(`${spreadTitle(book, index)}, ${ppLabel(index)}`);
      return;
    }
    turning = true;
    popover?.close({ refocus: false });
    editor?.deselect();
    const from = spreadPagesHtml(book, index, { season: tocSeason, sort: tocSort });
    const to = spreadPagesHtml(book, target, { season: tocSeason, sort: tocSort });
    const forward = target > index;

    if (reducedMotion()) {
      await spreadEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ANIMATION.reduced / 2 }).finished;
      index = target;
      showSpread();
      await spreadEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ANIMATION.reduced / 2 }).finished;
    } else {
      // The turning leaf sits over one page. Its front is the page you're leaving,
      // its back is the page it lands on. The page underneath already shows the new spread.
      const leaf = document.createElement('div');
      leaf.className = `turn-leaf ${forward ? 'from-right' : 'from-left'}`;
      leaf.innerHTML = forward ? pageFace(from.right, 'front') + pageFace(to.left, 'back') : pageFace(from.left, 'front') + pageFace(to.right, 'back');
      if (forward) rightEl.innerHTML = to.right;
      else leftEl.innerHTML = to.left;
      spreadEl.append(leaf);
      hydratePhotos(spreadEl);

      const sign = forward ? -1 : 1;
      const duration = ANIMATION.pageTurn;
      const easing = ANIMATION.pageTurnEase;
      const turn = leaf.animate([
        { transform: 'rotateY(0deg) skewY(0deg)' },
        { transform: `rotateY(${sign * 90}deg) skewY(${sign * 3}deg)`, offset: 0.5 },
        { transform: `rotateY(${sign * 180}deg) skewY(0deg)` },
      ], { duration, easing, fill: 'forwards' });
      leaf.querySelectorAll('.shade').forEach((shade) => shade.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration, easing, fill: 'forwards' },
      ));
      await turn.finished;
      index = target;
      showSpread();
      leaf.remove();
    }
    announce(`${spreadTitle(book, index)}, ${ppLabel(index)}`);
    turning = false;
    markTurned();
  }

  function jumpTo(target) {
    index = target;
    side = 'left';
    showSpread();
    if (!reducedMotion()) spreadEl.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    announce(`${spreadTitle(book, index)}, ${ppLabel(index)}`);
  }

  // Overview: all spreads as thumbnails. Click to jump, drag (or use the arrows) to reorder.
  function renderOverview() {
    const entries = spreadsOf(book);
    const offset = book.hasBucketList ? 1 : 0;
    overview.innerHTML = `
      <div class="overview-head">
        <h2 id="overview-title">All spreads</h2>
        <button type="button" class="icon-btn glass" data-action="close-overview" aria-label="Close">${ICONS.close}</button>
      </div>
      <p class="overview-note">Click a spread to go there. Drag spreads to change their order, or use the trash to remove them.</p>
      <ol class="overview-grid">
        ${entries.map((entry, i) => {
          const pages = spreadPagesHtml(book, i);
          const movable = entry.kind === 'spread';
          return `
            <li class="thumb" data-index="${i}" ${movable ? 'draggable="true"' : ''}>
              <button type="button" class="thumb-btn" data-action="jump" data-index="${i}" aria-current="${i === index}">
                <span class="thumb-spread" data-bg="${spreadBg(book, i)}" style="${spreadBgVars(book, i)}" aria-hidden="true">
                  <span class="page left"><span class="page-inner">${pages.left}</span></span>
                  <span class="page right"><span class="page-inner">${pages.right}</span></span>
                </span>
                <span class="thumb-label"><strong>${pageRange(i)}</strong> ${esc(spreadTitle(book, i))}</span>
              </button>
              ${hereOnThumb(entry)}
              ${movable ? `
                <span class="thumb-move">
                  <button type="button" class="mini-btn" data-action="move" data-index="${i}" data-dir="-1" aria-label="Move ${esc(spreadTitle(book, i))} earlier" ${i - 1 < offset ? 'disabled' : ''}>${CHEVRON_LEFT}</button>
                  <button type="button" class="mini-btn" data-action="move" data-index="${i}" data-dir="1" aria-label="Move ${esc(spreadTitle(book, i))} later" ${i + 1 >= entries.length ? 'disabled' : ''}>${CHEVRON_RIGHT}</button>
                  ${canRemovePages(entry.spread) ? `<button type="button" class="mini-btn mini-remove" data-action="remove-thumb" data-index="${i}" aria-label="Remove ${esc(ppLabel(i))}" title="Remove these pages">${ICONS.trash}</button>` : ''}
                </span>` : ''}
            </li>`;
        }).join('')}
        <li class="thumb add-thumb">
          <button type="button" class="thumb-btn add-tile" data-action="add-end">
            <span class="add-tile-box" aria-hidden="true">${ICONS.plus}</span>
            <span class="thumb-label"><strong>Add pages</strong> at the end</span>
          </button>
        </li>
      </ol>`;
    hydratePhotos(overview);
  }

  // Camera roll (11/18 crit): every photo and video in this book in one place. Upload straight to it,
  // or click one to put it on the page you're on.
  const rollEl = root.querySelector('#roll');
  function renderRoll() {
    const all = rollOf(book);
    const onPage = Boolean(currentSpread());
    rollEl.innerHTML = `
      <div class="overview-head">
        <h2 id="roll-title">Camera roll</h2>
        <button type="button" class="icon-btn glass" data-roll="close" aria-label="Close">${ICONS.close}</button>
      </div>
      <p class="overview-note">${all.length ? `${all.length} photo${all.length === 1 ? '' : 's'} and videos from everyone in this book. ` : ''}${onPage ? 'Click one to add it to this page.' : 'Go to a page (not the bucket list) to add one to it.'}</p>
      <div class="roll-actions">
        <button type="button" class="pill-btn solid" data-roll="upload">Add photos or videos</button>
        <span class="muted">Videos up to ${MAX_VIDEO_MB} MB</span>
        <input type="file" accept="image/*,video/*" multiple hidden data-roll-input>
      </div>
      ${all.length ? `<div class="roll-grid">${all.map((e) => tileHtml(e, `data-roll="pick" aria-label="${e.video ? 'Video' : 'Photo'}${onPage ? ', add to this page' : ''}"`)).join('')}</div>`
        : '<p class="roll-empty">Nothing here yet. Photos and videos anyone adds to this book show up here.</p>'}`;
    hydratePhotos(rollEl);
    rollEl.querySelector('[data-roll-input]').addEventListener('change', async (event) => {
      const files = event.target.files;
      if (!files.length) return;
      toast('Adding to the camera roll…');
      const stored = await storeMedia(files);
      if (!stored.length) return;
      addToRoll(book, stored);
      commit();
      renderRoll();
      toast(`Added ${stored.length} to the camera roll`);
    });
  }
  function openRoll() {
    renderRoll();
    rollEl.showModal();
  }
  rollEl.addEventListener('click', (event) => {
    if (event.target === rollEl) { rollEl.close(); return; }
    const btn = event.target.closest('[data-roll]');
    if (!btn) return;
    if (btn.dataset.roll === 'close') rollEl.close();
    if (btn.dataset.roll === 'upload') rollEl.querySelector('[data-roll-input]').click();
    if (btn.dataset.roll === 'pick') {
      if (!currentSpread()) { toast('Go to a page first, then add it from here'); return; }
      if (!isSynced()) { toast('Still connecting… try again in a second'); return; }
      if (!editMode) setEditMode(true);
      if (editor.addFromRoll(btn.dataset.rollKey)) rollEl.close();
    }
  });


  // Who's on which page (multiplayer state 5): faces over each spread in "See all spreads".
  function hereOnThumb(entry) {
    const key = entryKey(entry);
    const on = Object.entries(people).filter(([, p]) => p.book === bookId && p.spread === key);
    if (!on.length) return '';
    const others = on.filter(([id]) => id !== ME);
    const label = !others.length ? "you're here" : on.length === 1 ? `${String(on[0][1].name || 'someone').toLowerCase()} is here` : `${on.length} people`;
    return `<span class="thumb-here" aria-label="${esc(on.map(([, p]) => p.name).join(', '))} on these pages">
      <span class="here-pill${others.length ? ' is-live' : ''}">${label}</span>
      ${on.map(([, p]) => { const c = brandColor(p.color || '#9B9090'); return `<span class="presence-face" style="background:${esc(c)};color:${inkFor(c)}">${esc(String(p.name || '?').trim().charAt(0).toUpperCase())}</span>`; }).join('')}
    </span>`;
  }

  function moveSpread(fromEntry, toEntry) {
    const offset = book.hasBucketList ? 1 : 0;
    const from = fromEntry - offset;
    const to = toEntry - offset;
    if (from < 0 || to < 0 || from >= book.spreads.length || to >= book.spreads.length || from === to) return false;
    const viewing = spreadsOf(book)[index];
    const [moved] = book.spreads.splice(from, 1);
    book.spreads.splice(to, 0, moved);
    commit();
    if (viewing.kind === 'spread') index = spreadsOf(book).findIndex((e) => e.kind === 'spread' && e.spread === viewing.spread);
    showSpread();
    renderOverview();
    announce(`Moved ${moved.title || 'spread'} to ${ppLabel(toEntry)}`);
    return true;
  }

  function openOverview() {
    renderOverview();
    overview.showModal();
    overview.querySelector('.thumb-btn[aria-current="true"]')?.focus();
  }

  let dragFrom = null;
  overview.addEventListener('dragstart', (event) => {
    const li = event.target.closest('.thumb[draggable="true"]');
    if (!li) return;
    dragFrom = Number(li.dataset.index);
    li.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(dragFrom));
  });
  overview.addEventListener('dragover', (event) => {
    const li = event.target.closest('.thumb[draggable="true"]');
    if (dragFrom === null || !li) return;
    event.preventDefault();
    overview.querySelectorAll('.drop-target').forEach((el) => el.classList.remove('drop-target'));
    if (Number(li.dataset.index) !== dragFrom) li.classList.add('drop-target');
  });
  overview.addEventListener('drop', (event) => {
    const li = event.target.closest('.thumb[draggable="true"]');
    if (dragFrom === null || !li) return;
    event.preventDefault();
    moveSpread(dragFrom, Number(li.dataset.index));
    dragFrom = null;
  });
  overview.addEventListener('dragend', () => {
    dragFrom = null;
    overview.querySelectorAll('.dragging, .drop-target').forEach((el) => el.classList.remove('dragging', 'drop-target'));
  });

  // Table of contents: idea popover, page links, and the "Add an idea" form.
  const findAnchor = (itemId) => spreadEl.querySelector(`.toc-open[data-id="${CSS.escape(itemId)}"]`);
  const popover = createIdeaPopover(root.querySelector('.book-view'), { book, turnTo, rerender: showSpread, findAnchor });

  function setEditMode(on) {
    // Edits made before the shared books load would be replaced when they arrive, so wait.
    if (on && !isSynced()) { toast('Still connecting… try Edit again in a second'); return; }
    const zoomFrom = isPhone() && currentSpread() ? zoomStart(on) : null;
    editMode = on;
    picking = false;
    if (liveReady) sharePlace();
    if (!on) { editor.deselect(); setSheet(false); resetZoom(); hideAdded(); }
    if (isPhone()) showSpread(); // one page while editing, the spread when you're done
    else updateChrome();
    editor.refresh();
    if (zoomFrom) zoomPlay(on, zoomFrom);
    announce(on ? 'Editing. The edit panel is open on the right.' : 'Done editing');
    if (!on) root.querySelector('.edit-btn')?.focus({ preventScroll: true });
  }

  // Pages can be removed only when everything on them is yours (or it's your book), so nobody can
  // erase what someone else made (threats.md).
  const canRemovePages = (spread) => [...spread.leftPage.items, ...spread.rightPage.items].every((item) => canChange(book, item));

  // Remove the spread at position `at` (from the overview, or the one you're on). Asks first.
  async function removePagesAt(at) {
    const entry = spreadsOf(book)[at];
    if (entry?.kind !== 'spread') return false;
    const { spread } = entry;
    if (!canRemovePages(spread)) {
      toast('These pages have things other people added, so only the book\'s creator can remove them.');
      return false;
    }
    const items = [...spread.leftPage.items, ...spread.rightPage.items];
    const label = ppLabel(at);
    const ok = await confirmDialog({
      title: `Remove ${label}?`,
      body: items.length ? `This removes these two pages and the ${items.length} ${items.length === 1 ? 'thing' : 'things'} on them, for everyone in the book. It can't be undone.` : 'This removes these two blank pages for everyone in the book.',
      confirmLabel: 'Remove pages',
      danger: true,
    });
    if (!ok) return false;
    editor?.deselect();
    // Where to be afterwards (worked out first: saving can redraw the book).
    const viewing = spreadsOf(book)[index];
    const removingHere = at === index;
    removeSpread(bookId, spread.id);
    const entries = spreadsOf(book);
    index = removingHere ? at - 1 : entries.indexOf(entries.find((e) => e === viewing || (e.kind === 'spread' && e.spread === viewing?.spread)));
    index = Math.max(0, Math.min(index, entries.length - 1));
    if (!currentSpread() && editMode) setEditMode(false);
    showSpread();
    toast(`Removed ${label}`);
    return true;
  }

  const actions = {
    back: () => window.dispatchEvent(new CustomEvent('book:close', { detail: { id: bookId } })),
    'toggle-edit': () => {
      // Phones: Edit page asks which page first (then zooms in on it). Tap it again to cancel.
      if (isPhone() && !editMode && currentSpread()) { setPicking(!picking); return; }
      setEditMode(!editMode);
    },
    'pick-page': (btn) => {
      side = btn.dataset.side === 'right' ? 'right' : 'left';
      setEditMode(true);
      if (!editMode) setPicking(false); // still connecting
    },
    'toc-item': (btn) => popover.open(btn.dataset.id, btn),
    'toc-link': (btn) => turnTo(Number(btn.dataset.index)),
    'toc-season': (btn) => {
      tocSeason = btn.dataset.season || null;
      keepTocPlace(showSpread);
      spreadEl.querySelector(`.season-tab[data-season="${btn.dataset.season}"]`)?.focus({ preventScroll: true });
      announce(tocSeason ? `Showing ${tocSeason} ideas` : 'Showing all ideas');
    },
    'back-to-contents': () => turnTo(0),
    'add-idea': () => openAddIdea(book, { rerender: showSpread, findAnchor }),
    'camera-roll': () => openRoll(),
    prev: () => { stopFollow(); pageStep(-1); },
    next: () => { stopFollow(); pageStep(1); },
    'phone-next': () => { stopFollow(); pageStep(1); },
    'curl-prev': () => { stopFollow(); pageStep(-1); },
    'curl-next': () => { stopFollow(); pageStep(1); },
    'zoom-fit': () => resetZoom(),
    'add-another': () => { hideAdded(); setSheet(true); },
    overview: openOverview,
    'close-overview': () => overview.close(),
    jump: (btn) => {
      overview.close();
      const target = Number(btn.dataset.index);
      if (target !== index) jumpTo(target);
      spreadEl.focus();
    },
    // Two blank pages right after the ones you're on, then straight into editing them.
    'add-spread': async () => {
      const entry = spreadsOf(book)[index];
      const at = entry?.kind === 'spread' ? book.spreads.indexOf(entry.spread) + 1 : 0;
      const spread = addSpread(bookId, at);
      updateChrome();
      const target = spreadsOf(book).findIndex((e) => e.kind === 'spread' && e.spread === spread);
      await turnTo(target);
      if (!editMode) setEditMode(true);
      toast(`Added ${ppLabel(target)}`);
    },
    // Remove the two pages you're on. Only when everything on them is yours (or it's your book),
    // so nobody can erase what someone else made (threats.md).
    'remove-spread': () => removePagesAt(index),
    'remove-thumb': async (btn) => {
      if (await removePagesAt(Number(btn.dataset.index))) renderOverview();
    },
    // The "+ Add pages" tile at the end of the overview.
    'add-end': async () => {
      overview.close();
      const spread = addSpread(bookId, book.spreads.length);
      updateChrome();
      const target = spreadsOf(book).findIndex((e) => e.kind === 'spread' && e.spread === spread);
      if (target !== index) jumpTo(target);
      if (!editMode) setEditMode(true);
      toast(`Added ${ppLabel(target)}`);
    },
    'go-to-person': (btn) => {
      const key = btn.dataset.spread;
      const target = indexOfKey(book, key);
      if (target >= 0 && target !== index) turnTo(target);
    },
    move: (btn) => {
      const from = Number(btn.dataset.index);
      const to = from + Number(btn.dataset.dir);
      if (moveSpread(from, to)) overview.querySelector(`[data-action="move"][data-index="${to}"][data-dir="${btn.dataset.dir}"]`)?.focus();
    },
  };

  function onClick(event) {
    if (isAnimating()) return;
    const btn = event.target.closest('[data-action]');
    if (btn && !btn.disabled && actions[btn.dataset.action]) actions[btn.dataset.action](btn);
  }

  function onKeydown(event) {
    if (isAnimating() || dialogOpen()) return;
    if (editor.isEditingText()) return; // typing in a note
    if (popover.isOpen()) {
      if (event.key === 'Escape') { event.preventDefault(); popover.close(); }
      return;
    }
    if (editor.handleKey(event)) return;
    if (isTyping(event.target)) return;
    if (picking && event.key === 'Escape') { event.preventDefault(); setPicking(false); return; }
    if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); stopFollow(); pageStep(1); }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); stopFollow(); pageStep(-1); }
    if (event.key === 'Escape') { event.preventDefault(); actions.back(); }
  }

  editor = createEditor({
    root, book, spreadEl, currentSpread, rerender: showSpread, isEnabled: () => editMode, onDone: () => setEditMode(false),
    onSelect: (id) => { if (liveReady) { mySel = id; sendCursor(); } },
    onCameraRoll: () => openRoll(),
    onAdded: (kind) => phoneAdded(kind),
    // While you drag, resize or rotate something, its position goes out with your cursor.
    onLive: (found) => {
      if (!liveReady) return;
      const it = found?.item;
      myDrag = it ? { id: it.id, side: found.side, x: round(it.x), y: round(it.y), width: round(it.width), rotation: it.rotation || 0, size: it.size ?? null } : null;
      sendCursor();
    },
  });
  root.addEventListener('click', onClick);
  // 12/8: the bucket list's Sort menu is a <select>, so it changes instead of clicking
  root.addEventListener('change', (event) => {
    const select = event.target.closest('select[data-action="toc-sort"]');
    if (!select || isAnimating()) return;
    tocSort = select.value;
    keepTocPlace(showSpread);
    spreadEl.querySelector('select[data-action="toc-sort"]')?.focus({ preventScroll: true });
    announce(`Sorted by ${select.selectedOptions[0]?.textContent || 'season'}`);
  });
  // Double-click any photo or video to edit it, even when Edit is off (it turns Edit on first).
  spreadEl.addEventListener('dblclick', (event) => {
    if (editMode) return; // in Edit mode the editor handles it
    const el = event.target.closest('.page-inner .pi-photo');
    if (!el || !currentSpread()) return;
    // 11/30 crit: only the person who added a photo can edit it, so don't open Edit for anyone else's.
    const sp = currentSpread();
    const item = [...sp.leftPage.items, ...sp.rightPage.items].find((i) => i.id === el.dataset.id);
    if (item && !item.slot && !canChange(book, item)) return;
    if (isPhone()) side = el.closest('.page.right') ? 'right' : 'left';
    setEditMode(true);
    if (editMode) editor.editPhoto(el.dataset.id);
  });
  document.addEventListener('keydown', onKeydown);
  showSpread();

  // ---------- phones: swipe to turn the page ----------
  const areaEl = root.querySelector('.spread-area');
  let swipe = null;
  areaEl.addEventListener('touchstart', (event) => {
    swipe = isPhone() && !editMode && event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  areaEl.addEventListener('touchend', (event) => {
    if (!swipe) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - swipe.x;
    const dy = t.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { stopFollow(); pageStep(dx < 0 ? 1 : -1); }
  }, { passive: true });

  // ---------- phones: pick a page, and the book zooms in on it ----------
  function setPicking(on) {
    picking = on && isPhone() && Boolean(currentSpread());
    viewEl.classList.toggle('picking', picking);
    updatePhoneChrome();
    if (picking) announce('Tap the page you want to edit');
  }
  // Where the page is before the change: on the spread (zooming in) or the whole page (zooming out).
  function zoomStart(on) {
    if (reducedMotion()) return null;
    const el = on ? spreadEl.querySelector(`.page.${side}`) : spreadEl;
    const r = el?.getBoundingClientRect();
    return r && r.width ? r : null;
  }
  // Animate from that spot to where the page is now, so it looks like the book zooms in or out.
  function zoomPlay(on, from) {
    const el = on ? spreadEl : spreadEl.querySelector(`.page.${side}`);
    const to = el?.getBoundingClientRect();
    const box = spreadEl.getBoundingClientRect();
    if (!to || !to.width) return;
    const s = from.width / to.width;
    const tx = from.left - (box.left + (to.left - box.left) * s);
    const ty = from.top - (box.top + (to.top - box.top) * s);
    spreadEl.animate([
      { transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` },
      { transformOrigin: '0 0', transform: 'none' },
    ], { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }

  // ---------- phones: the edit tools open a short sheet that never shrinks the page ----------
  const panelEl = root.querySelector('#edit-panel');
  const tabsEl = panelEl.querySelector('.panel-tabs');
  tabsEl?.insertAdjacentHTML('afterend', `
    <div class="sheet-tools">
      <label class="keep-open"><input type="checkbox" id="keep-open"> Keep open</label>
      <button type="button" class="icon-btn glass small sheet-close" aria-label="Close">${ICONS.close}</button>
    </div>`);
  let openTab = null;
  function setSheet(open) {
    panelEl.classList.toggle('sheet-open', open);
    viewEl.classList.toggle('sheet-open', open);
    if (!open) openTab = null;
  }
  tabsEl?.addEventListener('click', (event) => {
    const tab = event.target.closest('.panel-tab');
    if (!tab || !isSingle()) return;
    const same = openTab === tab.dataset.tab && panelEl.classList.contains('sheet-open');
    setSheet(!same);
    openTab = same ? null : tab.dataset.tab;
    hideAdded();
  });
  panelEl.querySelector('.sheet-close')?.addEventListener('click', () => setSheet(false));
  const addedEl = root.querySelector('.added-chip');
  let addedTimer = null;
  function hideAdded() { addedEl.hidden = true; clearTimeout(addedTimer); }
  // Tap a sticker (or a photo, or Text) and the sheet gets out of the way so you see the full page.
  function phoneAdded(kind) {
    if (!isSingle() || panelEl.querySelector('#keep-open')?.checked) return;
    const tab = openTab;
    setSheet(false);
    openTab = tab;
    if (kind === 'text') return; // you're typing the note now
    addedEl.querySelector('.added-text').textContent = kind === 'photo' ? 'Photo added' : 'Sticker added';
    addedEl.hidden = false;
    clearTimeout(addedTimer);
    addedTimer = setTimeout(hideAdded, 5000);
  }

  // ---------- phones: pinch to zoom while editing ----------
  const zoomPill = root.querySelector('.zoom-pill');
  let panX = 0, panY = 0, pinch = null;
  function applyZoom() {
    areaEl.style.transformOrigin = '0 0';
    areaEl.style.transform = zoom > 1.01 ? `translate(${panX}px, ${panY}px) scale(${zoom})` : '';
    zoomPill.hidden = zoom <= 1.01;
    zoomPill.querySelector('.zoom-level').textContent = `${Math.round(zoom * 100)}%`;
    requestAnimationFrame(() => { paintLive(); showBy(); });
  }
  function resetZoom() { zoom = 1; panX = 0; panY = 0; pinch = null; applyZoom(); }
  const fingers = (event) => {
    const [a, b] = event.touches;
    return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
  };
  areaEl.addEventListener('touchstart', (event) => {
    if (!isSingle() || !editMode || event.touches.length !== 2) return;
    event.preventDefault();
    const f = fingers(event);
    const box = areaEl.parentElement.getBoundingClientRect();
    pinch = { ...f, zoom, panX, panY, ox: box.left + areaEl.offsetLeft, oy: box.top + areaEl.offsetTop };
  }, { passive: false });
  areaEl.addEventListener('touchmove', (event) => {
    if (!pinch || event.touches.length !== 2) return;
    event.preventDefault();
    const f = fingers(event);
    const z = Math.min(3, Math.max(1, pinch.zoom * (f.d / pinch.d)));
    // Keep the spot between your fingers under your fingers, and follow them as they move (two-finger pan).
    const px = (pinch.x - pinch.ox - pinch.panX) / pinch.zoom;
    const py = (pinch.y - pinch.oy - pinch.panY) / pinch.zoom;
    zoom = z;
    panX = f.x - pinch.ox - px * z;
    panY = f.y - pinch.oy - py * z;
    applyZoom();
  }, { passive: false });
  areaEl.addEventListener('touchend', (event) => {
    if (event.touches.length < 2) pinch = null;
    if (zoom < 1.05 && zoom !== 1) resetZoom();
  });

  // Rotating a phone (or resizing a window) switches between one page and the two-page spread.
  const onPhoneChange = () => { picking = false; resetZoom(); setSheet(false); hideAdded(); showSpread(); };
  phoneMQ.addEventListener('change', onPhoneChange);

  // Live: someone else changed the book. Redraw, but never in the middle of a page turn,
  // a drag, or while you're typing; those wait until you're done.
  let pressing = false;
  let pendingRemote = false;
  const onDown = () => { pressing = true; };
  const onUp = () => { pressing = false; };
  root.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  function applyRemoteChange() {
    if (turning || isAnimating() || pressing || editor.isEditingText() || overview.open) { pendingRemote = true; return; }
    pendingRemote = false;
    // Stay on the spread you were looking at, even if someone added or moved spreads.
    const viewing = shownEntry;
    const entries = spreadsOf(book);
    const found = viewing?.kind === 'spread' ? entries.findIndex((e) => e.kind === 'spread' && e.spread === viewing.spread) : -1;
    if (found >= 0) index = found;
    index = Math.min(index, Math.max(0, entries.length - 1));
    const sameSpread = found >= 0;
    const before = new Set([...spreadEl.querySelectorAll('.page-inner .pi[data-id]')].map((el) => el.dataset.id));
    showSpread();
    if (sameSpread) markNew(before);
  }

  // Heads up, not a surprise (multiplayer state 6): things someone else just added fade in with a glow,
  // a little "new" tag, and a note saying who added them.
  function markNew(before) {
    const spread = currentSpread();
    if (!spread) return;
    const items = [...spread.leftPage.items, ...spread.rightPage.items];
    const fresh = items.filter((it) => !before.has(it.id) && it.addedBy && it.addedBy !== ME);
    if (!fresh.length) return;
    for (const it of fresh) {
      const el = spreadEl.querySelector(`.page-inner .pi[data-id="${CSS.escape(it.id)}"]`);
      if (!el) continue;
      el.classList.add('is-new');
      el.insertAdjacentHTML('beforeend', '<span class="new-tag" aria-hidden="true">new</span>');
      setTimeout(() => { el.classList.remove('is-new'); el.querySelector('.new-tag')?.remove(); }, 4600);
    }
    const who = book.members.find((m) => m.id === fresh[0].addedBy)?.name || people[fresh[0].addedBy]?.name || 'Someone';
    const kinds = { photo: ['photo', 'photos'], text: ['note', 'notes'], sticker: ['sticker', 'stickers'] };
    const sameType = fresh.every((it) => it.type === fresh[0].type);
    const [one, many] = sameType ? kinds[fresh[0].type] || ['thing', 'things'] : ['thing', 'things'];
    toast(`${who.toLowerCase()} added ${fresh.length === 1 ? `a ${one}` : `${fresh.length} ${many}`} to this page`);
  }
  const unsubscribe = subscribe((info) => { if (info?.remote) applyRemoteChange(); });

  // ---------- live: other people's cursors and selections on this spread ----------
  const liveLayer = root.querySelector('.live-layer');

  // "Who added this" tag (threats.md: nothing is anonymous). It floats above the whole spread so it's never
  // cut off by the page edge or hidden under other photos, and flips above the item near the bottom.
  const byLayer = root.querySelector('.by-layer');
  const byTag = byLayer.querySelector('.by-tag');
  let byHover = null;
  function placeBy(el) {
    if (!el || !el.isConnected || !el.dataset.by) { byTag.hidden = true; return; }
    const area = byLayer.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    byTag.textContent = el.dataset.by;
    const cs = getComputedStyle(el);
    byTag.style.setProperty('--by', cs.getPropertyValue('--by') || '#9B9090');
    byTag.style.setProperty('--by-ink', cs.getPropertyValue('--by-ink') || '#FFFFFF');
    byTag.hidden = false;
    const w = byTag.offsetWidth, h = byTag.offsetHeight;
    let top = r.bottom - area.top + 6;
    if (top + h > area.height - 4) top = r.top - area.top - h - 6; // near the bottom: show it above instead
    const left = Math.min(Math.max(r.left - area.left, 4), area.width - w - 4);
    // The layer is inside the zoomed area, so screen distances shrink back by the zoom.
    byTag.style.transform = `translate(${Math.round(left / zoom)}px, ${Math.round(Math.max(4, top) / zoom)}px)`;
  }
  // The × to remove what's selected. It sits on the item's top-left corner, above everything, and is kept
  // inside the book so it's never cut off by the page edge or hidden under tape.
  const selX = byLayer.querySelector('.sel-x');
  const selLock = byLayer.querySelector('.sel-lock');
  selLock.addEventListener('pointerdown', (event) => event.stopPropagation());
  selLock.addEventListener('click', (event) => { event.stopPropagation(); editor.toggleLock(); requestAnimationFrame(placeX); });
  function placeX() {
    const sel = editMode ? editor.selection() : null;
    const el = sel && spreadEl.querySelector(`.page-inner .pi[data-id="${CSS.escape(sel.id)}"]`);
    if (!el) { selX.hidden = true; selLock.hidden = true; return; }
    const area = byLayer.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    selX.hidden = false;
    selX.classList.toggle('is-locked', !sel.canRemove);
    selX.title = sel.canRemove ? 'Remove' : "Only the person who added it can remove it";
    const size = selX.offsetWidth || 22;
    const left = Math.min(Math.max(r.left - area.left - size / 2, 2), area.width - size - 2);
    const top = Math.min(Math.max(r.top - area.top - size / 2, 2), area.height - size - 2);
    selX.style.transform = `translate(${Math.round(left / zoom)}px, ${Math.round(top / zoom)}px)`;
    // The lock sits right next to the × (11/21). A locked item hides the × until it's unlocked.
    selLock.hidden = !sel.canLock;
    selX.hidden = sel.locked;
    selLock.classList.toggle('is-on', sel.locked);
    selLock.innerHTML = sel.locked ? ICONS.lock : ICONS.unlock;
    selLock.setAttribute('aria-label', sel.locked ? 'Unlock' : 'Lock in place');
    selLock.title = sel.locked ? 'Locked. Click to unlock' : 'Lock in place';
    const lockLeft = sel.locked ? left : Math.min(left + size + 4, area.width - size - 2);
    selLock.style.transform = `translate(${Math.round(lockLeft / zoom)}px, ${Math.round(top / zoom)}px)`;
  }
  selX.addEventListener('pointerdown', (event) => event.stopPropagation());
  selX.addEventListener('click', (event) => { event.stopPropagation(); editor.removeSelected(); requestAnimationFrame(placeX); });
  // Show the tag for what you're hovering, or else for what's selected.
  const showBy = () => { placeBy(byHover || spreadEl.querySelector('.page-inner .pi.selected[data-by]')); placeX(); };
  spreadEl.addEventListener('pointerover', (event) => { byHover = event.target.closest('.page-inner .pi[data-by]'); showBy(); });
  spreadEl.addEventListener('pointerleave', () => { byHover = null; showBy(); });
  spreadEl.addEventListener('pointermove', () => { if (byHover || !byTag.hidden) showBy(); });
  spreadEl.addEventListener('focusin', (event) => { const el = event.target.closest('.page-inner .pi[data-by]'); if (el) placeBy(el); });
  new MutationObserver(() => requestAnimationFrame(showBy)).observe(spreadEl, { subtree: true, attributes: true, attributeFilter: ['class', 'style'], childList: true }); // style: follow items while they're dragged
  const hereEl = root.querySelector('.book-here');
  const stage = root.querySelector('.book-stage');
  const spreadKey = () => entryKey(spreadsOf(book)[index]) || 'contents';
  let myPoint = null; // where your pointer is, as fractions of the spread
  let mySel = null;
  let myDrag = null; // what you're dragging right now
  const round = (n) => Math.round(n * 100) / 100;
  let others = {};
  let people = {};

  function sharePlace() {
    setPresence({ book: bookId, spread: spreadKey(), page: ppLabel(index), editing: editMode && Boolean(currentSpread()) });
    sendCursor();
  }

  function sendCursor() {
    if (!myPoint && !mySel && !myDrag) { setCursor(null); return; }
    setCursor({ book: bookId, spread: spreadKey(), x: myPoint?.x ?? null, y: myPoint?.y ?? null, sel: mySel || null, drag: myDrag, typing: Boolean(mySel && editor.isEditingText()) });
  }

  function onMove(event) {
    if (turning) return;
    const r = spreadEl.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width;
    const y = (event.clientY - r.top) / r.height;
    // Share only while near the book, rounded so tiny jitters don't send anything.
    myPoint = x > -0.08 && x < 1.08 && y > -0.08 && y < 1.08 ? { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 } : null;
    sendCursor();
  }
  const onLeave = () => { myPoint = null; sendCursor(); };
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerleave', onLeave);
  // Tell others when you start or stop typing in a text box.
  let wasTyping = false;
  const onTypingChange = () => { const now = editor.isEditingText(); if (now !== wasTyping) { wasTyping = now; sendCursor(); } };
  spreadEl.addEventListener('focusin', () => setTimeout(onTypingChange));
  spreadEl.addEventListener('focusout', () => setTimeout(onTypingChange));
  spreadEl.addEventListener('input', onTypingChange);

  // Keepsake cursor: the rounded triangle from the board's Elements row (Polygon 4).
  const CURSOR = '<svg class="live-arrow" viewBox="0 0 27 30"><path d="M11.6832 1.05247C12.3238 -0.350821 14.3174 -0.350827 14.958 1.05247L26.3843 26.0813C27.5096 28.5462 24.7084 30.9474 22.4446 29.4585L20.7385 28.3365C16.2364 25.3757 10.4047 25.3757 5.90263 28.3366L4.19668 29.4585C1.93282 30.9473 -0.868337 28.5462 0.256929 26.0813L11.6832 1.05247Z"/></svg>';

  // Draws each other person's cursor (an arrow with their name) and outlines what they've selected.
  function paintLive() {
    spreadEl.querySelectorAll('.pi.live-sel').forEach((el) => { el.classList.remove('live-sel', 'live-typing'); el.style.removeProperty('--live'); });
    applyDrags();
    const here = Object.entries(others)
      .filter(([id, c]) => id !== ME && c && c.book === bookId && c.spread === spreadKey() && people[id]);
    const area = liveLayer.getBoundingClientRect();
    const r = spreadEl.getBoundingClientRect();
    let html = '';
    for (const [id, c] of here) {
      const { name = 'Someone' } = people[id];
      const color = brandColor(people[id].color || '#9B9090');
      const style = `--live:${esc(color)};--live-ink:${inkFor(color)}`;
      const el = c.sel ? spreadEl.querySelector(`.page-inner .pi[data-id="${CSS.escape(c.sel)}"]`) : null;
      if (el) {
        el.classList.add('live-sel');
        el.classList.toggle('live-typing', Boolean(c.typing));
        el.style.setProperty('--live', color);
        // The name tag sits on the bottom-right corner of what they selected (placed by placeTags).
        html += c.typing
          ? `<span class="live-tag is-sel is-typing" data-for="${esc(c.sel)}" style="${style}">${esc(String(name).toLowerCase())} is typing<img src="./brand/elements/typing-dots.svg" alt=""></span>`
          : `<span class="live-tag is-sel" data-for="${esc(c.sel)}" style="${style}">${esc(name)}</span>`;
      }
      if (c.x != null && c.y != null) {
        const left = (r.left - area.left + c.x * r.width) / zoom;
        const top = (r.top - area.top + c.y * r.height) / zoom;
        // With something selected, their name sits on the selection (like the mockup), so the arrow goes without it.
        html += `<span class="live-cursor${el ? ' no-tag' : ''}" data-id="${esc(id)}" style="${style};transform:translate(${left}px,${top}px)">${CURSOR}<span class="live-tag">${esc(name)}</span></span>`;
      }
    }
    // Reuse cursor elements so they glide instead of jumping.
    const prev = new Map([...liveLayer.querySelectorAll('.live-cursor')].map((el) => [el.dataset.id, el]));
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    for (const fresh of tmp.querySelectorAll('.live-cursor')) {
      const old = prev.get(fresh.dataset.id);
      if (old) {
        old.style.cssText = fresh.style.cssText;
        old.className = fresh.className;
        old.querySelector('.live-tag').textContent = fresh.textContent;
        fresh.replaceWith(old);
        prev.delete(fresh.dataset.id);
      }
    }
    liveLayer.replaceChildren(...tmp.childNodes);
    placeTags();
  }

  // Name tags follow the corner of the selected thing, even while it glides to a new spot.
  let tagLoopUntil = 0;
  function placeTags() {
    const area = liveLayer.getBoundingClientRect();
    liveLayer.querySelectorAll('.live-tag.is-sel').forEach((tag) => {
      const el = spreadEl.querySelector(`.page-inner .pi[data-id="${CSS.escape(tag.dataset.for)}"]`);
      if (!el) { tag.hidden = true; return; }
      const b = el.getBoundingClientRect();
      tag.style.left = `${(b.right - area.left) / zoom}px`;
      tag.style.top = `${(b.bottom - area.top) / zoom}px`;
    });
    if (performance.now() < tagLoopUntil) requestAnimationFrame(placeTags);
  }

  // Someone else is dragging, resizing or rotating: glide their item to where they have it.
  const gliding = new Set();
  function applyDrags() {
    const now = new Set();
    for (const [id, c] of Object.entries(others)) {
      const d = c?.drag;
      if (id === ME || !d || c.book !== bookId || c.spread !== spreadKey()) continue;
      const el = spreadEl.querySelector(`.page-inner .pi[data-id="${CSS.escape(d.id)}"]`);
      if (!el || !el.closest(`.page.${d.side}`)) continue; // moved to the other page: wait for the drop
      el.classList.add('live-moving');
      el.style.left = `${d.x}%`;
      el.style.top = `${d.y}%`;
      el.style.width = `${d.width}%`;
      el.style.setProperty('--w', `${d.width}%`);
      el.style.transform = `rotate(${d.rotation}deg)`;
      if (d.size != null && el.classList.contains('pi-text')) el.style.fontSize = textFontSize({ size: d.size });
      now.add(el);
    }
    // Stop gliding once they let go (the dropped position arrives with the saved book).
    gliding.forEach((el) => { if (!now.has(el)) el.classList.remove('live-moving'); });
    gliding.clear();
    now.forEach((el) => gliding.add(el));
    if (now.size) tagLoopUntil = performance.now() + 250;
  }

  const offCursors = onCursors((next) => { others = next; paintLive(); });
  const offPeople = onPresence((next) => { people = next; paintLive(); paintHere(); followTurn(); });
  // Following someone: turn to the pages they're on whenever they turn.
  function followTurn() {
    const f = getFollow();
    const p = f && people[f.id];
    if (!p || p.book !== bookId || turning || isAnimating()) return;
    const target = indexOfKey(book, p.spread);
    if (target >= 0 && target !== index) turnTo(target);
  }
  const offFollow = onFollow(() => followTurn());

  // Top right (12/3): a face for everyone else in this book right now, with the pages they're on under it,
  // so you can see where they are as they turn pages. Click a face to go to their pages. Nothing shows when
  // you're the only one here (the Live bar in the bottom left counts everyone).
  function paintHere() {
    const inBook = Object.entries(people).filter(([id, p]) => id !== ME && p.book === bookId)
      .sort(([, a], [, b]) => String(a.name).localeCompare(String(b.name)));
    const extra = inBook.length - 5;
    hereEl.innerHTML = inBook.slice(0, 5).map(([id, p]) => {
      const page = String(p.page || '').replace(/^pp?\.\s*/, '').replace(/\s*[–—-]\s*/g, '\u2009-\u2009');
      const where = `${p.page || ''}${p.editing ? ' · editing' : ''}`;
      const same = p.spread === spreadKey();
      const c = brandColor(p.color || '#9B9090');
      return `<button type="button" class="here-face${same ? ' is-same' : ''}" data-action="go-to-person" data-spread="${esc(p.spread || '')}"
        data-tag="${esc(`${p.name || 'Someone'}${page ? ` · ${page}` : ''}`)}" style="--live:${esc(c)};color:${inkFor(c)}"
        aria-label="${esc(`${p.name}${where ? `, ${where}` : ''}. Go to their pages`)}">${esc(String(p.name || '?').trim().charAt(0).toUpperCase())}</button>`;
    }).join('') + (extra > 0 ? `<span class="here-face here-more" title="${extra} more in this book">+${extra}</span>` : '');
  }
  const onResizeLive = () => { paintLive(); showBy(); };
  window.addEventListener('resize', onResizeLive);
  liveReady = true;
  sharePlace();
  const retry = setInterval(() => { if (pendingRemote) applyRemoteChange(); }, 600);

  return {
    cleanup() {
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      unsubscribe();
      clearInterval(retry);
      offCursors();
      offPeople();
      offFollow();
      window.removeEventListener('resize', onResizeLive);
      phoneMQ.removeEventListener('change', onPhoneChange);
      clearTimeout(addedTimer);
      setCursor(null);
      popover.close({ refocus: false });
      editor.destroy();
    },
    spreadRect: () => spreadEl.getBoundingClientRect(),
    spreadEl,
    index: () => index,
    focus: () => spreadEl.focus({ preventScroll: true }),
  };
}
