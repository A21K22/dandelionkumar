import { cards } from './cards.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Bracketed [placeholder] text gets a dashed style so unfinished cards are easy to spot.
const fmt = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="todo">$1</span>');

function renderBody(lines) {
  let html = '';
  let inList = false;
  for (const line of lines) {
    if (line.startsWith('• ')) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${fmt(line.slice(2))}</li>`;
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<p>${fmt(line)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}

function cardFrontHTML(c) {
  return `
    <div class="front-inner">
      <div class="numeral">${esc(c.numeral)}</div>
      <div class="emblem"><span>${esc(c.glyph)}</span></div>
      <div class="arcana">${esc(c.name)}</div>
      <div class="suit">${esc(c.suit)}</div>
      <h3>${esc(c.title)}</h3>
      <div class="fortune">“${esc(c.fortune)}”</div>
      ${c.image ? `<img class="card-img" src="${esc(c.image)}" alt="${esc(c.title)}" />` : ''}
      <div class="body">${renderBody(c.body)}</div>
      <div class="pages">${esc(c.pages)}</div>
    </div>`;
}

const seen = new Set();
let onClose = null;

export function updateCounter() {}

export function showCard(index, { fromMachine = true } = {}) {
  const c = cards[index];
  seen.add(index);
  updateCounter();
  $('cardFront').innerHTML = cardFrontHTML(c);
  $('cardFront').scrollTop = 0;
  const card = $('card');
  card.classList.remove('flipped', 'enter');
  $('cardOverlay').hidden = false;
  void card.offsetWidth;
  card.classList.add('enter');
  setTimeout(() => card.classList.add('flipped'), fromMachine ? 650 : 50);
}

export function hideCard() {
  $('cardOverlay').hidden = true;
  $('card').classList.remove('flipped', 'enter');
  if (onClose) onClose();
}

function renderDeck() {
  const grid = $('deckGrid');
  grid.innerHTML = cards.map((c, i) => `
    <button class="mini ${seen.has(i) ? 'seen' : ''}" data-i="${i}">
      <span class="mini-num">${esc(c.numeral)}</span>
      <span class="mini-glyph">${esc(c.glyph)}</span>
      <span class="mini-name">${esc(c.name)}</span>
      <span class="mini-title">${esc(c.title)}</span>
    </button>`).join('');
}

export function initUI({ onCardClosed, onSoundToggle }) {
  onClose = onCardClosed;
  $('closeCard').addEventListener('click', hideCard);
  $('cardOverlay').addEventListener('click', (e) => { if (e.target.id === 'cardOverlay') hideCard(); });
  $('deckBtn').addEventListener('click', () => { renderDeck(); $('deckOverlay').hidden = false; });
  $('closeDeck').addEventListener('click', () => { $('deckOverlay').hidden = true; });
  $('deckOverlay').addEventListener('click', (e) => { if (e.target.id === 'deckOverlay') $('deckOverlay').hidden = true; });
  $('deckGrid').addEventListener('click', (e) => {
    const b = e.target.closest('.mini');
    if (!b) return;
    $('deckOverlay').hidden = true;
    showCard(Number(b.dataset.i), { fromMachine: false });
  });
  $('soundBtn').addEventListener('click', () => {
    const on = onSoundToggle();
    $('soundBtn').classList.toggle('off', !on);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { hideCard(); $('deckOverlay').hidden = true; }
  });
  updateCounter();
}

let hintTimer = null;
export function setHint(text) {
  const h = $('hint');
  clearTimeout(hintTimer);
  if (!text) { h.classList.remove('show'); return; }
  if (h.textContent === text && h.classList.contains('show')) return;
  h.classList.remove('show');
  hintTimer = setTimeout(() => { h.textContent = text; h.classList.add('show'); }, h.textContent ? 600 : 0);
}
export function isOverlayOpen() { return !$('cardOverlay').hidden || !$('deckOverlay').hidden; }
export const seenCards = seen;
