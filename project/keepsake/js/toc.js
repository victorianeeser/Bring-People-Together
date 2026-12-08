// Table of contents interactions: the idea popover ("I'm in", "We did it!") and the "Add an idea" form.

import { CATEGORIES, COSTS, SEASONS, categoriesOf, categoryBadge, categoryNames, isCostAmount, formatIdeaDate } from './model.js';
import { ME } from './seed.js';
import { toggleImIn, markDone, markNotDone, addBucketItem, updateBucketItem, removeBucketItem, reportIdea, getBook } from './state.js';
import { canReport, canChange } from './moderation.js';
import { confirmDialog } from './ui.js';
import { openReportDialog } from './report.js';
import { spreadIndexOf, spreadPageNumbers } from './pages.js';
import { ICONS, esc, toast, announce, inkFor, brandColor } from './ui.js';

const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const POP_WIDTH = 360;
const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '');
const face = (m) => `<span class="avatar" style="--avatar:${esc(brandColor(m.color))};--avatar-ink:${inkFor(m.color)}" aria-hidden="true">${esc(String(m.name || '?').trim().charAt(0).toUpperCase())}</span>`;

// The popover that opens when you click an idea in the table of contents.
export function createIdeaPopover(container, { book, turnTo, rerender, findAnchor }) {
  const pop = document.createElement('div');
  pop.className = 'idea-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-labelledby', 'pop-title');
  pop.hidden = true;
  container.append(pop);
  let itemId = null;

  const item = () => book.bucketList.find((i) => i.id === itemId);

  function render() {
    const it = item();
    if (!it) return close();
    const members = Object.fromEntries(book.members.map((m) => [m.id, m]));
    const adder = members[it.addedBy];
    const going = it.whosIn.map((id) => members[id]).filter(Boolean);
    const imIn = it.whosIn.includes(ME);
    const done = it.status === 'done';
    const spreadIndex = spreadIndexOf(book, it.spreadId);
    const page = spreadIndex > 0 ? spreadPageNumbers(spreadIndex)[0] : null;
    const fact = (label, value) => `<div><dt>${label}</dt><dd>${value ? esc(value) : '<span class="muted">Not set</span>'}</dd></div>`;
    pop.innerHTML = `
      <div class="pop-head">
        <span class="pop-cat">${categoriesOf(it).map(categoryBadge).join('')}${esc(categoryNames(it).join(', '))}${done ? ' · Done' : ''}</span>
        <button type="button" class="pop-close" data-pop="close" aria-label="Close">${ICONS.close}</button>
      </div>
      <h2 id="pop-title">${esc(it.title)}</h2>
      <p class="pop-sub">Added by ${esc(adder?.name || 'someone')}${it.addedAt ? ` · ${formatDate(it.addedAt)}` : ''}</p>
      <dl class="pop-facts">
        ${fact('Where', it.location)}
        ${it.date ? fact('Date', formatIdeaDate(it.date)) : fact('When', it.when)}
        ${fact('Cost', it.cost)}
        ${fact('Season', it.season || 'Someday')}
      </dl>
      ${it.notes ? `<p class="pop-notes">${esc(it.notes)}</p>` : ''}
      <div class="pop-who">
        <h3>Who's in (${going.length})</h3>
        ${going.length ? `<ul>${going.map((m) => `<li>${face(m)}${esc(m.name)}${m.id === ME ? ' (you)' : ''}</li>`).join('')}</ul>` : '<p class="muted">No one yet. Be the first.</p>'}
      </div>
      <div class="pop-actions">
        <button type="button" class="pill-btn ${imIn ? 'is-on' : ''}" data-pop="im-in" aria-pressed="${imIn}">${imIn ? CHECK : ''}I'm in</button>
        ${done
          ? (page ? `<button type="button" class="pill-btn solid" data-pop="go" data-index="${spreadIndex}">Go to page ${page} →</button>` : '')
          : '<button type="button" class="pill-btn solid" data-pop="did-it">We did it!</button>'}
      </div>
      ${done ? '<button type="button" class="link-btn pop-undo" data-pop="undo">Not done yet? Put it back on the list</button>' : ''}
      ${canChange(book, it) ? '<button type="button" class="pill-btn pop-edit" data-pop="edit">Edit this idea</button>' : ''}
      ${canReport(it) ? '<button type="button" class="link-btn pop-report" data-pop="report">Report this plan</button>' : ''}`;
  }

  function place(anchor) {
    const rect = anchor.getBoundingClientRect();
    const height = pop.offsetHeight;
    let left = rect.right + 16;
    if (left + POP_WIDTH > innerWidth - 16) left = rect.left - POP_WIDTH - 16;
    left = Math.max(16, Math.min(left, innerWidth - POP_WIDTH - 16));
    const top = Math.max(16, Math.min(rect.top - 24, innerHeight - height - 16));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function open(id, anchor) {
    itemId = id;
    pop.hidden = false;
    render();
    place(anchor);
    pop.querySelector('[data-pop="im-in"]').focus();
    document.addEventListener('pointerdown', onOutside, true);
  }

  function close({ refocus = true } = {}) {
    if (pop.hidden) return;
    pop.hidden = true;
    document.removeEventListener('pointerdown', onOutside, true);
    if (refocus) findAnchor(itemId)?.focus({ preventScroll: true });
  }

  function onOutside(event) {
    if (!pop.contains(event.target)) close({ refocus: false });
  }

  pop.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-pop]');
    if (!btn) return;
    const it = item();
    const action = btn.dataset.pop;
    if (action === 'close') close();
    if (action === 'im-in') {
      const nowIn = toggleImIn(book.id, it.id);
      rerender();
      render();
      pop.querySelector('[data-pop="im-in"]').focus();
      announce(nowIn ? `You're in for ${it.title}` : `You're out of ${it.title}`);
    }
    if (action === 'did-it') {
      const spread = markDone(book.id, it.id);
      close({ refocus: false });
      rerender();
      const target = spreadIndexOf(book, spread.id);
      toast(`Made a spread for "${it.title}" on page ${spreadPageNumbers(target)[0]}`, {
        label: 'Undo',
        onClick: () => { markNotDone(book.id, it.id); rerender(); turnTo(0); announce(`${it.title} is back on the list`); },
      });
      turnTo(target);
    }
    if (action === 'undo') {
      const kept = markNotDone(book.id, it.id);
      close({ refocus: false });
      rerender();
      toast(kept ? `"${it.title}" is back on the list. Its pages stay in the book.` : `"${it.title}" is back on the list`);
    }
    if (action === 'go') {
      close({ refocus: false });
      turnTo(Number(btn.dataset.index));
    }
    if (action === 'edit') {
      close({ refocus: false });
      openAddIdea(book, { rerender, findAnchor, item: it });
    }
    if (action === 'report') {
      close({ refocus: false });
      openReportDialog('idea').then((result) => {
        if (!result) return;
        reportIdea(book.id, it.id);
        rerender();
        toast("Reported. It's hidden for you now.");
      });
    }
  });

  return { open, close, isOpen: () => !pop.hidden };
}

// The "Add an idea" form. Pass `item` to edit an idea that's already on the list.
export function openAddIdea(book, { rerender, findAnchor, item: editing = null }) {
  const v = editing || { title: '', location: '', when: '', date: '', season: 'Someday', cost: 'Free', category: 'Adventure', notes: '' };
  const dialog = document.getElementById('confirm');
  const radios = (name, options, checked) => options.map((o) => `
    <label class="choice">
      <input type="radio" name="${name}" value="${esc(o)}" ${o === checked ? 'checked' : ''}>
      <span>${esc(o)}</span>
    </label>`).join('');
  // 12/7: categories are checkboxes (pick one or more), each with its colored icon.
  const picked = categoriesOf(v);
  const catChoices = Object.keys(CATEGORIES).map((o) => `
    <label class="choice cat-choice">
      <input type="checkbox" name="category" value="${esc(o)}" ${picked.includes(o) ? 'checked' : ''}>
      <span style="--cat:${CATEGORIES[o]}">${categoryBadge(o)}${esc(o)}</span>
    </label>`).join('');
  // 12/8: "Other" opens a small box to type what kind it is.
  const otherBox = `<input class="other-input" name="otherCategory" maxlength="24" autocomplete="off" placeholder="What kind?" aria-label="Other category" value="${esc(v.otherCategory || '')}" ${picked.includes('Other') ? '' : 'hidden'}>`;
  // 12/8: cost can be an exact amount ("$25") instead of Free, $, $$ or $$$.
  const amount = isCostAmount(v.cost) ? String(v.cost).slice(1) : '';
  const costBox = `<label class="cost-amount"><span aria-hidden="true">$</span><input type="number" name="costAmount" min="0" step="any" inputmode="decimal" placeholder="Amount" aria-label="Exact cost in dollars" value="${esc(amount)}"></label>`;
  dialog.innerHTML = `
    <form method="dialog" class="confirm-box idea-form" id="idea-form" novalidate>
      <!-- 12/7: condensed so it fits on one screen. Cancel and Save sit in the top right, like Book settings. -->
      <div class="form-head">
        <h2 id="confirm-title">${editing ? 'Edit this idea' : 'Add an idea'}</h2>
        <div class="form-head-actions">
          <button type="button" class="pill-btn small" data-close>Cancel</button>
          <button type="submit" class="pill-btn small solid">${editing ? 'Save' : 'Add'}</button>
        </div>
      </div>
      <label class="field"><span>What do you want to do?</span>
        <input name="title" maxlength="70" autocomplete="off" aria-describedby="idea-error" placeholder="Sunrise hike, taco crawl, movie night" value="${esc(v.title)}">
      </label>
      <p class="field-error" id="idea-error" hidden></p>
      <div class="field-row">
        <label class="field"><span>Where <span class="optional">(optional)</span></span><input name="location" maxlength="60" autocomplete="off" value="${esc(v.location)}"></label>
        <label class="field"><span>Date <span class="optional">(optional)</span></span><input type="date" name="date" value="${esc(v.date || '')}"></label>
      </div>
      <fieldset class="field"><legend>Season</legend><div class="choice-row">${radios('season', SEASONS, v.season || 'Someday')}</div></fieldset>
      <fieldset class="field"><legend>Cost</legend><div class="choice-row">${radios('cost', COSTS, amount ? null : (v.cost || 'Free'))}${costBox}</div></fieldset>
      <fieldset class="field"><legend>Category</legend><div class="choice-row" role="group" aria-label="Category, pick one or more">${catChoices}${otherBox}</div></fieldset>
      <label class="field"><span>Notes <span class="optional">(optional)</span></span><textarea name="notes" rows="1" maxlength="300">${esc(v.notes)}</textarea></label>
      ${editing ? '<div class="confirm-actions"><button type="button" class="pill-btn small danger-text idea-remove" data-remove>Remove from the list</button></div>' : ''}
    </form>`;
  dialog.classList.add('wide');
  dialog.setAttribute('aria-labelledby', 'confirm-title');
  const form = dialog.querySelector('#idea-form');
  const titleInput = form.elements.title;
  const error = form.querySelector('#idea-error');
  let addedId = null;

  form.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  // Keep at least one category picked.
  form.querySelectorAll('input[name="category"]').forEach((box) => box.addEventListener('change', () => {
    if (!form.querySelector('input[name="category"]:checked')) box.checked = true;
    const other = form.querySelector('input[name="category"][value="Other"]').checked;
    const otherInput = form.elements.otherCategory;
    otherInput.hidden = !other;
    if (other && box.value === 'Other' && box.checked) otherInput.focus();
  }));
  // Typing an amount clears Free/$/$$/$$$, and picking one of those clears the amount.
  const amountInput = form.elements.costAmount;
  amountInput.addEventListener('input', () => { if (amountInput.value) form.querySelectorAll('input[name="cost"]').forEach((r) => { r.checked = false; }); });
  form.querySelectorAll('input[name="cost"]').forEach((r) => r.addEventListener('change', () => { amountInput.value = ''; }));
  titleInput.addEventListener('input', () => { error.hidden = true; titleInput.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
      error.textContent = 'Give the idea a name first.';
      error.hidden = false;
      titleInput.setAttribute('aria-invalid', 'true');
      titleInput.focus();
      return;
    }
    const data = new FormData(form);
    const fields = {
      title,
      location: String(data.get('location')).trim(),
      date: String(data.get('date') || ''),
      cost: (() => { const n = String(data.get('costAmount') || '').trim(); return n && Number(n) >= 0 ? `$${n}` : (data.get('cost') || 'Free'); })(),
      otherCategory: data.getAll('category').includes('Other') ? String(data.get('otherCategory') || '').trim() : '',
      season: data.get('season'),
      categories: data.getAll('category').length ? data.getAll('category') : ['Adventure'],
      category: data.getAll('category')[0] || 'Adventure', // the first one, for ideas saved before 12/7
      notes: String(data.get('notes')).trim(),
    };
    if (editing) {
      updateBucketItem(book.id, editing.id, fields);
      addedId = editing.id;
      // A finished idea's spread is titled after it, so keep the title in step.
      const spread = getBook(book.id)?.spreads.find((s) => s.linkedItemId === editing.id);
      if (spread && spread.title === v.title) { spread.title = title; updateBucketItem(book.id, editing.id, {}); }
      dialog.close();
      rerender();
      toast(`Saved "${title}"`);
      return;
    }
    const item = addBucketItem(book.id, fields);
    addedId = item.id;
    dialog.close();
    rerender();
    toast(`Added "${title}" to the bucket list`);
  });
  form.querySelector('[data-remove]')?.addEventListener('click', async () => {
    // Wait for this form to finish closing: its late "close" event would otherwise cancel the next question.
    await new Promise((resolve) => { dialog.addEventListener('close', () => setTimeout(resolve), { once: true }); dialog.close(); });
    const ok = await confirmDialog({
      title: `Remove "${v.title}"?`,
      body: editing.spreadId ? 'It comes off the bucket list for everyone. Its pages stay in the book.' : 'It comes off the bucket list for everyone.',
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    removeBucketItem(book.id, editing.id);
    addedId = null;
    rerender();
    toast(`Removed "${v.title}" from the bucket list`);
  });
  dialog.addEventListener('close', () => {
    dialog.classList.remove('wide');
    (addedId ? findAnchor(addedId) : document.querySelector('[data-action="add-idea"]'))?.focus({ preventScroll: true });
  }, { once: true });
  dialog.showModal();
  titleInput.focus();
}
