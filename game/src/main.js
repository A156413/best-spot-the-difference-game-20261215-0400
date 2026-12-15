// main.js — Twin Lanterns game logic: state, input, HUD and the marker layer
// drawn over the two painted panels. Scenes live in scenes.js, cues in sound.js.
import { LEVELS, W, H } from './scenes.js';
import { sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const ctxs = panels.map((p) => p.getContext('2d'));

const state = {
  screen: 'title',        // title | playing | level-clear | game-clear
  levelIndex: 0,
  found: new Set(),       // indices into the level's differences
  foundAt: new Map(),     // index -> timestamp, for the pop-in animation
  score: 0,
  misses: 0,
  hintsLeft: 3,
  startedAt: 0,
  elapsedBefore: 0,       // ms banked from earlier scenes
  crosshair: { x: W / 2, y: H / 2, visible: false },
  hint: null,             // { index, until }
  missFlash: null,        // { x, y, side, until }
  shakeUntil: 0,
  best: Number(localStorage.getItem('twin-lanterns-best') || 0),
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().differences.length - state.found.size;

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function elapsedMs(now = performance.now()) {
  return state.elapsedBefore + (state.screen === 'playing' ? now - state.startedAt : 0);
}

/* ---------------- HUD ---------------- */
function renderHud() {
  $('level-name').textContent = `${state.levelIndex + 1} · ${level().name}`;
  $('remaining-count').textContent = remaining();
  $('found-count').textContent = `found ${state.found.size} / ${level().differences.length}`;
  $('score').textContent = state.score;
  $('misses').textContent = state.misses;
  $('hints-left').textContent = `×${state.hintsLeft}`;
  $('hint-btn').disabled = state.screen !== 'playing' || state.hintsLeft === 0 || remaining() === 0;
  const pips = $('pips');
  pips.innerHTML = '';
  level().differences.forEach((_, i) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (state.found.has(i) ? ' found' : '');
    pip.textContent = '✓';
    pips.appendChild(pip);
  });
  const dots = $('scene-dots');
  dots.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const dot = document.createElement('span');
    dot.className = 'scene-dot' + (i < state.levelIndex || state.screen === 'game-clear' ? ' done'
      : i === state.levelIndex ? ' current' : '');
    dot.title = lv.name;
    dots.appendChild(dot);
  });
  $('best-score').textContent = state.best > 0 ? `Best score ${state.best}` : '';
}
function say(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

/* ---------------- drawing ---------------- */
function drawMarker(c, x, y, r, age) {
  const pop = Math.min(1, age / 260);
  const ease = 1 - Math.pow(1 - pop, 3);
  const rr = r * (0.55 + 0.45 * ease) + Math.sin(Math.min(1, age / 600) * Math.PI) * 3;
  c.save();
  c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(20,40,30,0.55)'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2);
  c.strokeStyle = '#5fe3b3'; c.lineWidth = 4; c.stroke();
  // check badge at the top-right of the ring
  const bx = x + rr * 0.72, by = y - rr * 0.72;
  c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
  c.fillStyle = '#1d9e75'; c.fill();
  c.strokeStyle = '#eafff5'; c.lineWidth = 2.4; c.stroke();
  c.beginPath();
  c.moveTo(bx - 5, by + 0.5); c.lineTo(bx - 1.5, by + 4.5); c.lineTo(bx + 5.5, by - 4.5);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  c.restore();
}
function drawCrosshair(c, x, y) {
  c.save();
  c.strokeStyle = 'rgba(10,16,34,0.65)'; c.lineWidth = 5;
  c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#ffc95e'; c.lineWidth = 2.6;
  c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.stroke();
  c.beginPath();
  c.moveTo(x - 26, y); c.lineTo(x - 9, y); c.moveTo(x + 9, y); c.lineTo(x + 26, y);
  c.moveTo(x, y - 26); c.lineTo(x, y - 9); c.moveTo(x, y + 9); c.lineTo(x, y + 26);
  c.stroke();
  c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fillStyle = '#ffc95e'; c.fill();
  c.restore();
}
function drawPanel(side, now) {
  const c = ctxs[side];
  c.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 320;
    c.translate(Math.sin(now / 18) * 5 * k, 0);
  }
  level().paint(c, side === 1);
  c.restore();
  // found markers appear on BOTH pictures, so the pair reads at a glance
  for (const i of state.found) {
    const d = level().differences[i];
    drawMarker(c, d.x, d.y, Math.max(26, d.r * 0.82), now - (state.foundAt.get(i) || 0));
  }
  if (state.hint && now < state.hint.until) {
    const d = level().differences[state.hint.index];
    const pulse = 30 + Math.sin(now / 130) * 9;
    c.save();
    c.beginPath(); c.arc(d.x, d.y, pulse, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,201,94,0.95)'; c.lineWidth = 4;
    c.setLineDash([10, 8]); c.lineDashOffset = -now / 24; c.stroke();
    c.restore();
  }
  if (state.missFlash && state.missFlash.side === side && now < state.missFlash.until) {
    const { x, y } = state.missFlash;
    c.save();
    c.strokeStyle = '#ff5a4d'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 11, y - 11); c.lineTo(x + 11, y + 11);
    c.moveTo(x + 11, y - 11); c.lineTo(x - 11, y + 11);
    c.stroke();
    c.restore();
  }
  if (state.crosshair.visible && state.screen === 'playing') {
    drawCrosshair(c, state.crosshair.x, state.crosshair.y);
  }
}
function frame(now) {
  drawPanel(0, now);
  drawPanel(1, now);
  if (state.screen === 'playing') $('timer').textContent = fmtTime(elapsedMs(now));
  requestAnimationFrame(frame);
}

/* ---------------- flow ---------------- */
function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.hintsLeft = 3;
  state.hint = null;
  state.missFlash = null;
  state.crosshair.visible = false;
  if (!keepScore) { state.score = 0; state.misses = 0; state.elapsedBefore = 0; }
  state.screen = 'playing';
  state.startedAt = performance.now();
  $('overlay').classList.add('hidden');
  say(`${level().name} — ${level().blurb} Find all ${level().differences.length} differences.`);
  renderHud();
}
function starsFor() {
  if (state.misses === 0) return '★★★';
  if (state.misses <= 4) return '★★☆';
  return '★☆☆';
}
function levelCleared() {
  state.elapsedBefore = elapsedMs();
  const timeBonus = Math.max(0, 300 - Math.floor((performance.now() - state.startedAt) / 1000)) ;
  state.score += 200 + timeBonus;
  const last = state.levelIndex === LEVELS.length - 1;
  state.screen = last ? 'game-clear' : 'level-clear';
  if (last) {
    sound.gameClear();
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem('twin-lanterns-best', String(state.best));
    }
    showOverlay({
      kicker: 'All three scenes cleared',
      title: 'Eagle eyes!',
      html: `<div class="stars">${starsFor()}</div>
        Final score <strong>${state.score}</strong> · time ${fmtTime(state.elapsedBefore)} ·
        ${state.misses} miss${state.misses === 1 ? '' : 'es'} across the harbor, the forest and the rooftops.`,
      button: 'Play again from scene 1',
      action: () => startLevel(0, false),
    });
  } else {
    sound.levelClear();
    showOverlay({
      kicker: `Scene ${state.levelIndex + 1} cleared · +${200 + timeBonus} bonus`,
      title: `${level().name} — solved!`,
      html: `<div class="stars">${starsFor()}</div>
        Score <strong>${state.score}</strong> · ${fmtTime(state.elapsedBefore)} so far.
        Next: <strong>${LEVELS[state.levelIndex + 1].name}</strong> — ${LEVELS[state.levelIndex + 1].blurb}`,
      button: `Start scene ${state.levelIndex + 2} — ${LEVELS[state.levelIndex + 1].name}`,
      action: () => startLevel(state.levelIndex + 1, true),
    });
  }
  renderHud();
}
let overlayAction = () => startLevel(0, false);
function showOverlay({ kicker, title, html, button, action }) {
  $('overlay-kicker').textContent = kicker;
  $('overlay-title').textContent = title;
  $('overlay-text').innerHTML = html;
  $('howto').style.display = 'none';
  $('overlay-btn').textContent = button;
  overlayAction = action;
  $('overlay').classList.remove('hidden');
}

/* ---------------- guessing ---------------- */
function guess(x, y, side) {
  if (state.screen !== 'playing') return;
  sound.unlock();
  const diffs = level().differences;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < Math.max(d.r, 34) && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.foundAt.set(best, performance.now());
    if (state.hint && state.hint.index === best) state.hint = null;
    state.score += 100;
    sound.found();
    say(`✓ ${diffs[best].label}. ${remaining()} to go.`, 'good');
    renderHud();
    if (remaining() === 0) setTimeout(levelCleared, 650);
  } else {
    state.misses += 1;
    state.score = Math.max(0, state.score - 25);
    state.missFlash = { x, y, side, until: performance.now() + 550 };
    state.shakeUntil = performance.now() + 320;
    sound.miss();
    say('✗ Those two match — keep looking. (−25)', 'bad');
    renderHud();
  }
}
function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft === 0 || remaining() === 0) return;
  const open = level().differences.map((_, i) => i).filter((i) => !state.found.has(i));
  const index = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { index, until: performance.now() + 2600 };
  sound.hint();
  say('A lantern glows around one hidden difference… (−50)');
  renderHud();
}

/* ---------------- input ---------------- */
panels.forEach((panel, side) => {
  panel.addEventListener('pointerdown', (ev) => {
    const box = panel.getBoundingClientRect();
    const x = ((ev.clientX - box.left) / box.width) * W;
    const y = ((ev.clientY - box.top) / box.height) * H;
    state.crosshair = { x, y, visible: false };
    guess(x, y, side);
  });
});
$('hint-btn').addEventListener('click', useHint);
$('restart-btn').addEventListener('click', () => {
  if (state.screen === 'playing') { sound.click(); startLevel(state.levelIndex, true); }
});
$('sound-btn').addEventListener('click', (ev) => {
  const on = sound.toggle();
  ev.currentTarget.textContent = on ? 'Sound on' : 'Sound off';
  ev.currentTarget.setAttribute('aria-pressed', String(on));
});
$('overlay-btn').addEventListener('click', () => { sound.unlock(); sound.click(); overlayAction(); });

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (state.screen !== 'playing') {
    if (key === 'enter' || key === 'n' || key === ' ') { ev.preventDefault(); overlayAction(); }
    return;
  }
  const step = ev.shiftKey ? 26 : 11;
  const ch = state.crosshair;
  if (key.startsWith('arrow')) {
    ev.preventDefault();
    ch.visible = true;
    if (key === 'arrowleft') ch.x = Math.max(8, ch.x - step);
    if (key === 'arrowright') ch.x = Math.min(W - 8, ch.x + step);
    if (key === 'arrowup') ch.y = Math.max(8, ch.y - step);
    if (key === 'arrowdown') ch.y = Math.min(H - 8, ch.y + step);
  } else if (key === 'enter' || key === ' ') {
    ev.preventDefault();
    ch.visible = true;
    guess(ch.x, ch.y, 0);
  } else if (key === 'h') useHint();
  else if (key === 'r') startLevel(state.levelIndex, true);
});

/* ---------------- boot + demo states for screenshots ---------------- */
// ?demo=play&level=2&found=3 starts mid-scene with three markers placed;
// ?demo=title keeps the start card over the harbor. Normal play ignores this.
function boot() {
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');
  renderHud();
  requestAnimationFrame(frame);
  if (demo === 'play') {
    const lvl = Math.min(LEVELS.length, Math.max(1, Number(params.get('level') || 1))) - 1;
    startLevel(lvl, false);
    const n = Math.min(level().differences.length - 1, Math.max(0, Number(params.get('found') || 0)));
    for (let i = 0; i < n; i++) {
      state.found.add(i);
      state.foundAt.set(i, performance.now() - 2000);
    }
    state.score = n * 100;
    state.elapsedBefore = 47000 + lvl * 38000;
    state.startedAt = performance.now();
    say(`✓ ${level().differences[n - 1]?.label || 'Found one'}. ${remaining()} to go.`, 'good');
    renderHud();
  }
}
boot();
