import { cards } from './cards.js';
import { iconHTML } from './icons.js';
import { openExplore, closeExplore, initExplore, isExploreOpen } from './explore.js';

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
      <div class="middle">
        <div class="card-name">${esc(c.name)}</div>
        <div class="emblem">${iconHTML(c.glyph)}</div>
        <div class="fortune">“${esc(c.fortune)}”</div>
      </div>
      <button class="explore-btn" type="button">Explore</button>
    </div>`;
}

let current = 0;

const seen = new Set();
let onClose = null;

export function updateCounter() {}

export function showCard(index, { fromMachine = true, fromRect = null } = {}) {
  const c = cards[index];
  current = index;
  seen.add(index);
  updateCounter();
  $('cardFront').innerHTML = cardFrontHTML(c);
  $('cardFront').scrollTop = 0;
  const card = $('card');
  const overlay = $('cardOverlay');
  card.classList.remove('flipped', 'enter', 'anim');
  overlay.hidden = false;

  if (fromRect) {
    // Pick up exactly where the 3D card is in the hand: same spot, same size, back showing.
    // Then rise, grow and turn over in one continuous motion.
    overlay.classList.add('handoff');
    card.style.transition = 'none';
    card.classList.add('enter', 'flipped', 'anim');
    const r = card.getBoundingClientRect();
    const dx = fromRect.cx - (r.left + r.width / 2);
    const dy = fromRect.cy - (r.top + r.height / 2);
    const s0 = fromRect.h / r.height;
    const sm = s0 + (1 - s0) * 0.5;
    const a = card.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${s0}) rotateX(14deg) rotateY(180deg)` },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 30}px) scale(${sm}) rotateX(6deg) rotateY(160deg)`, offset: 0.3 },
      { transform: `translate(0px, -8px) scale(${1.02}) rotateX(0deg) rotateY(-6deg)`, offset: 0.82 },
      { transform: 'translate(0px, 0px) scale(1) rotateX(0deg) rotateY(0deg)' },
    ], { duration: 1250, easing: 'cubic-bezier(.33,.0,.2,1)' });
    requestAnimationFrame(() => overlay.classList.remove('handoff'));
    a.onfinish = () => { card.style.transition = ''; card.classList.remove('anim'); };
    return;
  }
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
      <span class="mini-glyph">${iconHTML(c.glyph)}</span>
      <span class="mini-name">${esc(c.name)}</span>
      <span class="mini-title">${esc(c.title)}</span>
    </button>`).join('');
}

export function initUI({ onCardClosed, onSoundToggle }) {
  onClose = onCardClosed;
  initExplore();
  $('cardFront').addEventListener('click', (e) => {
    if (!e.target.closest('.explore-btn')) return;
    openExplore(cards[current], $('cardFront').querySelector('.emblem'));
  });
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
    if (e.key === 'Escape') {
      if (isExploreOpen()) return; // the explore page handles its own Escape
      if (!$('cardOverlay').hidden) hideCard();
      $('deckOverlay').hidden = true;
    }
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
export function isOverlayOpen() { return !$('cardOverlay').hidden || !$('deckOverlay').hidden || isExploreOpen(); }
export const seenCards = seen;
